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

// en-CA formats dates as "YYYY-MM-DD".
const ISO_DATE = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" });

/** Today's date in Manila as "YYYY-MM-DD". */
export function TodayInManila(): string {
  return ISO_DATE.format(new Date());
}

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

/** "Just now", "12 min ago", "6 h 18 min ago" or "3 days ago", measured from `now`. */
export function FormatAgo(iso: string, now: string): string {
  const minutes = Math.floor(
    (new Date(now).getTime() - new Date(iso).getTime()) / 60_000
  );
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    const rest = minutes % 60;
    return rest ? `${hours} h ${rest} min ago` : `${hours} h ago`;
  }
  const days = Math.floor(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"} ago`;
}
