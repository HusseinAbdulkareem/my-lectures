export const studentEditDefaultValues = {
  name: { ar: "", en: "" },
  description: { ar: "", en: "" },
  stage: "",
  isActive: true,
  isVisible: true,
};

export const studentValidationRules = {
  "name.ar": { required: "الاسم بالعربية مطلوب" },
  "name.en": { required: "الاسم بالإنجليزية مطلوب" },
  stage: { required: "المرحلة مطلوبة" },
};
