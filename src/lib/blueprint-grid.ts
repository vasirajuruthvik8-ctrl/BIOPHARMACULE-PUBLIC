import type { CSSProperties } from "react";

// A faint drafting-table grid, reused across the static pages (Facilities,
// R&D) as a technical/architectural backdrop in place of real photography.
export const BLUEPRINT_GRID: CSSProperties = {
  backgroundImage:
    "linear-gradient(rgba(30,77,123,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(30,77,123,0.09) 1px, transparent 1px)",
  backgroundSize: "28px 28px",
};
