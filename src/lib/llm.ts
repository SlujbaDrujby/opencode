const MISTRAL_API_URL = "https://api.mistral.ai/v1/chat/completions";
const MODEL = "mistral-small-latest";

export const LANG_NAMES: Record<string, string> = {
  fr: "French",
  ru: "Russian",
  uk: "Ukrainian",
  ar: "Arabic",
  fa: "Persian (Dari)",
  ps: "Pashto",
  tg: "Tigrinya",
  am: "Amharic",
  en: "English",
  tr: "Turkish",
  ka: "Georgian",
  hy: "Armenian",
  kk: "Kazakh",
  ce: "Chechen",
  es: "Spanish",
  pt: "Portuguese",
};

export type TranslationResult = { text: string; model: string } | null;

export async function mistralTranslate(
  text: string,
  sourceLang: string,
  targetLang: string,
): Promise<TranslationResult> {
  const apiKey = process.env.MISTRAL_API_KEY;
  if (!apiKey || !text.trim() || sourceLang === targetLang) return null;

  const sourceName = LANG_NAMES[sourceLang] ?? sourceLang;
  const targetName = LANG_NAMES[targetLang] ?? targetLang;

  try {
    const res = await fetch(MISTRAL_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.2,
        max_tokens: 4000,
        messages: [
          {
            role: "system",
            content:
              "You are a professional translator for a community forum about children's and families' rights in France. Translate the user message exactly from the source language into the target language. Preserve all markdown formatting (lists, bold, links, line breaks), numbers, names of institutions, laws and article references as-is. Do not add explanations, notes or quotes. Reply with the translation only.",
          },
          {
            role: "user",
            content: `Translate from ${sourceName} to ${targetName}:\n\n${text}`,
          },
        ],
      }),
      signal: AbortSignal.timeout(30_000),
    });

    if (!res.ok) return null;

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const out = data.choices?.[0]?.message?.content?.trim();
    if (!out) return null;
    return { text: out, model: MODEL };
  } catch {
    return null;
  }
}
