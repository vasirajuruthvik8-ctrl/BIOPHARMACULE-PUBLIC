// A short, human-readable reference derived deterministically from the
// message's own id and date -- no counter/sequence table needed, so there's
// no race condition between two quotes sent at the same moment.
export function quoteReference(messageId: string, createdAt: Date): string {
  const datePart = createdAt.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = messageId.slice(-4).toUpperCase();
  return `BP-${datePart}-${suffix}`;
}

// Quotes aren't open-ended offers -- give every one an expiry, standard
// practice per every quotation format researched.
export function quoteValidUntil(createdAt: Date, days = 15): Date {
  return new Date(createdAt.getTime() + days * 24 * 60 * 60 * 1000);
}
