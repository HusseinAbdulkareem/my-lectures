export const stageDefaultValues = {
  name: { ar: "", en: "" },
  description: { ar: "", en: "" },
  order: 0,
  isActive: true,
  isVisible: true,
};

export const stageValidationRules = {
  "name.ar": { required: "الاسم بالعربية مطلوب" },
  "name.en": { required: "الاسم بالإنجليزية مطلوب" },
  order: { valueAsNumber: true },
};
