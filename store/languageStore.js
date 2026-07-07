import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { DEFAULT_LANGUAGE, translations } from '../locales';

const STORAGE_KEY = 'medacademy.language';

function resolve(dict, key) {
  return key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), dict);
}

export const useLanguageStore = create((set, get) => ({
  language: DEFAULT_LANGUAGE,
  isHydrated: false,

  hydrate: async () => {
    try {
      const saved = await SecureStore.getItemAsync(STORAGE_KEY);
      if (saved && translations[saved]) {
        set({ language: saved, isHydrated: true });
        return;
      }
    } catch (error) {
      // SecureStore unavailable (e.g. web) — keep default language
    }
    set({ isHydrated: true });
  },

  setLanguage: async (language) => {
    if (!translations[language]) return;
    set({ language });
    try {
      await SecureStore.setItemAsync(STORAGE_KEY, language);
    } catch (error) {
      // Persistence failure should not block the UI from switching language
    }
  },

  translate: (key, params) => {
    const { language } = get();
    const value = resolve(translations[language], key) ?? resolve(translations[DEFAULT_LANGUAGE], key) ?? key;

    if (!params) return value;

    return Object.keys(params).reduce(
      (acc, paramKey) => acc.replace(new RegExp(`{{${paramKey}}}`, 'g'), params[paramKey]),
      value
    );
  },
}));

export default useLanguageStore;
