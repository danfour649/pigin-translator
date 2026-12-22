import assert from "node:assert/strict";
import test from "node:test";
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
  assert.deepEqual(outcome, { ok: false, message: "Pick another model." });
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
