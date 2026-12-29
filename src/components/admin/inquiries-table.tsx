"use client";

import { useState } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/ui/status-badge";
import { Select } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { INQUIRY_STATUSES } from "@/lib/inquiry-filters";

export type InquiryRow = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  country: string | null;
  receivedAt: string;
  status: (typeof INQUIRY_STATUSES)[number];
  itemCount: number;
  flagged: boolean;
};

export function InquiriesTable({
  inquiries,
  bulkUpdateAction,
}: {
  inquiries: InquiryRow[];
  bulkUpdateAction: (formData: FormData) => void | Promise<void>;
}) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelected((prev) => (prev.size === inquiries.length ? new Set() : new Set(inquiries.map((i) => i.id))));
  }

  return (
    <div className="mt-6">
      {selected.size > 0 && (
        <form
          action={bulkUpdateAction}
          className="mb-3 flex flex-wrap items-center gap-2 rounded-lg border border-primary/30 bg-primary-soft/40 px-3 py-2"
        >
          {Array.from(selected).map((id) => (
            <input key={id} type="hidden" name="ids" value={id} />
          ))}
          <span className="text-sm font-medium text-ink">{selected.size} selected</span>
          <Select name="status" required defaultValue="" className="w-auto">
            <option value="" disabled>
              Set status to…
            </option>
            {INQUIRY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace("_", " ")}
              </option>
            ))}
          </Select>
          <SubmitButton pendingText="Updating…" variant="secondary" className="w-fit">
            Update selected
          </SubmitButton>
        </form>
      )}

      <div className="overflow-x-auto rounded-lg border border-border bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-ink-faint">
              <th className="w-8 px-4 py-3">
                <input
                  type="checkbox"
                  checked={inquiries.length > 0 && selected.size === inquiries.length}
                  onChange={toggleAll}
                  aria-label="Select all"
                />
              </th>
              <th className="px-4 py-3 font-semibold">From</th>
              <th className="px-4 py-3 font-semibold">Received</th>
              <th className="px-4 py-3 font-semibold">Items</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {inquiries.map((inquiry) => (
              <tr key={inquiry.id} className="relative border-b border-border last:border-0 hover:bg-bg">
                <td className="relative z-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selected.has(inquiry.id)}
                    onChange={() => toggle(inquiry.id)}
                    aria-label={`Select ${inquiry.name}`}
                  />
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/admin/inquiries/${inquiry.id}`}
                    className="font-medium text-ink after:absolute after:inset-0 after:content-[''] hover:text-primary"
                  >
                    {inquiry.name}
                  </Link>
                  <p className="text-xs text-ink-faint">{inquiry.email}</p>
                  {inquiry.company && <p className="text-xs text-ink-faint">{inquiry.company}</p>}
                  {inquiry.country && <p className="text-xs text-ink-faint">{inquiry.country}</p>}
                  {inquiry.flagged && (
                    <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-warning">
                      &#9888; Multiple companies for this email
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-xs tabular-nums text-ink-soft">{inquiry.receivedAt}</td>
                <td className="px-4 py-3 tabular-nums text-ink-soft">
                  {inquiry.itemCount > 0 ? `${inquiry.itemCount} products` : "—"}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={inquiry.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
