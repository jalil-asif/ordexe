import { format, parseISO } from "date-fns";

/** Change against the previous period, or null when there is nothing to compare. */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

/** "12 Oct" from a YYYY-MM-DD local day. */
export const shortDay = (date: string) => format(parseISO(date), "d MMM");

/** "Mon" from a YYYY-MM-DD local day. */
export const weekday = (date: string) => format(parseISO(date), "EEE");

export const statusLabel = (status: string) => {
  const text = status.replace(/[-_]/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};
