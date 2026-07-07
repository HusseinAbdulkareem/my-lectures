import { useEffect } from 'react';
import { I18nManager } from 'react-native';
import { DEFAULT_LANGUAGE, LANGUAGES } from '../../locales';
import useLanguageStore from '../../store/languageStore';

export default function LanguageProvider({ children }) {
  const language = useLanguageStore((state) => state.language);
  const hydrate = useLanguageStore((state) => state.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    const isRTL = (LANGUAGES[language] ?? LANGUAGES[DEFAULT_LANGUAGE]).isRTL;

    if (I18nManager.isRTL !== isRTL) {
      I18nManager.allowRTL(isRTL);
      I18nManager.forceRTL(isRTL);
      // Native RTL mirroring (e.g. default TextInput alignment) only fully
      // applies after the next app reload. Every screen in this app reads
      // `isRTL` from useLanguage() directly, so the visible layout, text
      // alignment, and navigation direction update immediately regardless.
    }
  }, [language]);

  return children;
}
