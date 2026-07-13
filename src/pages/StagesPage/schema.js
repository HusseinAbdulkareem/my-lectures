export const stageDefaultValues = {
  name: { ar: "", en: "" },
  isActive: true,
  isVisible: true,
};

export const stageValidationRules = {
  "name.ar": { required: "الاسم بالعربية مطلوب" },
  "name.en": { required: "الاسم بالإنجليزية مطلوب" },
};
