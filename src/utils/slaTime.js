/**
 * Utilitas proyeksi estimasi waktu selesai dalam zona waktu Asia/Jakarta (WIB).
 * Membandingkan tanggal kalender langsung di zona waktu Asia/Jakarta agar
 * tetap akurat tepat di sekitar pergantian tengah malam (23:55 -> 00:05 WIB).
 */

const WIB_TIME_ZONE = 'Asia/Jakarta';

function getWibCalendarDayStamp(date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: WIB_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = Number(parts.find((p) => p.type === 'year')?.value || 0);
  const month = Number(parts.find((p) => p.type === 'month')?.value || 1);
  const day = Number(parts.find((p) => p.type === 'day')?.value || 1);

  return Date.UTC(year, month - 1, day);
}

function formatWibClock(date) {
  const parts = new Intl.DateTimeFormat('id-ID', {
    timeZone: WIB_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const hh = parts.find((p) => p.type === 'hour')?.value || '00';
  const mm = parts.find((p) => p.type === 'minute')?.value || '00';
  return `${hh}:${mm}`;
}

function formatWibShortDate(date) {
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: WIB_TIME_ZONE,
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).format(date);
}

export function formatEstimatedCompletionWib(slaHours, baseIsoDate = null) {
  const hours = Number(slaHours);
  if (!Number.isFinite(hours) || hours <= 0) return '';

  const baseDate = baseIsoDate ? new Date(baseIsoDate) : new Date();
  if (Number.isNaN(baseDate.getTime())) return '';

  const targetDate = new Date(baseDate.getTime() + hours * 60 * 60 * 1000);
  const baseDayMs = getWibCalendarDayStamp(baseDate);
  const targetDayMs = getWibCalendarDayStamp(targetDate);
  const dayDiff = Math.round((targetDayMs - baseDayMs) / (24 * 60 * 60 * 1000));

  const timeLabel = formatWibClock(targetDate);

  if (dayDiff === 0) {
    return `Hari ini, ±${timeLabel} WIB`;
  }
  if (dayDiff === 1) {
    return `Besok, ±${timeLabel} WIB`;
  }

  const dateLabel = formatWibShortDate(targetDate);
  return `${dateLabel} · ±${timeLabel} WIB`;
}
