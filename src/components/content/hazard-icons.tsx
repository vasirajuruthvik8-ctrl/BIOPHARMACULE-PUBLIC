import type { SVGProps } from "react";
import type { HazardCode } from "@/lib/hazards";

type IconProps = SVGProps<SVGSVGElement>;

// GHS-style hazard diamonds, redrawn as simplified single-color line marks
// (not the literal pictograms) to match the site's hand-drawn icon
// language -- always paired with a text label, never icon-only, since a
// stylized safety symbol shouldn't be the sole carrier of meaning.
const frame = {
  width: 28,
  height: 28,
  viewBox: "0 0 28 28",
  fill: "none" as const,
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function Diamond({ children }: { children: React.ReactNode }) {
  return (
    <>
      <rect x="8" y="8" width="12" height="12" rx="1" transform="rotate(45 14 14)" />
      {children}
    </>
  );
}

export function HazardIcon({ code, ...props }: { code: HazardCode } & IconProps) {
  switch (code) {
    case "FLAMMABLE":
      return (
        <svg {...frame} {...props}>
          <Diamond>
            <path
              d="M14 9c1.5 2 2.6 3.3 2.6 5.2A2.6 2.6 0 0 1 14 16.8a2.6 2.6 0 0 1-2.6-2.6c0-.9.4-1.6.9-2.3-.1.9.3 1.5.9 1.7.1-1.6.6-2.7 1.8-3.6Z"
              fill="currentColor"
              stroke="none"
            />
          </Diamond>
        </svg>
      );
    case "CORROSIVE":
      return (
        <svg {...frame} {...props}>
          <Diamond>
            <path d="M11 10.5 12 14M17 10.5 16 14" />
            <path d="M9.5 17.5h9M11 17.5c0 1.4.5 2 1.5 2M17 17.5c0 1.4-.5 2-1.5 2" />
          </Diamond>
        </svg>
      );
    case "TOXIC":
      return (
        <svg {...frame} {...props}>
          <Diamond>
            <circle cx="14" cy="12.5" r="2.6" />
            <path d="M11.8 14.8 10.2 17M16.2 14.8 17.8 17M12.6 15.6v2M15.4 15.6v2" />
          </Diamond>
        </svg>
      );
    case "IRRITANT":
      return (
        <svg {...frame} {...props}>
          <Diamond>
            <path d="M14 9.5v5" />
            <circle cx="14" cy="17" r="0.6" fill="currentColor" stroke="none" />
          </Diamond>
        </svg>
      );
    case "HEALTH_HAZARD":
      return (
        <svg {...frame} {...props}>
          <Diamond>
            <path d="M14 9v1.6M14 17.4V19M10 13h1.6M16.4 13H18M11.2 10.2l1.1 1.1M15.7 11.3l1.1-1.1M11.2 15.8l1.1-1.1M15.7 14.7l1.1 1.1" />
            <circle cx="14" cy="13" r="1.1" fill="currentColor" stroke="none" />
          </Diamond>
        </svg>
      );
    case "OXIDIZING":
      return (
        <svg {...frame} {...props}>
          <Diamond>
            <circle cx="14" cy="17" r="2.2" />
            <path
              d="M14 9c1.2 1.6 2 2.7 2 4.2a2 2 0 0 1-4 0c0-.7.3-1.3.7-1.8-.1.7.2 1.2.7 1.4.1-1.3.4-2.2 1.6-3.8Z"
              fill="currentColor"
              stroke="none"
            />
          </Diamond>
        </svg>
      );
    case "ENVIRONMENTAL":
      return (
        <svg {...frame} {...props}>
          <Diamond>
            <path d="M9.5 16.5c3-1.4 6-1.4 9 0" />
            <path d="M11.5 13.8c.8-1 1.6-1 2.4 0M14.5 13.8c.8-1 1.6-1 2.4 0" />
            <path d="M12.5 18.5c0-2.6 1-4 1.5-4.7.5.7 1.5 2.1 1.5 4.7" />
          </Diamond>
        </svg>
      );
    case "COMPRESSED_GAS":
      return (
        <svg {...frame} {...props}>
          <Diamond>
            <rect x="12" y="10.5" width="4" height="8" rx="1" />
            <path d="M13 10.5V9h2v1.5" />
          </Diamond>
        </svg>
      );
    case "EXPLOSIVE":
      return (
        <svg {...frame} {...props}>
          <Diamond>
            <path d="M14 9.5v2M14 16.5v2M9.5 14h2M16.5 14h2M11 11l1.4 1.4M15.6 15.6 17 17M17 11l-1.4 1.4M12.4 15.6 11 17" />
            <circle cx="14" cy="14" r="1.6" />
          </Diamond>
        </svg>
      );
    default:
      return null;
  }
}
