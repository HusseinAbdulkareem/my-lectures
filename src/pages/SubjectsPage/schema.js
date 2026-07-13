export const subjectDefaultValues = {
  name: { ar: "", en: "" },
  stage: "",
  isActive: true,
  isVisible: true,
};

export const subjectValidationRules = {
  "name.ar": { required: "الاسم بالعربية مطلوب" },
  "name.en": { required: "الاسم بالإنجليزية مطلوب" },
  stage: { required: "المرحلة مطلوبة" },
};
