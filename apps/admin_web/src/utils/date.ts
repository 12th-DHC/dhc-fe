export function toDateKey(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getWeekOfMonth(date: Date) {
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
  const offset = (firstDay.getDay() + 6) % 7;
  return Math.ceil((date.getDate() + offset) / 7);
}

export function getWeekStartDate(year: number, month: number, week: number) {
  const firstDay = new Date(year, month - 1, 1);
  const offset = (firstDay.getDay() + 6) % 7;
  const monday = new Date(year, month - 1, 1 - offset + (week - 1) * 7);
  return monday <= new Date(year, month, 0) ? toDateKey(monday) : null;
}
