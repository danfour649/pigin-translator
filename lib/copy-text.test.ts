import assert from "node:assert/strict";
import test from "node:test";
import { copyText } from "./copy-text.ts";

function fakePage(clipboard: "allowed" | "blocked" | "missing", command: boolean | "throws") {
  const log: string[] = [];
  const field = {
    value: "",
    readOnly: false,
    style: { cssText: "" },
    select: () => log.push(`select ${field.value}`),
    setSelectionRange: (from: number, to: number) => log.push(`range ${from}-${to}`),
    remove: () => log.push("remove"),
  };
  const page = {
    navigator: {
      clipboard:
        clipboard === "missing"
          ? undefined
          : {
              writeText: async (text: string) => {
                if (clipboard === "blocked") throw new Error("NotAllowedError");
                log.push(`write ${text}`);
              },
            },
    },
    document: {
      activeElement: { focus: () => log.push("focus back") },
      body: { append: () => log.push("append") },
      createElement: () => field,
      execCommand: (name: string) => {
        log.push(name);
        if (command === "throws") throw new Error("unsupported");
        return command;
      },
    },
  } as unknown as Pick<Window, "navigator" | "document">;
  return { page, log };
}

test("the clipboard API is used when the page has it", async () => {
  const { page, log } = fakePage("allowed", true);
  assert.equal(await copyText("Báwo ni?", page), true);
  assert.deepEqual(log, ["write Báwo ni?"]);
});

test("a frame without clipboard access still copies, and keeps focus", async () => {
  for (const clipboard of ["blocked", "missing"] as const) {
    const { page, log } = fakePage(clipboard, true);
    assert.equal(await copyText("Báwo ni?", page), true);
    assert.deepEqual(log, [
      "append",
      "select Báwo ni?",
      `range 0-${"Báwo ni?".length}`,
      "copy",
      "remove",
      "focus back",
    ]);
  }
});

test("a refused copy is reported and cleaned up", async () => {
  for (const command of [false, "throws"] as const) {
    const { page, log } = fakePage("blocked", command);
    assert.equal(await copyText("Báwo ni?", page), false);
    assert.deepEqual(log.slice(-2), ["remove", "focus back"]);
  }
});
