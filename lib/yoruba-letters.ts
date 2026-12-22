/**
 * Letters and tone marks most keyboards cannot type. A mark changes the
 * letter before the caret, so it is shown on a dotted circle. What each one
 * is called is in lib/i18n, by id.
 */
export const YORUBA_LETTERS = [
  { id: "e", insert: "ẹ", show: "ẹ" },
  { id: "o", insert: "ọ", show: "ọ" },
  { id: "s", insert: "ṣ", show: "ṣ" },
  { id: "low", insert: "\u0300", show: "◌̀" },
  { id: "high", insert: "\u0301", show: "◌́" },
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
