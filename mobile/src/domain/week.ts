// Local calendar days stay on the chosen day across DST and time zone changes.
export function dayKey(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function asDate(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}
export function validDay(day: unknown): day is string {
  return (
    typeof day === "string" &&
    /^20\d\d-\d\d-\d\d$/.test(day) &&
    dayKey(asDate(day)) === day
  );
}
export function dayFrom(today: string, offset: number) {
  const date = asDate(today);
  date.setDate(date.getDate() + offset);
  return dayKey(date);
}
export function dayLabel(day: string | undefined, today = dayKey()) {
  if (!day) return "Any day";
  if (day === today) return "Today";
  if (day === dayFrom(today, 1)) return "Tomorrow";
  return asDate(day).toLocaleDateString("en-AU", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}
export function plannedTime(item: { day?: string; reminderAt?: number }) {
  const dayTime = item.day ? asDate(item.day).setHours(0, 0, 0, 0) : Infinity;
  return Math.min(dayTime, item.reminderAt ?? Infinity);
}
export function nextWeek(day: string | undefined, today = dayKey()) {
  if (!day) return dayFrom(today, 7);
  if (day > today) return dayFrom(day, 7);
  const distance = (asDate(day).getDay() - asDate(today).getDay() + 7) % 7;
  return dayFrom(today, distance || 7);
}
