export type PaymentEntry = {
  id: string;
  amount: number;
  note: string | null;
  paidAt: Date;
};

export type PaymentStatus = "UNTRACKED" | "UNPAID" | "PARTIAL" | "PAID";

type LabeledPayment = PaymentEntry & { label: string };

export type PaymentSummary = {
  totalPaid: number;
  totalAmount: number | null;
  remaining: number | null;
  status: PaymentStatus;
  labeledPayments: LabeledPayment[];
};

/**
 * Labels each payment in chronological order: "Partial payment N" for
 * everything before the running total reaches totalAmount, "Final payment"
 * for the one that crosses it, and "Additional payment" for anything
 * recorded after the total was already met (overpayment/adjustment).
 * Status and labels are derived here rather than stored, so they never
 * drift out of sync with the actual payment rows.
 */
export function summarizePayments(payments: PaymentEntry[], totalAmount: number | null): PaymentSummary {
  const sorted = [...payments].sort((a, b) => a.paidAt.getTime() - b.paidAt.getTime());

  let running = 0;
  let partialCount = 0;
  const labeledPayments: LabeledPayment[] = sorted.map((payment) => {
    const before = running;
    running += payment.amount;

    let label: string;
    if (totalAmount != null && before < totalAmount && running >= totalAmount) {
      label = "Final payment";
    } else if (totalAmount != null && before >= totalAmount) {
      label = "Additional payment";
    } else {
      partialCount += 1;
      label = `Partial payment ${partialCount}`;
    }

    return { ...payment, label };
  });

  const totalPaid = running;
  let status: PaymentStatus;
  if (totalAmount == null) status = "UNTRACKED";
  else if (totalPaid <= 0) status = "UNPAID";
  else if (totalPaid >= totalAmount) status = "PAID";
  else status = "PARTIAL";

  return {
    totalPaid,
    totalAmount,
    remaining: totalAmount != null ? Math.max(totalAmount - totalPaid, 0) : null,
    status,
    labeledPayments,
  };
}
