// Text per language code, e.g. { ro: 'Brașov', en: 'Brasov' }
export type LocalizedText = Record<string, string>;

// List per language code, e.g. { ro: ['Brașov', 'Săcele'], en: ['Brasov', 'Sacele'] }
export type LocalizedList = Record<string, string[]>;

export type SocialLinks = Partial<
  Record<'facebook' | 'instagram' | 'linkedin' | 'youtube' | 'tiktok', string>
>;

// Value for `lang`, falling back to the site's default language, then English,
// then whatever language exists
export const localize = <T>(
  value: Record<string, T> | null | undefined,
  lang: string,
  defaultLanguage: string,
): T | undefined => {
  if (!value) return undefined;
  return (
    value[lang] ?? value[defaultLanguage] ?? value.en ?? Object.values(value)[0]
  );
};
