const STYLES: Record<string, string> = {
  // Product status
  DRAFT: "bg-bg text-ink-faint border-border-strong",
  PUBLISHED: "bg-success/10 text-success border-success/30",
  ARCHIVED: "bg-warning/10 text-warning border-warning/30",
  // Inquiry status
  NEW: "bg-info/10 text-info border-info/30",
  IN_PROGRESS: "bg-warning/10 text-warning border-warning/30",
  ORDERED: "bg-teal-soft text-teal border-teal/30",
  RESOLVED: "bg-success/10 text-success border-success/30",
  CLOSED: "bg-bg text-ink-faint border-border-strong",
  // Payment status
  UNPAID: "bg-warning/10 text-warning border-warning/30",
  PARTIAL: "bg-warning/10 text-warning border-warning/30",
  PAID: "bg-success/10 text-success border-success/30",
  // Inquiry customer response
  PENDING: "bg-bg text-ink-faint border-border-strong",
  ACCEPTED: "bg-success/10 text-success border-success/30",
  DECLINED: "bg-error/10 text-error border-error/30",
};

const LABELS: Record<string, string> = {
  IN_PROGRESS: "In Progress",
  ORDERED: "Ordered",
  UNPAID: "Payment Pending",
  PARTIAL: "Partially Paid",
  PAID: "Paid",
  PENDING: "Awaiting response",
  ACCEPTED: "Accepted",
  DECLINED: "Declined",
};

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide ${STYLES[status] ?? STYLES.DRAFT}`}
    >
      {label ?? LABELS[status] ?? status}
    </span>
  );
}
