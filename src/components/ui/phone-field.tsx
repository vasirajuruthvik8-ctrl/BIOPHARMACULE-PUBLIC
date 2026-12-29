"use client";

import { useState } from "react";
import { Label, Input, Select } from "@/components/ui/field";
import { COUNTRIES } from "@/lib/countries";
import { splitPhone } from "@/lib/phone";

const MAX_LOCAL_DIGITS = 10;

export function PhoneField({
  label = "Phone",
  required = false,
  defaultValue,
  detectedCountry,
  idPrefix = "",
}: {
  label?: string;
  required?: boolean;
  defaultValue?: string | null;
  detectedCountry?: string | null;
  idPrefix?: string;
}) {
  const { dialCode, number } = splitPhone(defaultValue);
  // A known phone number's own dial code wins (e.g. a signed-in customer's
  // saved number). Otherwise fall back to the visitor's IP-detected country
  // instead of always defaulting to India, so the dropdown doesn't need
  // correcting by hand.
  const resolvedDialCode = defaultValue
    ? dialCode
    : (COUNTRIES.find((c) => c.name === detectedCountry)?.dialCode ?? dialCode);
  const [value, setValue] = useState(number);

  return (
    <div>
      <Label htmlFor={`${idPrefix}phoneNumber`}>
        {label} {!required && <span className="text-ink-soft/60">(optional)</span>}
      </Label>
      <div className="flex gap-1.5">
        <div className="w-36 shrink-0">
          <Select
            id={`${idPrefix}phoneCountry`}
            name="phoneCountry"
            defaultValue={resolvedDialCode}
            autoComplete="off"
          >
            {COUNTRIES.map((c) => (
              <option key={c.name} value={c.dialCode}>
                {c.name} ({c.dialCode})
              </option>
            ))}
          </Select>
        </div>
        <div className="flex-1">
          <Input
            id={`${idPrefix}phoneNumber`}
            name="phoneNumber"
            type="tel"
            inputMode="numeric"
            required={required}
            value={value}
            onChange={(e) => setValue(e.target.value.replace(/\D/g, "").slice(0, MAX_LOCAL_DIGITS))}
            placeholder="Digits only"
          />
        </div>
      </div>
    </div>
  );
}
