export const ALL = "all";

export const BOOLEAN_FILTER = { all: undefined, true: true, false: false };

export const formatDate = (value) => (value ? new Date(value).toLocaleDateString("ar-EG") : "-");
export const formatDateTime = (value) => (value ? new Date(value).toLocaleString("ar-EG") : "-");
export const formatDuration = (seconds) => (seconds == null ? "-" : `${seconds} ثانية`);

export const getStudentName = (student) => student?.name?.ar || student?.user?.name || "-";
export const getQuizTitle = (quiz) => quiz?.title?.ar || "-";
