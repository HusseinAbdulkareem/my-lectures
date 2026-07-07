import { useCallback } from 'react';
import { DEFAULT_LANGUAGE, LANGUAGES } from '../locales';
import useLanguageStore from '../store/languageStore';

export function useLanguage() {
  const language = useLanguageStore((state) => state.language);
  const isHydrated = useLanguageStore((state) => state.isHydrated);
  const setLanguage = useLanguageStore((state) => state.setLanguage);
  const hydrate = useLanguageStore((state) => state.hydrate);

  const meta = LANGUAGES[language] ?? LANGUAGES[DEFAULT_LANGUAGE];

  const t = useCallback(
    (key, params) => useLanguageStore.getState().translate(key, params),
    [language]
  );

  return {
    language,
    isRTL: meta.isRTL,
    direction: meta.isRTL ? 'rtl' : 'ltr',
    languages: LANGUAGES,
    isHydrated,
    setLanguage,
    hydrate,
    t,
    // Pick the correct glyph for direction-sensitive icons (e.g. back chevrons).
    mirrorIcon: (ltrName, rtlName) => (meta.isRTL ? rtlName : ltrName),
  };
}

export default useLanguage;
