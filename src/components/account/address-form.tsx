"use client";

import { useState } from "react";
import { Label, Input, Select } from "@/components/ui/field";
import { PhoneField } from "@/components/ui/phone-field";
import { CountryField } from "@/components/ui/country-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { INDIA_STATES } from "@/lib/india-states";

type AddressDefaults = {
  label: string;
  contactName: string;
  contactPhone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

export function AddressForm({
  action,
  defaults,
  submitLabel,
  returnTo,
}: {
  action: (formData: FormData) => void | Promise<void>;
  defaults?: AddressDefaults;
  submitLabel: string;
  returnTo?: string;
}) {
  const [country, setCountry] = useState(defaults?.country ?? "");
  const isIndia = country === "India";

  return (
    <form action={action} className="mt-6 flex flex-col gap-4">
      {returnTo && <input type="hidden" name="returnTo" value={returnTo} />}
      <div>
        <Label htmlFor="label">
          Label <span className="text-ink-soft/60">(e.g. &ldquo;Head Office&rdquo;, &ldquo;Warehouse&rdquo;)</span>
        </Label>
        <Input id="label" name="label" required maxLength={60} defaultValue={defaults?.label} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="contactName">Contact name</Label>
          <Input id="contactName" name="contactName" required maxLength={160} defaultValue={defaults?.contactName} />
        </div>
        <PhoneField label="Contact phone" required defaultValue={defaults?.contactPhone} />
      </div>

      <div>
        <Label htmlFor="line1">Address line 1</Label>
        <Input id="line1" name="line1" required maxLength={200} defaultValue={defaults?.line1} />
      </div>
      <div>
        <Label htmlFor="line2">
          Address line 2 <span className="text-ink-soft/60">(optional)</span>
        </Label>
        <Input id="line2" name="line2" maxLength={200} defaultValue={defaults?.line2 ?? ""} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="city">City</Label>
          <Input id="city" name="city" required maxLength={100} defaultValue={defaults?.city} />
        </div>
        <div>
          <Label htmlFor="state">State / Province</Label>
          {isIndia ? (
            <Select id="state" name="state" required defaultValue={defaults?.state}>
              <option value="">Select a state</option>
              {INDIA_STATES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          ) : (
            <Input id="state" name="state" required maxLength={100} defaultValue={defaults?.state} />
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="postalCode">Postal code</Label>
          <Input
            id="postalCode"
            name="postalCode"
            required
            maxLength={isIndia ? 6 : 10}
            inputMode={isIndia ? "numeric" : "text"}
            pattern={isIndia ? "\\d{6}" : undefined}
            placeholder={isIndia ? "6-digit PIN code" : undefined}
            defaultValue={defaults?.postalCode}
            onChange={
              isIndia ? (e) => (e.target.value = e.target.value.replace(/\D/g, "").slice(0, 6)) : undefined
            }
          />
        </div>
        <CountryField defaultValue={defaults?.country} onChange={setCountry} />
      </div>

      <label className="flex items-center gap-2 text-sm text-ink-soft">
        <input
          type="checkbox"
          name="isDefault"
          defaultChecked={defaults?.isDefault}
          className="h-4 w-4 accent-primary"
        />
        Use as my default address
      </label>

      <SubmitButton pendingText="Saving…" className="mt-2 w-fit">
        {submitLabel}
      </SubmitButton>
    </form>
  );
}
