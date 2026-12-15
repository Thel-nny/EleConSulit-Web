// Always Philippine time, so the server and every browser show the same value.
const DATE_TIME = new Intl.DateTimeFormat("en-PH", {
  timeZone: "Asia/Manila",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const TIME = new Intl.DateTimeFormat("en-PH", {
  timeZone: "Asia/Manila",
  hour: "numeric",
  minute: "2-digit",
});

const DATE = new Intl.DateTimeFormat("en-PH", {
  timeZone: "Asia/Manila",
  month: "short",
  day: "numeric",
  year: "numeric",
});

/** "Dec 15, 2:30 PM" */
export function FormatDateTime(iso: string): string {
  return DATE_TIME.format(new Date(iso));
}

/** "2:30 PM" */
export function FormatTime(iso: string): string {
  return TIME.format(new Date(iso));
}

/** "Dec 1, 2026"; accepts "YYYY-MM-DD" or a full ISO timestamp. */
export function FormatDate(value: string): string {
  const iso = value.length === 10 ? `${value}T00:00:00+08:00` : value;
  return DATE.format(new Date(iso));
}
