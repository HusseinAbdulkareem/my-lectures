export const ALL = "all";

export const BOOLEAN_FILTER = { all: undefined, true: true, false: false };

export const formatDate = (value) => (value ? new Date(value).toLocaleDateString("ar-EG") : "-");
export const formatDateTime = (value) => (value ? new Date(value).toLocaleString("ar-EG") : "-");
export const formatDuration = (seconds) => {
  const totalSeconds = Number(seconds);
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "-";

  const totalMinutes = Math.floor(totalSeconds / 60);
  if (totalMinutes === 0) return "أقل من دقيقة";

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} دقيقة`;
  if (minutes === 0) return `${hours} ساعة`;
  return `${hours} ساعة و${minutes} دقيقة`;
};

export const getStudentName = (student) => student?.name?.ar || student?.user?.name || "-";
export const getQuizTitle = (quiz) => quiz?.title?.ar || "-";
