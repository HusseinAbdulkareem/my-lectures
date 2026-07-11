export const studentAddDefaultValues = {
  accountName: "",
  email: "",
  password: "",
  name: { ar: "", en: "" },
  description: { ar: "", en: "" },
  stage: "",
  isActive: true,
  isVisible: true,
};

export const studentEditDefaultValues = {
  name: { ar: "", en: "" },
  description: { ar: "", en: "" },
  stage: "",
  isActive: true,
  isVisible: true,
};

export const studentValidationRules = {
  accountName: { required: "اسم الحساب مطلوب" },
  email: {
    required: "البريد الإلكتروني مطلوب",
    pattern: { value: /^\S+@\S+\.\S+$/, message: "البريد الإلكتروني غير صالح" },
  },
  password: {
    required: "كلمة المرور مطلوبة",
    minLength: { value: 8, message: "يجب ألا تقل كلمة المرور عن 8 أحرف" },
  },
  "name.ar": { required: "الاسم بالعربية مطلوب" },
  "name.en": { required: "الاسم بالإنجليزية مطلوب" },
  stage: { required: "المرحلة مطلوبة" },
};
