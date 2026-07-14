export const quizDefaultValues = {
  title: { ar: "", en: "" },
  description: { ar: "", en: "" },
  assignmentId: "",
  lecture: "",
  duration: 30,
  passingScore: 50,
  totalMarks: 0,
  maxAttempts: 1,
  randomizeQuestions: false,
  randomizeAnswers: false,
  showResultImmediately: true,
  showCorrectAnswers: false,
  startDate: "",
  endDate: "",
  order: 0,
  isPublished: false,
};

export const quizValidationRules = {
  "title.ar": { required: "العنوان العربي مطلوب" },
  "title.en": { required: "العنوان الإنجليزي مطلوب" },
  assignmentId: { required: "التكليف التدريسي مطلوب" },
  lecture: { required: "المحاضرة مطلوبة" },
  duration: { required: "المدة مطلوبة", valueAsNumber: true, min: { value: 1, message: "المدة يجب أن تكون أكبر من صفر" } },
  passingScore: { required: "درجة النجاح مطلوبة", valueAsNumber: true, min: { value: 0, message: "الحد الأدنى صفر" }, max: { value: 100, message: "الحد الأعلى 100" } },
  totalMarks: { valueAsNumber: true, min: { value: 0, message: "مجموع الدرجات لا يمكن أن يكون سالباً" } },
  maxAttempts: { required: "عدد المحاولات مطلوب", valueAsNumber: true, min: { value: 1, message: "يجب السماح بمحاولة واحدة على الأقل" } },
  order: { valueAsNumber: true },
};

export const getQuizFormValues = (quiz = {}) => ({
  title: { ...quizDefaultValues.title, ...quiz.title },
  description: { ...quizDefaultValues.description, ...quiz.description },
  assignmentId:
    quiz.lecture?.assignment?._id || quiz.assignmentId || "",
  lecture: quiz.lecture?._id || quiz.lecture || "",
  duration: quiz.duration ?? quizDefaultValues.duration,
  passingScore: quiz.passingScore ?? quizDefaultValues.passingScore,
  totalMarks: quiz.totalMarks ?? quizDefaultValues.totalMarks,
  maxAttempts: quiz.maxAttempts ?? quizDefaultValues.maxAttempts,
  randomizeQuestions: quiz.randomizeQuestions ?? quizDefaultValues.randomizeQuestions,
  randomizeAnswers: quiz.randomizeAnswers ?? quizDefaultValues.randomizeAnswers,
  showResultImmediately: quiz.showResultImmediately ?? quizDefaultValues.showResultImmediately,
  showCorrectAnswers: quiz.showCorrectAnswers ?? quizDefaultValues.showCorrectAnswers,
  startDate: quiz.startDate ? new Date(quiz.startDate).toISOString().slice(0, 16) : "",
  endDate: quiz.endDate ? new Date(quiz.endDate).toISOString().slice(0, 16) : "",
  order: quiz.order ?? quizDefaultValues.order,
  isPublished: quiz.isPublished ?? quizDefaultValues.isPublished,
});

export const getQuizPayload = ({ title, description, lecture, duration, passingScore, totalMarks, maxAttempts, randomizeQuestions, randomizeAnswers, showResultImmediately, showCorrectAnswers, startDate, endDate, order, isPublished }, cleared = {}) => ({
  title,
  description,
  lecture,
  duration,
  passingScore,
  totalMarks,
  maxAttempts,
  randomizeQuestions,
  randomizeAnswers,
  showResultImmediately,
  showCorrectAnswers,
  order,
  isPublished,
  ...(startDate ? { startDate: new Date(startDate).toISOString() } : cleared.startDate ? { startDate: null } : {}),
  ...(endDate ? { endDate: new Date(endDate).toISOString() } : cleared.endDate ? { endDate: null } : {}),
});

export const questionDefaultValues = {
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
  "text.ar": { required: "نص السؤال بالعربية مطلوب" },
  "text.en": { required: "نص السؤال بالإنجليزية مطلوب" },
  marks: { required: "الدرجة مطلوبة", valueAsNumber: true, min: { value: 0.01, message: "الدرجة يجب أن تكون أكبر من صفر" } },
  order: { valueAsNumber: true },
};

export const answerValidationRules = {
  ar: { required: "الإجابة العربية مطلوبة" },
  en: { required: "الإجابة الإنجليزية مطلوبة" },
};

export const getQuestionFormValues = (question) => {
  const safeQuestion = question || {};
  const validAnswers = Array.isArray(safeQuestion.answers)
    ? safeQuestion.answers.filter(Boolean)
    : [];

  return {
    text: { ...questionDefaultValues.text, ...safeQuestion.text },
    explanation: {
      ...questionDefaultValues.explanation,
      ...safeQuestion.explanation,
    },
    marks: safeQuestion.marks ?? questionDefaultValues.marks,
    order: safeQuestion.order ?? questionDefaultValues.order,
    answers: validAnswers.length
      ? validAnswers.map((answer, index) => ({
          text: {
            ar: answer.text?.ar || "",
            en: answer.text?.en || "",
          },
          isCorrect: Boolean(answer.isCorrect),
          order: answer.order ?? index,
        }))
      : questionDefaultValues.answers.map((answer) => ({
          ...answer,
          text: { ...answer.text },
        })),
    isVisible: safeQuestion.isVisible ?? questionDefaultValues.isVisible,
    isActive: safeQuestion.isActive ?? questionDefaultValues.isActive,
  };
};

export const validateQuestionAnswers = (answers) => {
  if (answers.length < 2) return "يجب إضافة إجابتين على الأقل";
  if (!answers.some((answer) => answer.isCorrect)) return "يجب تحديد إجابة صحيحة";
  return true;
};

export const formatQuizDuration = (minutes) => {
  const totalMinutes = Number(minutes);
  if (!Number.isFinite(totalMinutes) || totalMinutes < 0) return "-";

  const hours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;
  if (hours === 0) return `${remainingMinutes} دقيقة`;
  if (remainingMinutes === 0) return `${hours} ساعة`;
  return `${hours} ساعة و${remainingMinutes} دقيقة`;
};
