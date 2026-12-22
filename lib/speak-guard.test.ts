import assert from "node:assert/strict";
import test from "node:test";
import {
  SPEAK_LIMITS,
  clientAddress,
  createMemorySpeakStore,
  decideSpeakAccess,
  type SpeakCounterStore,
} from "./speak-guard.ts";

const NOW = 1_700_000_000_000;
const PREVIEW = "pigin-translator-git-main-danfour.vercel.app";

const previewEnv = {
  VERCEL: "1",
  VERCEL_URL: PREVIEW,
  VERCEL_BRANCH_URL: PREVIEW,
  VERCEL_PROJECT_PRODUCTION_URL: "pigin-translator.vercel.app",
};

async function allow(
  store: SpeakCounterStore,
  overrides: Partial<Parameters<typeof decideSpeakAccess>[0]> = {},
) {
  return decideSpeakAccess({
    origin: "https://pigin-translator.vercel.app",
    referer: null,
    ip: "203.0.113.10",
    textLength: 20,
    now: NOW,
    env: previewEnv,
    store,
    wait: async () => {},
    ...overrides,
  });
}

test("header-less and cross-site callers are denied without counting", async () => {
  const store = createMemorySpeakStore();
  const sets: string[] = [];
  const watching: SpeakCounterStore = {
    get: (key) => store.get(key),
    set: async (key, value, ttl) => {
      sets.push(key);
      await store.set(key, value, ttl);
    },
  };

  assert.deepEqual(
    await allow(watching, { origin: null, referer: null }),
    {
      ok: false,
      status: 403,
      message: "Cloud speech is only available on this site.",
    },
  );
  assert.equal((await allow(watching, { origin: "https://evil.example" })).ok, false);
  assert.equal(
    (
      await allow(watching, {
        origin: "https://evil.example",
        referer: "https://pigin-translator.vercel.app/translate",
      })
    ).status,
    403,
  );
  assert.equal((await allow(watching, { origin: "null" })).status, 403);
  assert.equal(sets.length, 0);
});

test("production and this deployment's preview hosts are allowed", async () => {
  const store = createMemorySpeakStore();
  assert.equal((await allow(store)).ok, true);
  assert.equal(
    (await allow(store, { origin: `https://${PREVIEW}/`, ip: "203.0.113.11" })).ok,
    true,
  );
  assert.equal(
    (
      await allow(store, {
        origin: null,
        referer: "https://pigin-translator.vercel.app/path",
        ip: "203.0.113.12",
      })
    ).ok,
    true,
  );
  assert.equal(
    (await allow(store, { origin: "https://pigin.ca", ip: "203.0.113.13" })).ok,
    true,
  );
  assert.equal(
    (await allow(store, { origin: "https://www.pigin.ca", ip: "203.0.113.14" })).ok,
    true,
  );
  assert.equal(
    (await allow(store, { origin: "https://other-project.vercel.app" })).status,
    403,
  );
});

test("localhost is allowed only off Vercel", async () => {
  const store = createMemorySpeakStore();
  assert.equal(
    (
      await allow(store, {
        origin: "http://localhost:3000",
        env: {},
        ip: "127.0.0.1",
      })
    ).ok,
    true,
  );
  assert.equal(
    (
      await allow(store, {
        origin: "http://[::1]:3000",
        env: {},
        ip: "::1",
      })
    ).ok,
    true,
  );
  assert.equal(
    (await allow(store, { origin: "http://localhost:3000" })).status,
    403,
  );
});

test("a burst from one visitor stops before Azure would be called again", async () => {
  const store = createMemorySpeakStore();
  for (let i = 0; i < SPEAK_LIMITS.burstRequests; i += 1) {
    assert.equal((await allow(store, { now: NOW + i })).ok, true);
  }
  const blocked = await allow(store, { now: NOW + SPEAK_LIMITS.burstRequests });
  assert.equal(blocked.status, 429);
  assert.equal(
    (await allow(store, { now: NOW + SPEAK_LIMITS.burstWindowMs, ip: "203.0.113.10" }))
      .ok,
    true,
  );
});

