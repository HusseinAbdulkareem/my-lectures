const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function getDaysRemaining(dateString, now = new Date()) {
  const target = new Date(dateString);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  return Math.round((startOfTarget - startOfToday) / MS_PER_DAY);
}

export function formatShortDate(dateString, language) {
  return new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short' }).format(new Date(dateString));
}

export function getDayOfYear(now = new Date()) {
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now - start) / MS_PER_DAY);
}
