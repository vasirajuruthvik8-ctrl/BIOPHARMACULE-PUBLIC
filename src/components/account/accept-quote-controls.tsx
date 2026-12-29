"use client";

import { useState } from "react";
import Link from "next/link";

type AddressOption = {
  id: string;
  label: string;
  line1: string;
  city: string;
  state: string;
  country: string;
};

export type LatestQuote = {
  reference: string | null;
  amount: number | null;
  terms: string | null;
};

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

export function AcceptQuoteControls({
  inquiryId,
  addresses,
  latestQuote,
  acceptAction,
  declineAction,
}: {
  inquiryId: string;
  addresses: AddressOption[];
  latestQuote: LatestQuote | null;
  acceptAction: (formData: FormData) => void | Promise<void>;
  declineAction: () => void | Promise<void>;
}) {
  const [picking, setPicking] = useState(false);
  const [selected, setSelected] = useState(addresses[0]?.id ?? "");
  const [agreedName, setAgreedName] = useState("");
  const [agreed, setAgreed] = useState(false);
  const addAddressHref = `/account/addresses/new?returnTo=${encodeURIComponent(`/account/inquiries#inquiry-${inquiryId}`)}`;

  if (picking) {
    return (
      <form action={acceptAction} className="flex flex-col gap-3 rounded-md border border-primary/25 bg-primary-soft/20 p-3">
        {(latestQuote?.amount != null || latestQuote?.terms) && (
          <div className="rounded-md border border-primary/20 bg-surface p-2.5 text-xs">
            <p className="font-medium text-ink">
              {latestQuote.reference ? `Quote ${latestQuote.reference}` : "This quotation"}
            </p>
            {latestQuote.amount != null && (
              <p className="mt-1 font-mono text-sm font-semibold text-primary">{formatINR(latestQuote.amount)}</p>
            )}
            {latestQuote.terms && <p className="mt-1 whitespace-pre-wrap text-ink-soft">{latestQuote.terms}</p>}
          </div>
        )}

        <div>
          <p className="text-xs font-medium text-ink">Ship to:</p>
          <div className="mt-1.5 flex flex-col gap-1.5">
            {addresses.map((addr) => (
              <label key={addr.id} className="flex items-start gap-2 text-xs text-ink-soft">
                <input
                  type="radio"
                  name="addressId"
                  value={addr.id}
                  checked={selected === addr.id}
                  onChange={() => setSelected(addr.id)}
                  className="mt-0.5 accent-primary"
                />
                <span>
                  <span className="font-medium text-ink">{addr.label}</span> — {addr.line1}, {addr.city}, {addr.state},{" "}
                  {addr.country}
                </span>
              </label>
            ))}
          </div>
          <Link href={addAddressHref} className="mt-1.5 inline-block text-xs font-medium text-primary hover:underline">
            + Add a new address
          </Link>
        </div>

        <div className="border-t border-primary/20 pt-2.5">
          <label htmlFor="agreedName" className="text-xs font-medium text-ink">
            Your full name
          </label>
          <input
            id="agreedName"
            name="agreedName"
            type="text"
            required
            value={agreedName}
            onChange={(e) => setAgreedName(e.target.value)}
            placeholder="Type your full legal name"
            className="mt-1 w-full rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs text-ink"
          />
          <label className="mt-2 flex items-start gap-2 text-xs text-ink-soft">
            <input
              type="checkbox"
              name="agree"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 accent-primary"
            />
            <span>
              I have read and agree to this quotation and BioPharmacule&rsquo;s{" "}
              <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                Terms &amp; Conditions
              </a>
              .
            </span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={!agreedName.trim() || !agreed || !selected}
            className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            Confirm accept
          </button>
          <button
            type="button"
            onClick={() => setPicking(false)}
            className="text-xs text-ink-soft hover:text-ink"
          >
            Cancel
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <p className="text-xs text-ink-soft">Ready to move forward with what&rsquo;s been discussed?</p>
      {addresses.length > 0 ? (
        <button
          type="button"
          onClick={() => setPicking(true)}
          className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-hover"
        >
          Accept
        </button>
      ) : (
        <Link
          href={addAddressHref}
          className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-hover"
        >
          Add an address to accept
        </Link>
      )}
      <form action={declineAction}>
        <button
          type="submit"
          className="rounded-md border border-primary px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary-soft"
        >
          Decline
        </button>
      </form>
    </div>
  );
}