test("daily character and shared budgets stop a longer run", async () => {
  const store = createMemorySpeakStore();
  const length = 4_000;
  assert.equal((await allow(store, { textLength: length, ip: "203.0.113.20" })).ok, true);
  assert.equal((await allow(store, { textLength: length, ip: "203.0.113.20" })).ok, true);
  assert.equal((await allow(store, { textLength: length, ip: "203.0.113.20" })).ok, true);
  assert.equal((await allow(store, { textLength: length, ip: "203.0.113.20" })).ok, true);
  assert.equal(
    (await allow(store, { textLength: length, ip: "203.0.113.20" })).status,
    429,
  );

  const shared = createMemorySpeakStore();
  let used = 0;
  let visitors = 0;
  while (used + 1_000 <= SPEAK_LIMITS.globalDailyCharacters) {
    const decision = await allow(shared, {
      ip: `203.0.113.${visitors}`,
      textLength: 1_000,
      now: NOW + visitors,
    });
    assert.equal(decision.ok, true);
    used += 1_000;
    visitors += 1;
  }
  assert.equal(
    (await allow(shared, { ip: "198.51.100.9", textLength: 1_000 })).status,
    429,
  );
});

type Entry = { id: string; at: number; chars: number };

/** Keeps every list a key has held, so that a test can answer with an old one. */
function versionedStore() {
  const versions = new Map<string, Entry[][]>();
  return {
    read: (key: string, behind = 0) => versions.get(key)?.at(-1 - behind) ?? null,
    write(key: string, value: unknown) {
      const list = structuredClone(value) as Entry[];
      versions.set(key, [...(versions.get(key) ?? []), list]);
    },
  };
}

function recordWaits() {
  const waits: number[] = [];
  return { waits, wait: async (ms: number) => void waits.push(ms) };
}

const { burstRequests, globalDailyRequests } = SPEAK_LIMITS;
/** One entry goes on the visitor's list, then one on the shared list. */
const SETTLED_AT_ONCE = [15, 15];
const SETTLED_AT_SECOND_LOOK = [15, 25, 15, 25];

test("out-of-date copies neither refuse a visitor nor lose a count", async () => {
  const cache = versionedStore();
  const reads = new Map<string, number>();
  // A new object each time is a new server, which remembers nothing.
  const server = (): SpeakCounterStore => ({
    async get(key) {
      const n = (reads.get(key) ?? 0) + 1;
      reads.set(key, n);
      return cache.read(key, n % 3 === 0 ? 0 : 1);
    },
    set: async (key, value) => cache.write(key, value),
  });
  const { waits, wait } = recordWaits();

  for (let i = 0; i < burstRequests; i += 1) {
    assert.equal((await allow(server(), { now: NOW + i, wait })).ok, true);
  }
  assert.equal((await allow(server(), { now: NOW + burstRequests, wait })).status, 429);
  assert.equal(cache.read("global")?.length, burstRequests);
  assert.deepEqual(waits, Array(burstRequests).fill(SETTLED_AT_ONCE).flat());
});

test("one server counts its own requests even when every copy is out of date", async () => {
  const cache = versionedStore();
  const reads = new Map<string, number>();
  let total = 0;
  const store: SpeakCounterStore = {
    async get(key) {
      total += 1;
      const n = reads.get(key) ?? 0;
      reads.set(key, n + 1);
      // Three reads before the entry is written, three after, three at the
      // second look. Only the last three are up to date.
      return cache.read(key, [2, 1, 0][Math.floor(n / 3) % 3]);
    },
    set: async (key, value) => cache.write(key, value),
  };
  const { waits, wait } = recordWaits();

  for (let i = 0; i < burstRequests; i += 1) {
    assert.equal((await allow(store, { now: NOW + i, wait })).ok, true);
  }
  assert.deepEqual(waits, Array(burstRequests).fill(SETTLED_AT_SECOND_LOOK).flat());

  total = 0;
  assert.equal((await allow(store, { now: NOW + burstRequests, wait })).status, 429);
  assert.equal(total, 0, "a server that knows the limit is reached asks nobody");
});

