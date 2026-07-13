export const lectureDefaultValues = {
  title: { ar: "", en: "" },
  description: { ar: "", en: "" },
  assignmentId: "",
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
  assignmentId: { required: "التكليف التدريسي مطلوب" },
  order: { valueAsNumber: true },
  estimatedDuration: { setValueAs: (value) => (value === "" ? undefined : Number(value)) },
};

export const getLectureFormValues = (lecture = {}) => ({
  ...lectureDefaultValues,
  ...lecture,
  title: { ...lectureDefaultValues.title, ...lecture.title },
  description: { ...lectureDefaultValues.description, ...lecture.description },
  assignmentId:
    lecture.assignment?._id || lecture.assignmentId || lecture.assignment || "",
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

export const getLecturePayload = ({
  title,
  description,
  assignmentId,
  thumbnail,
  video,
  pdf,
  attachments,
  order,
  estimatedDuration,
  isFree,
  isPremium,
  isPublished,
  isVisible,
  isActive,
}) => ({
  title,
  description,
  assignmentId,
  thumbnail: getFileMetadata(thumbnail),
  video: getFileMetadata(video),
  pdf: getFileMetadata(pdf),
  attachments: attachments.map(getFileMetadata),
  order,
  estimatedDuration,
  isFree,
  isPremium,
  isPublished,
  isVisible,
  isActive,
});
