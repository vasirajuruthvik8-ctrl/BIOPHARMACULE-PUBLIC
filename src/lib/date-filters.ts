export const WHEN_OPTIONS = ["today", "yesterday", "week", "month", "year"] as const;
export type WhenOption = (typeof WHEN_OPTIONS)[number];

export const WHEN_LABEL: Record<WhenOption, string> = {
  today: "Today",
  yesterday: "Yesterday",
  week: "Last 7 days",
  month: "This month",
  year: "This year",
};

export type DateFilterParams = { when?: string; from?: string; to?: string };

export function parseWhen(when: string | undefined): WhenOption | undefined {
  return WHEN_OPTIONS.includes(when as WhenOption) ? (when as WhenOption) : undefined;
}

/**
 * Resolves a quick-pick period ("today"/"this month"/etc.) or an explicit
 * from/to range into concrete Date bounds for a Prisma createdAt filter.
 * An explicit range always wins over a quick-pick if both are present.
 */
export function getDateRange(params: DateFilterParams): { gte?: Date; lte?: Date } | undefined {
  if (params.from || params.to) {
    const gte = params.from ? new Date(`${params.from}T00:00:00`) : undefined;
    const lte = params.to ? new Date(`${params.to}T23:59:59.999`) : undefined;
    return { gte, lte };
  }

  const when = parseWhen(params.when);
  if (!when) return undefined;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(startOfToday.getTime() + 24 * 60 * 60 * 1000 - 1);

  switch (when) {
    case "today":
      return { gte: startOfToday, lte: endOfToday };
    case "yesterday": {
      const start = new Date(startOfToday);
      start.setDate(start.getDate() - 1);
      return { gte: start, lte: new Date(start.getTime() + 24 * 60 * 60 * 1000 - 1) };
    }
    case "week": {
      // A rolling trailing window (last 7 days including today), not the
      // calendar week -- matches how people actually expect "recent"
      // results to behave, and avoids items from a calendar week ago
      // (still "this month") disappearing from a Sunday-anchored range.
      const start = new Date(startOfToday);
      start.setDate(start.getDate() - 6);
      return { gte: start, lte: endOfToday };
    }
    case "month":
      return { gte: new Date(now.getFullYear(), now.getMonth(), 1), lte: endOfToday };
    case "year":
      return { gte: new Date(now.getFullYear(), 0, 1), lte: endOfToday };
  }
}

export function formatTimestamp(date: Date) {
  return date.toLocaleString("en-IN", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
    timeZone: "Asia/Kolkata",
  });
}
