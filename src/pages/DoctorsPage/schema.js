export const doctorDefaultValues = {
  name: { ar: "", en: "" },
  description: { ar: "", en: "" },
  subjects: [],
  isActive: true,
  isVisible: true,
};

export const doctorValidationRules = {
  "name.ar": { required: "الاسم بالعربية مطلوب" },
  "name.en": { required: "الاسم بالإنجليزية مطلوب" },
};