test("parallel requests on one server never share a place", async () => {
  // Reads and writes finish in a jumbled order.
  let turn = 0;
  const jumble = () =>
    new Promise((resolve) => setTimeout(resolve, (turn = (turn * 7 + 3) % 5)));
  const allowed = async (count: number, ip: (i: number) => string) => {
    const inner = createMemorySpeakStore();
    const store: SpeakCounterStore = {
      get: async (key) => (await jumble(), inner.get(key)),
      set: async (key, value, ttl) => (await jumble(), inner.set(key, value, ttl)),
    };
    const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms / 5));
    const answers = await Promise.all(
      Array.from({ length: count }, (_, i) => allow(store, { ip: ip(i), textLength: 1, wait })),
    );
    return answers.filter((answer) => answer.ok).length;
  };

  assert.equal(await allowed(120, () => "203.0.113.10"), burstRequests);
  assert.equal(await allowed(240, (i) => `198.51.100.${i}`), globalDailyRequests);
});

test("servers that write at the same moment keep each other's entries", async () => {
  const cache = versionedStore();
  const other = { id: "other", at: NOW, chars: 5 };
  const met = new Set<string>();
  let reads = 0;
  const store: SpeakCounterStore = {
    // While the lists differ, some copies show one and some the other.
    get: async (key) => cache.read(key, (reads += 1) % 2),
    async set(key, value) {
      cache.write(key, value);
      if (met.has(key)) cache.write(key, value);
      // The other server read the list before this entry was on it.
      else cache.write(key, [other]);
      met.add(key);
    },
  };
  const { waits, wait } = recordWaits();

  assert.equal((await allow(store, { wait })).ok, true);
  assert.deepEqual(waits, SETTLED_AT_SECOND_LOOK);
  const shared = cache.read("global") ?? [];
  assert.equal(shared.length, 2);
  assert.ok(shared.some(({ id }) => id === other.id));
});

test("a write that is lost once is made again", async () => {
  const inner = createMemorySpeakStore();
  const lost = new Set<string>();
  const flaky: SpeakCounterStore = {
    get: (key) => inner.get(key),
    async set(key, value, ttl) {
      if (lost.has(key)) await inner.set(key, value, ttl);
      lost.add(key);
    },
  };
  const { waits, wait } = recordWaits();
  assert.equal((await allow(flaky, { wait })).ok, true);
  assert.deepEqual(waits, SETTLED_AT_SECOND_LOOK);
});

test("a cache that forgets writes does not allow the call", async () => {
  const store: SpeakCounterStore = {
    async get() {
      return null;
    },
    async set() {},
  };
  assert.equal((await allow(store)).status, 429);
});

test("a cache that stops storing does not allow the call", async () => {
  const inner = createMemorySpeakStore();
  assert.equal((await allow(inner)).ok, true);
  const frozen: SpeakCounterStore = { get: (key) => inner.get(key), async set() {} };
  assert.equal((await allow(frozen, { now: NOW + 1 })).status, 429);
});

test("a visitor over their own limit does not use up the shared one", async () => {
  const store = createMemorySpeakStore();
  for (let i = 0; i < burstRequests + 20; i += 1) await allow(store, { now: NOW + i });
  assert.equal(((await store.get("global")) as Entry[]).length, burstRequests);
});

test("yesterday's entries and anything unreadable are dropped", async () => {
  const store = createMemorySpeakStore();
  const yesterday = NOW - SPEAK_LIMITS.dailyWindowMs;
  const old = Array.from({ length: globalDailyRequests }, (_, i) => ({
    id: `old-${i}`,
    at: yesterday,
    chars: 1,
  }));
  await store.set("global", [...old, null, { id: 1 }], 60);
  assert.equal((await allow(store)).ok, true);
  assert.equal(((await store.get("global")) as Entry[]).length, 1);

  // Before 2026-12-22 a counter was an object, not a list.
  await store.set("global", { day: { start: NOW, count: 160, chars: 0 } }, 60);
  assert.equal((await allow(store, { ip: "203.0.113.11" })).ok, true);
});

test("client address prefers x-real-ip", () => {
  const headers = new Headers({
    "x-real-ip": "203.0.113.5",
    "x-forwarded-for": "198.51.100.8, 203.0.113.5",
  });
  assert.equal(clientAddress(headers), "203.0.113.5");
  assert.equal(
    clientAddress(new Headers({ "x-forwarded-for": "198.51.100.8, 10.0.0.1" })),
    "198.51.100.8",
  );
  assert.equal(clientAddress(new Headers()), "unknown");
});
