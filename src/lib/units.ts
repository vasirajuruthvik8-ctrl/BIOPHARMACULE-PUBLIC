export const UNIT_OF_MEASURE = ["KG", "G", "MG", "L", "ML", "MT"] as const;
export type UnitOfMeasure = (typeof UNIT_OF_MEASURE)[number];

export const UNIT_LABEL: Record<UnitOfMeasure, string> = {
  KG: "kg",
  G: "g",
  MG: "mg",
  L: "L",
  ML: "mL",
  MT: "MT",
};

export const UNIT_OPTIONS: { value: UnitOfMeasure; label: string }[] = [
  { value: "KG", label: "Kilograms (kg)" },
  { value: "G", label: "Grams (g)" },
  { value: "MG", label: "Milligrams (mg)" },
  { value: "L", label: "Liters (L)" },
  { value: "ML", label: "Milliliters (mL)" },
  { value: "MT", label: "Metric tons (MT)" },
];
