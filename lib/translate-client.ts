import type { LanguageId } from "./languages.ts";

export type TranslationOutcome =
  | { ok: true; text: string; provider: string | null; model: string }
  | { ok: false; message: string };

export const TRANSLATE_OFFLINE =
  "Pigin could not be reached. Check your connection, then try again.";
export const TRANSLATE_NO_ANSWER =
  "The translation did not come back. Try again.";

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
    error?: string;
  };
  try {
    data = ((await response.json()) ?? {}) as typeof data;
  } catch {
    return { ok: false, message: TRANSLATE_NO_ANSWER };
  }

  if (!response.ok || !data.translation) {
    return { ok: false, message: data.error || TRANSLATE_NO_ANSWER };
  }
  return {
    ok: true,
    text: data.translation,
    provider: data.provider ?? null,
    model: data.model ?? input.model,
  };
}
