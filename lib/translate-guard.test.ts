import assert from "node:assert/strict";
import test from "node:test";
import { DAY_MS, createMemoryStore, type CounterStore, type Entry } from "./rate-limit.ts";
import { TRANSLATE_LIMITS, mayTranslate } from "./translate-guard.ts";

const NOW = 1_700_000_000_000;
const { dailyRequests, dailyCharacters } = TRANSLATE_LIMITS;

function ask(
  store: CounterStore,
  overrides: Partial<Parameters<typeof mayTranslate>[0]> = {},
) {
  return mayTranslate({
    ip: "203.0.113.10",
    textLength: 40,
    now: NOW,
    store,
    wait: async () => {},
    ...overrides,
  });
}

/** How many of a number of requests, made one after another, are let through. */
async function countAllowed(
  store: CounterStore,
  requests: number,
  overrides: Partial<Parameters<typeof mayTranslate>[0]> = {},
) {
  let allowed = 0;
  for (let i = 0; i < requests; i += 1) {
    if (await ask(store, overrides)) allowed += 1;
  }
  return allowed;
}

test("a visitor is stopped at the daily limit, and nobody else is", async () => {
  const store = createMemoryStore();
  assert.equal(await countAllowed(store, dailyRequests), dailyRequests);
  assert.equal(await ask(store), false);
  assert.equal(await ask(store, { ip: "203.0.113.11" }), true);
});

test("a visitor can translate again a day later, however often they tried", async () => {
  const store = createMemoryStore();
  await countAllowed(store, dailyRequests);
  for (let i = 0; i < dailyRequests; i += 1) {
    // A new object is a new server, which remembers nothing.
    assert.equal(await ask({ ...store }, { now: NOW + DAY_MS / 2 }), false);
  }
  assert.equal(await ask(store, { now: NOW + DAY_MS - 1 }), false);
  assert.equal(await countAllowed(store, dailyRequests + 1, { now: NOW + DAY_MS }), dailyRequests);
});

test("both languages of a translation count, though they arrive together", async () => {
  const store = createMemoryStore();
  const answers: boolean[] = [];
  for (let i = 0; i < dailyRequests; i += 1) {
    answers.push(...(await Promise.all([ask(store), ask(store)])));
  }
  assert.equal(answers.filter(Boolean).length, dailyRequests);
  assert.ok(answers.slice(0, dailyRequests).every(Boolean));
});

test("long texts reach the limit in fewer requests", async () => {
  const store = createMemoryStore();
  const textLength = 4_000;
  const fits = dailyCharacters / textLength;
  assert.ok(fits < dailyRequests);
  assert.equal(await countAllowed(store, fits + 1, { textLength }), fits);
});

test("a cache that is down does not stop anyone at once", async () => {
  const down: CounterStore = { get: async () => null, set: async () => {} };
  const waits: number[] = [];
  const wait = async (ms: number) => void waits.push(ms);
  assert.equal(await ask(down, { wait }), true);
  assert.deepEqual(waits, [15, 25, 40]);
  // The server remembers what it was asked, so the limit still holds on it.
  assert.equal(await countAllowed(down, dailyRequests), dailyRequests - 1);

  const broken: CounterStore = {
    get: () => Promise.reject(new Error("down")),
    set: () => Promise.reject(new Error("down")),
  };
  assert.equal(await ask(broken), true);
});

test("a list that fills up during the last look is still full", async () => {
  const others: Entry[] = Array.from({ length: dailyRequests }, (_, i) => ({
    id: `other-${i}`,
    at: NOW,
    chars: 1,
  }));
  let reads = 0;
  const store: CounterStore = {
    // Three reads before the entry is written, and three at each of three looks.
    get: async () => others.slice(0, (reads += 1) > 9 ? dailyRequests : dailyRequests - 1),
    set: async () => {},
  };
  assert.equal(await ask(store), false);
  assert.equal(reads, 12);
});
