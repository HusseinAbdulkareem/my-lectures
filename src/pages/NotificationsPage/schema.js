export const AUDIENCE_TYPES = [
  { value: "students", label: "جميع الطلاب" },
  { value: "doctors", label: "جميع المدرسين" },
  { value: "specific_stage", label: "مرحلة محددة" },
];

const ACTIVE_AUDIENCE_TYPES = new Set(AUDIENCE_TYPES.map((item) => item.value));

export const NOTIFICATION_TYPES = [
  { value: "general", label: "عام" },
  { value: "lecture", label: "محاضرة" },
  { value: "quiz", label: "اختبار" },
  { value: "subscription", label: "اشتراك" },
  { value: "update", label: "تحديث" },
  { value: "promotion", label: "عرض" },
  { value: "custom", label: "مخصص" },
];

export const notificationDefaultValues = {
  title: { ar: "", en: "" },
  body: { ar: "", en: "" },
  image: null,
  type: "general",
  targetAudience: { type: "students", stage: "" },
  publishImmediately: true,
  scheduledPublishDate: "",
  expirationDate: "",
  isPublished: false,
  isVisible: true,
  isActive: true,
};

export const notificationValidationRules = {
  "title.ar": { required: "العنوان العربي مطلوب" },
  "title.en": { required: "العنوان الإنجليزي مطلوب" },
  "body.ar": { required: "الرسالة العربية مطلوبة" },
  "body.en": { required: "الرسالة الإنجليزية مطلوبة" },
  scheduledPublishDate: (publishImmediately) => ({ validate: (value) => publishImmediately || !!value || "تاريخ النشر المجدول مطلوب" }),
};

export const getNotificationFormValues = (notification = {}) => ({
  title: { ar: notification.title?.ar || "", en: notification.title?.en || "" },
  body: { ar: notification.body?.ar || "", en: notification.body?.en || "" },
  image: notification.image || null,
  type: notification.type || "general",
  targetAudience: {
    type: ACTIVE_AUDIENCE_TYPES.has(notification.targetAudience?.type)
      ? notification.targetAudience.type
      : "students",
    stage: notification.targetAudience?.stage?._id || notification.targetAudience?.stage || "",
  },
  publishImmediately: notification.publishImmediately ?? true,
  scheduledPublishDate: notification.scheduledPublishDate ? new Date(notification.scheduledPublishDate).toISOString().slice(0, 16) : "",
  expirationDate: notification.expirationDate ? new Date(notification.expirationDate).toISOString().slice(0, 16) : "",
  isPublished: notification.isPublished ?? false,
  isVisible: notification.isVisible ?? true,
  isActive: notification.isActive ?? true,
});

const getImageMetadata = (image) => image && ({ url: image.url, provider: image.provider, key: image.key, originalName: image.originalName, mimeType: image.mimeType, size: image.size });

export const getNotificationPayload = ({ title, body, image, type, targetAudience, publishImmediately, scheduledPublishDate, expirationDate, isPublished, isVisible, isActive }, cleared = {}) => ({
  title,
  body,
  ...(image ? { image: getImageMetadata(image) } : cleared.image ? { image: null } : {}),
  type,
  targetAudience: {
    type: targetAudience.type,
    ...(targetAudience.type === "specific_stage" && { stage: targetAudience.stage }),
  },
  publishImmediately,
  ...(!publishImmediately && scheduledPublishDate
    ? { scheduledPublishDate: new Date(scheduledPublishDate).toISOString() }
    : cleared.scheduledPublishDate ? { scheduledPublishDate: null } : {}),
  ...(expirationDate
    ? { expirationDate: new Date(expirationDate).toISOString() }
    : cleared.expirationDate ? { expirationDate: null } : {}),
  isPublished,
  isVisible,
  isActive,
});
