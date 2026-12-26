import { useAppContext } from '../../context/AppContext';

type Vars = Record<string, string | number>;

// Locale used for weekday/month names. "-u-nu-latn" keeps digits Latin so day
// numbers match the prices and times, which are always shown with Latin digits.
const LOCALE: Record<string, string> = {
  en: 'en-IN', hi: 'hi-IN-u-nu-latn', mr: 'mr-IN-u-nu-latn', bn: 'bn-IN-u-nu-latn', ta: 'ta-IN-u-nu-latn', te: 'te-IN-u-nu-latn',
};
export const dateLocaleFor = (language: string) => LOCALE[language] ?? 'en-IN';

// Translation helper for the Raghav booking flow: rt() looks a key up in the
// selected language (falling back to English, like t()) and fills {placeholders};
// rtRaw() returns the given fallback when there's no translation for the key
// (used for backend-provided words such as tags and language names).
export function useRaghavT() {
  const { t, language } = useAppContext();
  const rt = (key: string, vars?: Vars): string => {
    let s = t(key);
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
    return s;
  };
  const rtRaw = (key: string, fallback: string): string => {
    const s = t(key);
    return s === key ? fallback : s;
  };
  const slug = (s: string) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  return {
    rt,
    rtRaw,
    language,
    dateLocale: dateLocaleFor(language),
    tag: (s: string) => rtRaw(`rg_tag_${slug(s)}`, s),
    langName: (s: string) => rtRaw(`rg_lang_${slug(s)}`, s),
  };
}
