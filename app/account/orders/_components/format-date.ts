const date = new Intl.DateTimeFormat("en-MY", { dateStyle: "medium", timeZone: "Asia/Kuala_Lumpur" });

/** An ISO date as a day in Malaysia. Servers run in UTC, so the time zone is always given. */
export function formatDate(iso: string): string {
  return date.format(new Date(iso));
}
