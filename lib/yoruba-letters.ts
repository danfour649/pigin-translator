/**
 * Letters and tone marks most keyboards cannot type. A mark changes the
 * letter before the caret, so it is shown on a dotted circle.
 */
export const YORUBA_LETTERS = [
  { insert: "ẹ", show: "ẹ", name: "e with a dot below" },
  { insert: "ọ", show: "ọ", name: "o with a dot below" },
  { insert: "ṣ", show: "ṣ", name: "s with a dot below" },
  { insert: "\u0300", show: "◌̀", name: "Low tone on the letter before" },
  { insert: "\u0301", show: "◌́", name: "High tone on the letter before" },
] as const;

/** Low, high and mid. A dot below is part of the letter, not a tone. */
const TONE = /[\u0300\u0301\u0304]+$/;
const OPENS_SENTENCE = /(^|[.!?]["”’)]*)\s*$/;

/**
 * Put a letter at the caret, or a tone on the letter before it. A new tone
 * replaces the old one, since swapping a wrong tone is the usual correction.
 * The same tone twice takes it off, which leaves the unmarked middle tone.
 */
export function insertLetter(
  value: string,
  start: number,
  end: number,
  letter: string,
): { value: string; caret: number } {
  const after = value.slice(end);

  if (TONE.test(letter)) {
    const head = value.slice(0, end).normalize("NFD");
    if (!/\p{L}\p{M}*$/u.test(head)) return { value, caret: end };
    const bare = head.replace(TONE, "");
    const before = (head.endsWith(letter) ? bare : bare + letter).normalize(
      "NFC",
    );
    return { value: before + after, caret: before.length };
  }

  const head = value.slice(0, start);
  const before =
    head + (OPENS_SENTENCE.test(head) ? letter.toUpperCase() : letter);
  return { value: before + after, caret: before.length };
}
