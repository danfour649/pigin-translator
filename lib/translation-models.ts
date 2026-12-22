/** The line under each one is in lib/i18n, by id. */
export const TRANSLATION_MODELS = [
  {
    id: "openai/gpt-6-astra",
    label: "GPT-6 Astra",
  },
  {
    id: "openai/gpt-6.3-astra",
    label: "GPT-6.3 Astra",
  },
  {
    id: "openai/gpt-6.1-sol",
    label: "GPT-6.1 Sol",
  },
  {
    id: "openai/gpt-5.4",
    label: "GPT-5.4",
  },
  {
    id: "google/gemini-2.5-flash-lite",
    label: "Gemini 2.5 Flash Lite",
  },
  {
    id: "google/gemini-3.1-flash-lite",
    label: "Gemini 3.1 Flash Lite",
  },
] as const;

export type TranslationModelId = (typeof TRANSLATION_MODELS)[number]["id"];

export const DEFAULT_TRANSLATION_MODEL_ID: TranslationModelId =
  "openai/gpt-6-astra";

export function isTranslationModelId(
  value: unknown,
): value is TranslationModelId {
  return TRANSLATION_MODELS.some((model) => model.id === value);
}

export function translationModelById(id: TranslationModelId) {
  const model = TRANSLATION_MODELS.find((item) => item.id === id);
  if (!model) {
    throw new Error(`Unknown translation model: ${id}`);
  }
  return model;
}
