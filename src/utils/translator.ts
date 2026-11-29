export type TargetLang = 'en' | 'fr' | 'de';

const GOOGLE_GTX_URL = 'https://translate.googleapis.com/translate_a/single';

/**
 * Traduce un testo dall'italiano alla lingua target usando l'endpoint pubblico gratuito
 * di Google Translate (`client=gtx`). Preserva i paragrafi separati da newline.
 */
export async function translateFromItalian(
  text: string,
  target: TargetLang,
): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return '';

  const url = `${GOOGLE_GTX_URL}?client=gtx&sl=it&tl=${target}&dt=t&q=${encodeURIComponent(trimmed)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const data = (await res.json()) as unknown;
  if (!Array.isArray(data) || !Array.isArray(data[0])) {
    throw new Error('Formato risposta non valido');
  }

  const segments = data[0] as Array<[string, ...unknown[]]>;
  return segments.map((seg) => (typeof seg?.[0] === 'string' ? seg[0] : '')).join('');
}

export interface TranslatedFields {
  title: string;
  body: string;
  tag?: string;
}

/**
 * Traduce titolo, testo/descrizione e (opzionale) tag in EN, FR e DE in parallelo.
 */
export async function translateAllLanguages(input: {
  title: string;
  body: string;
  tag?: string;
}): Promise<Record<TargetLang, TranslatedFields>> {
  const langs: TargetLang[] = ['en', 'fr', 'de'];

  const entries = await Promise.all(
    langs.map(async (lang) => {
      const [title, body, tag] = await Promise.all([
        translateFromItalian(input.title, lang),
        translateFromItalian(input.body, lang),
        input.tag ? translateFromItalian(input.tag, lang) : Promise.resolve(undefined),
      ]);
      return [lang, { title, body, ...(tag ? { tag } : {}) }] as const;
    }),
  );

  return Object.fromEntries(entries) as Record<TargetLang, TranslatedFields>;
}
