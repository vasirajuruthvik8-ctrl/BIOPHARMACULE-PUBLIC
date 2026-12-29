export const HAZARD_CODES = [
  "EXPLOSIVE",
  "FLAMMABLE",
  "OXIDIZING",
  "COMPRESSED_GAS",
  "CORROSIVE",
  "TOXIC",
  "IRRITANT",
  "HEALTH_HAZARD",
  "ENVIRONMENTAL",
] as const;

export type HazardCode = (typeof HAZARD_CODES)[number];

export const HAZARD_LABEL: Record<HazardCode, string> = {
  EXPLOSIVE: "Explosive",
  FLAMMABLE: "Flammable",
  OXIDIZING: "Oxidizing",
  COMPRESSED_GAS: "Compressed gas",
  CORROSIVE: "Corrosive",
  TOXIC: "Toxic",
  IRRITANT: "Irritant / harmful",
  HEALTH_HAZARD: "Health hazard",
  ENVIRONMENTAL: "Environmental hazard",
};

function isHazardCode(value: string): value is HazardCode {
  return (HAZARD_CODES as readonly string[]).includes(value);
}

export function parseHazardCodes(value: string | null | undefined): HazardCode[] {
  if (!value) return [];
  return value
    .split(",")
    .map((v) => v.trim())
    .filter(isHazardCode);
}
