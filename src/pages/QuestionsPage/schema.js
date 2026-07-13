export const ALL = "all";

export const questionDefaultValues = {
  quiz: "",
  text: { ar: "", en: "" },
  explanation: { ar: "", en: "" },
  marks: 1,
  order: 0,
  answers: [
    { text: { ar: "", en: "" }, isCorrect: true, order: 0 },
    { text: { ar: "", en: "" }, isCorrect: false, order: 1 },
  ],
  isVisible: true,
  isActive: true,
};

export const questionValidationRules = {
  quiz: { required: "الاختبار مطلوب" },
  "text.ar": { required: "نص السؤال بالعربية مطلوب" },
  "text.en": { required: "نص السؤال بالإنجليزية مطلوب" },
  marks: { required: "الدرجة مطلوبة", valueAsNumber: true, min: { value: 0.01, message: "الدرجة يجب أن تكون أكبر من صفر" } },
  order: { valueAsNumber: true },
};

export const answerValidationRules = {
  ar: { required: "الإجابة العربية مطلوبة" },
  en: { required: "الإجابة الإنجليزية مطلوبة" },
};

// The backend's PATCH /questions/:id body has no `quiz` field (question.validation.js
// `update` schema) — a question's quiz cannot be changed after creation, so the
// edit form only ever reads `quiz` for display, never submits it.
export const getQuestionFormValues = (question = {}) => ({
  quiz: question.quiz?._id || question.quiz || "",
  text: { ...questionDefaultValues.text, ...question.text },
  explanation: { ...questionDefaultValues.explanation, ...question.explanation },
  marks: question.marks ?? questionDefaultValues.marks,
  order: question.order ?? questionDefaultValues.order,
  answers: question.answers?.length
    ? question.answers.map((answer, index) => ({
        text: { ar: answer.text?.ar || "", en: answer.text?.en || "" },
        isCorrect: !!answer.isCorrect,
        order: answer.order ?? index,
      }))
    : questionDefaultValues.answers,
  isVisible: question.isVisible ?? questionDefaultValues.isVisible,
  isActive: question.isActive ?? questionDefaultValues.isActive,
});

export const validateQuestionAnswers = (answers) => {
  if (answers.length < 2) return "يجب إضافة إجابتين على الأقل";
  if (!answers.some((answer) => answer.isCorrect)) return "يجب تحديد إجابة صحيحة";
  return true;
};

// create: POST /questions body needs `quiz`. update: PATCH /questions/:id
// body must never include it (see getQuestionFormValues comment above).
export const getQuestionPayload = ({ text, explanation, marks, order, answers, isVisible, isActive }) => ({
  text,
  explanation,
  marks,
  order,
  answers: answers.map((answer, index) => ({ text: answer.text, isCorrect: answer.isCorrect, order: index })),
  isVisible,
  isActive,
});
