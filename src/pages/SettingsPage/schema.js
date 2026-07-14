export const APPLICATION_FIELDS = [
  { key: "appName", label: "اسم التطبيق", type: "text" },
  { key: "appDescription", label: "وصف التطبيق", type: "textarea" },
  { key: "supportEmail", label: "بريد الدعم الفني", type: "email" },
  { key: "supportPhone", label: "هاتف الدعم الفني", type: "tel" },
  { key: "copyrightText", label: "نص حقوق النشر", type: "text" },
];

export const MOBILE_FIELDS = [
  { key: "latestVersion", label: "الإصدار الحالي", type: "text" },
  { key: "minimumSupportedVersion", label: "الحد الأدنى للإصدار المدعوم", type: "text" },
  { key: "downloadUrl", label: "رابط تحميل التطبيق", type: "url" },
  { key: "maintenanceMessage", label: "رسالة وضع الصيانة", type: "textarea" },
];

export const MOBILE_TOGGLES = [
  { key: "forceUpdate", label: "إجبار التحديث", description: "إجبار المستخدمين على تحديث التطبيق قبل الإصدار الأدنى المدعوم" },
  { key: "maintenanceMode", label: "وضع الصيانة", description: "إيقاف الوصول العام مؤقتاً أثناء الصيانة" },
];

export const FEATURE_FLAGS = [
  { key: "allowRegistration", label: "تسجيل الطلاب" },
  { key: "showAI", label: "المساعد الذكي" },
  { key: "showLectures", label: "المحاضرات" },
  { key: "showQuizzes", label: "الاختبارات" },
  { key: "showNotifications", label: "الإشعارات" },
  { key: "showSubscriptions", label: "الاشتراكات" },
  { key: "enableDownloads", label: "التنزيلات" },
  { key: "enableCertificates", label: "الشهادات" },
  { key: "showLeaderboard", label: "لوحة المتصدرين" },
  { key: "showComments", label: "التعليقات" },
  { key: "showBookmarks", label: "المفضلة" },
];

export const LANGUAGE_OPTIONS = [
  { value: "ar", label: "العربية" },
  { value: "en", label: "English" },
];

export const GENERAL_TEXT_FIELDS = [
  { key: "timezone", label: "المنطقة الزمنية", type: "text" },
  { key: "currency", label: "العملة الافتراضية", type: "text" },
];

export const GENERAL_TOGGLES = [
  { key: "isRTL", label: "الاتجاه من اليمين لليسار (RTL)", description: "الاتجاه الافتراضي لتطبيق الجوال" },
];

export const MEDIA_FIELDS = [
  { key: "appLogo", label: "شعار التطبيق", uploadCategory: "logo" },
  { key: "favicon", label: "أيقونة المتصفح (Favicon)", uploadCategory: "favicon" },
  { key: "splashImage", label: "صورة شاشة البداية", uploadCategory: "splash" },
  { key: "defaultThumbnail", label: "الصورة المصغرة الافتراضية", uploadCategory: "app_asset" },
];

export const SETTINGS_UPLOAD_CATEGORIES = Object.fromEntries(
  MEDIA_FIELDS.map((field) => [field.key, field.uploadCategory]),
);

const TEXT_KEYS = [
  ...APPLICATION_FIELDS,
  ...MOBILE_FIELDS,
  ...GENERAL_TEXT_FIELDS,
].map((field) => field.key);

const TOGGLE_KEYS = [
  ...MOBILE_TOGGLES,
  ...FEATURE_FLAGS,
  ...GENERAL_TOGGLES,
].map((field) => field.key);

const FILE_KEYS = MEDIA_FIELDS.map((field) => field.key);

export const SETTINGS_FIELD_KEYS = [...TEXT_KEYS, ...TOGGLE_KEYS, "defaultLanguage", ...FILE_KEYS];

export const settingsValidationRules = {
  appName: { required: "اسم التطبيق مطلوب" },
  supportEmail: {
    pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "صيغة البريد الإلكتروني غير صحيحة" },
  },
  downloadUrl: {
    pattern: { value: /^(https?:\/\/)[^\s]+$/i, message: "الرابط يجب أن يبدأ بـ http:// أو https://" },
  },
  latestVersion: {
    pattern: { value: /^\d+\.\d+\.\d+$/, message: "صيغة الإصدار يجب أن تكون مثل 1.0.0" },
  },
  minimumSupportedVersion: {
    pattern: { value: /^\d+\.\d+\.\d+$/, message: "صيغة الإصدار يجب أن تكون مثل 1.0.0" },
  },
  currency: {
    minLength: { value: 3, message: "رمز العملة يجب أن يتكون من 3 أحرف" },
    maxLength: { value: 3, message: "رمز العملة يجب أن يتكون من 3 أحرف" },
  },
};

// Maps the flat `{key: value}` map GET /settings resolves to into the RHF
// form's default values. Missing keys (not seeded yet) fall back to a safe
// empty value per field type — never fabricated data.
export const buildSettingsFormValues = (settingsMap = {}) => {
  const values = { defaultLanguage: settingsMap.defaultLanguage || "ar" };

  TEXT_KEYS.forEach((key) => {
    values[key] = settingsMap[key] ?? "";
  });

  TOGGLE_KEYS.forEach((key) => {
    values[key] = Boolean(settingsMap[key]);
  });

  FILE_KEYS.forEach((key) => {
    values[key] = settingsMap[key] ?? null;
  });

  return values;
};
