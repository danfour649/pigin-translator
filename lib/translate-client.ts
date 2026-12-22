import type { Notice } from "./i18n/en.ts";
import type { LanguageId } from "./languages.ts";

export type TranslationOutcome =
  | { ok: true; text: string; provider: string | null; model: string }
  | { ok: false; message: Notice };

/**
 * How the route describes a failure. `error` is the whole explanation in
 * English. What a visitor can run into also comes with a reason, so that the
 * page can say it in its own language.
 */
export type TranslationFailure = {
  error: string;
  reason?: "rejected" | "failed" | "empty" | "limited";
  /** The model's name as people know it, when it is what failed. */
  model?: string;
  /** What the provider said, always in its own words. */
  detail?: string;
};

export const TRANSLATE_OFFLINE: Notice = (t) => t.failures.offline;
export const TRANSLATE_NO_ANSWER: Notice = (t) => t.failures.noAnswer;

/**
 * Ask for one language. The route explains its own failures in JSON, so
 * those pass through. A dropped connection or a timeout page from the host
 * would otherwise surface as "Failed to fetch" or a JSON parse error.
 */
export async function requestTranslation(
  input: { text: string; language: LanguageId; model: string },
  fetcher: typeof fetch = fetch,
): Promise<TranslationOutcome> {
  let response: Response;
  try {
    response = await fetcher("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch {
    return { ok: false, message: TRANSLATE_OFFLINE };
  }

  let data: {
    translation?: string;
    provider?: string;
    model?: string;
  } & Partial<TranslationFailure>;
  try {
    data = ((await response.json()) ?? {}) as typeof data;
  } catch {
    return { ok: false, message: TRANSLATE_NO_ANSWER };
  }

  if (!response.ok || !data.translation) {
    return { ok: false, message: failureNotice(data) };
  }
  return {
    ok: true,
    text: data.translation,
    provider: data.provider ?? null,
    model: data.model ?? input.model,
  };
}

function failureNotice({
  error,
  reason,
  model,
  detail,
}: Partial<TranslationFailure>): Notice {
  if (reason === "limited") return (t) => t.failures.limited;
  if (model && (reason === "rejected" || reason === "failed" || reason === "empty")) {
    return (t) => {
      const lead = t.failures[reason](model);
      return detail ? `${lead} ${detail}` : lead;
    };
  }
  return error ? () => error : TRANSLATE_NO_ANSWER;
}
