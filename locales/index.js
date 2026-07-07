import { ar } from './ar';
import { en } from './en';

export const DEFAULT_LANGUAGE = 'ar';

export const LANGUAGES = {
  ar: { code: 'ar', label: 'العربية', isRTL: true },
  en: { code: 'en', label: 'English', isRTL: false },
};

export const translations = { ar, en };

export default translations;
