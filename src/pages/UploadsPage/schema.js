export const ALL = "all";

export const uploadDefaultValues = {
  assignmentId: "",
  file: null,
};

export const uploadValidationRules = {
  assignmentId: { required: "التكليف التدريسي مطلوب" },
  file: {
    validate: (files) => files?.length > 0 || "الملف مطلوب",
  },
};

// Mirrors backend FILE_CATEGORIES (upload.constants.js) — the only category
// values the API accepts for the `category` filter.
export const CATEGORY_OPTIONS = [
  { value: "image", label: "صورة" },
  { value: "video", label: "فيديو" },
  { value: "document", label: "مستند" },
];

export const CATEGORY_LABELS = Object.fromEntries(CATEGORY_OPTIONS.map((option) => [option.value, option.label]));

const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5050/api").replace(/\/api\/?$/, "");

export const getAssetUrl = (upload) => (upload?.url?.startsWith("http") ? upload.url : `${API_ORIGIN}${upload?.url || ""}`);

export const formatFileSize = (size = 0) =>
  size >= 1024 * 1024 ? `${(size / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1024))} KB`;

export const formatUploadDate = (value) => (value ? new Date(value).toLocaleDateString("ar-EG") : "-");
