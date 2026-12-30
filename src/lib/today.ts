/** その地域での日付を「2026-01-02」の形で返す */
export function getToday(timeZone: string, now: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat("ja-JP", {
    timeZone: timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });

  const parts = formatter.formatToParts(now);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  return `${year}-${month}-${day}`;
}
