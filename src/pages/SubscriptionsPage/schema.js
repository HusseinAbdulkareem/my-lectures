export const subscriptionDefaultValues = {
  name: { ar: "", en: "" },
  description: { ar: "", en: "" },
  price: 0,
  currency: "USD",
  durationInDays: 30,
  displayOrder: 0,
  color: "",
  badge: "",
  image: null,
  features: [],
  isRecommended: false,
  isVisible: true,
  isActive: true,
};

export const subscriptionValidationRules = {
  "name.ar": { required: "الاسم العربي مطلوب" },
  "name.en": { required: "الاسم الإنجليزي مطلوب" },
  price: { required: "السعر مطلوب", valueAsNumber: true, min: { value: 0, message: "السعر لا يمكن أن يكون سالباً" } },
  currency: { required: "العملة مطلوبة", minLength: { value: 3, message: "رمز العملة يجب أن يتكون من 3 أحرف" }, maxLength: { value: 3, message: "رمز العملة يجب أن يتكون من 3 أحرف" } },
  durationInDays: { required: "المدة مطلوبة", valueAsNumber: true, min: { value: 1, message: "المدة يجب أن تكون يوماً واحداً على الأقل" } },
  displayOrder: { valueAsNumber: true },
};

export const featureDefaultValue = { ar: "", en: "" };

export const getSubscriptionFormValues = (subscription = {}) => ({
  name: { ar: subscription.name?.ar || "", en: subscription.name?.en || "" },
  description: { ar: subscription.description?.ar || "", en: subscription.description?.en || "" },
  price: subscription.price ?? 0,
  currency: subscription.currency || "USD",
  durationInDays: subscription.durationInDays ?? 30,
  displayOrder: subscription.displayOrder ?? 0,
  color: subscription.color || "",
  badge: subscription.badge || "",
  image: subscription.image || null,
  features: subscription.features || [],
  isRecommended: subscription.isRecommended ?? false,
  isVisible: subscription.isVisible ?? true,
  isActive: subscription.isActive ?? true,
});

const getImageMetadata = (image) => image && ({ url: image.url, provider: image.provider, key: image.key, originalName: image.originalName, mimeType: image.mimeType, size: image.size });

export const getSubscriptionPayload = ({ name, description, price, currency, durationInDays, displayOrder, color, badge, image, features, isRecommended, isVisible, isActive }, cleared = {}) => ({
  name,
  description,
  price,
  currency: currency.toUpperCase(),
  durationInDays,
  displayOrder,
  ...(color && { color }),
  ...(badge && { badge }),
  ...(image ? { image: getImageMetadata(image) } : cleared.image ? { image: null } : {}),
  features,
  isRecommended,
  isVisible,
  isActive,
});
