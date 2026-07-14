export const ALL = "all";

export const BOOLEAN_FILTER = {
  [ALL]: undefined,
  active: true,
  inactive: false,
  visible: true,
  hidden: false,
};

export const STATUS_OPTIONS = [
  { value: ALL, label: "كل الحالات" },
  { value: "active", label: "نشط" },
  { value: "inactive", label: "غير نشط" },
];

export const VISIBILITY_OPTIONS = [
  { value: ALL, label: "كل حالات الظهور" },
  { value: "visible", label: "ظاهر" },
  { value: "hidden", label: "مخفي" },
];

export const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString("ar-EG") : "-";

export const formatDateTime = (value) =>
  value ? new Date(value).toLocaleString("ar-EG") : "-";

export const getStudentName = (student) =>
  student?.name?.ar || student?.name?.en || "-";

export const getQuizTitle = (attempt) =>
  attempt?.quiz?.title?.ar || attempt?.quiz?.title?.en || "-";
