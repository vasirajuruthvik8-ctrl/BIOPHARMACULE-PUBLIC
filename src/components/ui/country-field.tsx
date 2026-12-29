import { Label, Select } from "@/components/ui/field";
import { COUNTRIES } from "@/lib/countries";

export function CountryField({
  defaultValue,
  idPrefix = "",
  onChange,
}: {
  defaultValue?: string | null;
  idPrefix?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <div>
      <Label htmlFor={`${idPrefix}country`}>Country</Label>
      <Select
        id={`${idPrefix}country`}
        name="country"
        defaultValue={defaultValue ?? ""}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
      >
        <option value="">Select a country</option>
        {COUNTRIES.map((c) => (
          <option key={c.name} value={c.name}>
            {c.name}
          </option>
        ))}
      </Select>
    </div>
  );
}
