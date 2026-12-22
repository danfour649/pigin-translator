import assert from "node:assert/strict";
import test from "node:test";
import { en } from "./i18n/en.ts";
import { pcm } from "./i18n/pcm.ts";
import {
  requestTranslation,
  TRANSLATE_NO_ANSWER,
  TRANSLATE_OFFLINE,
} from "./translate-client.ts";

const input = { text: "Hello", language: "naija", model: "m" } as const;
const answer = (response: Response) => async () => response;

test("a translation comes back with its provider and model", async () => {
  const outcome = await requestTranslation(
    input,
    answer(Response.json({ translation: "How far", provider: "ai-gateway", model: "x" })),
  );
  assert.deepEqual(outcome, {
    ok: true,
    text: "How far",
    provider: "ai-gateway",
    model: "x",
  });
});

test("the route's own explanation is shown as it is", async () => {
  const outcome = await requestTranslation(
    input,
    answer(Response.json({ error: "Pick another model." }, { status: 502 })),
  );
  assert.ok(!outcome.ok);
  assert.equal(outcome.message(en), "Pick another model.");
  assert.equal(outcome.message(pcm), "Pick another model.");
});

test("a failure of the model is worded in the language of the site", async () => {
  const outcome = await requestTranslation(
    input,
    answer(
      Response.json(
        {
          error: "GPT-5.4 could not translate. Out of credits.",
          reason: "failed",
          model: "GPT-5.4",
          detail: "Out of credits.",
        },
        { status: 502 },
      ),
    ),
  );
  assert.ok(!outcome.ok);
  assert.equal(
    outcome.message(en),
    "GPT-5.4 could not translate. Out of credits.",
  );
  assert.equal(
    outcome.message(pcm),
    `${pcm.failures.failed("GPT-5.4")} Out of credits.`,
  );
});

test("the daily limit is worded in the language of the site", async () => {
  const outcome = await requestTranslation(
    input,
    answer(
      Response.json({ error: "Enough.", reason: "limited" }, { status: 429 }),
    ),
  );
  assert.ok(!outcome.ok);
  assert.equal(outcome.message(en), en.failures.limited);
  assert.equal(outcome.message(pcm), pcm.failures.limited);
});

test("a reason this page does not know yet falls back to the English", async () => {
  const outcome = await requestTranslation(
    input,
    answer(
      Response.json(
        { error: "Too busy.", reason: "busy", model: "GPT-5.4" },
        { status: 503 },
      ),
    ),
  );
  assert.ok(!outcome.ok);
  assert.equal(outcome.message(pcm), "Too busy.");
});

test("a dropped connection does not surface as a browser error", async () => {
  const outcome = await requestTranslation(input, async () => {
    throw new TypeError("Failed to fetch");
  });
  assert.deepEqual(outcome, { ok: false, message: TRANSLATE_OFFLINE });
});

test("a timeout page from the host does not surface as a parse error", async () => {
  for (const response of [
    new Response("<html>Gateway timeout", { status: 504 }),
    Response.json(null),
    Response.json({ translation: "" }),
  ]) {
    const outcome = await requestTranslation(input, answer(response));
    assert.deepEqual(outcome, { ok: false, message: TRANSLATE_NO_ANSWER });
  }
});
