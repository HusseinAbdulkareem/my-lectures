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

export function formatTimeAgo(dateString, language, now = new Date()) {
  const date = new Date(dateString);
  const diffMs = now - date;
  const diffMinutes = Math.round(diffMs / (1000 * 60));
  const diffHours = Math.round(diffMinutes / 60);
  const diffDays = Math.round(diffHours / 24);

  if (typeof Intl !== 'undefined' && typeof Intl.RelativeTimeFormat === 'function') {
    const formatter = new Intl.RelativeTimeFormat(language, { numeric: 'auto' });

    if (diffMinutes < 60) return formatter.format(-diffMinutes, 'minute');
    if (diffHours < 24) return formatter.format(-diffHours, 'hour');
    return formatter.format(-diffDays, 'day');
  }

  const isArabic = language === 'ar';
  if (diffMinutes < 60) {
    return isArabic ? `قبل ${diffMinutes} دقيقة` : `${diffMinutes} min ago`;
  }
  if (diffHours < 24) {
    return isArabic ? `قبل ${diffHours} ساعة` : `${diffHours} hr ago`;
  }
  return isArabic ? `قبل ${diffDays} يوم` : `${diffDays} days ago`;
}
