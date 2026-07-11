export const lectureDefaultValues = {
  title: { ar: "", en: "" },
  description: { ar: "", en: "" },
  stage: "",
  subject: "",
  doctor: "",
  thumbnail: null,
  video: null,
  pdf: null,
  attachments: [],
  order: 0,
  estimatedDuration: "",
  isFree: true,
  isPremium: false,
  isPublished: false,
  isVisible: true,
  isActive: true,
};

export const lectureValidationRules = {
  "title.ar": { required: "العنوان العربي مطلوب" },
  "title.en": { required: "العنوان الإنجليزي مطلوب" },
  stage: { required: "المرحلة مطلوبة" },
  subject: { required: "المادة مطلوبة" },
  doctor: { required: "المدرس مطلوب" },
  order: { valueAsNumber: true },
  estimatedDuration: { setValueAs: (value) => (value === "" ? undefined : Number(value)) },
};

export const getLectureFormValues = (lecture = {}) => ({
  ...lectureDefaultValues,
  ...lecture,
  title: { ...lectureDefaultValues.title, ...lecture.title },
  description: { ...lectureDefaultValues.description, ...lecture.description },
  stage: lecture.stage?._id || lecture.stage || "",
  subject: lecture.subject?._id || lecture.subject || "",
  doctor: lecture.doctor?._id || lecture.doctor || "",
  attachments: lecture.attachments || [],
  estimatedDuration: lecture.estimatedDuration ?? "",
});

const getFileMetadata = (file) => file && ({
  url: file.url,
  provider: file.provider,
  key: file.key,
  originalName: file.originalName,
  mimeType: file.mimeType,
  size: file.size,
  ...(file.duration !== undefined && { duration: file.duration }),
});

export const getLecturePayload = (values) => ({
  ...values,
  thumbnail: getFileMetadata(values.thumbnail),
  video: getFileMetadata(values.video),
  pdf: getFileMetadata(values.pdf),
  attachments: values.attachments.map(getFileMetadata),
});
