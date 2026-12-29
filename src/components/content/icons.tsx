import type { SVGProps } from "react";

// A custom-drawn icon set for the site's scientific/pharma visual language --
// consistent 1.5px stroke, 24x24 grid, currentColor so each usage controls
// its own tone. Not sourced from a generic icon library; each mark is
// composed specifically to read as chemistry/research/precision rather than
// generic business iconography.

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none" as const,
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function FlaskIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M9 2h6M10 2v6.2L4.8 18.4A2 2 0 0 0 6.6 21h10.8a2 2 0 0 0 1.8-2.6L14 8.2V2" />
      <path d="M7.5 15h9" />
    </svg>
  );
}

export function MoleculeIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="5" r="2.2" />
      <circle cx="5" cy="12" r="2.2" />
      <circle cx="19" cy="12" r="2.2" />
      <circle cx="12" cy="19" r="2.2" />
      <path d="M10.3 6.5 6.7 10.3M13.7 6.5l3.6 3.8M6.7 13.7l3.6 3.8M17.3 13.7l-3.6 3.8" />
    </svg>
  );
}

export function MicroscopeIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M9 20h7" />
      <path d="M11.5 20v-3.5" />
      <path d="M7 16.5h7a3 3 0 0 0 0-6h-1.5" />
      <path d="M9 10.5 12.8 4a1 1 0 0 1 1.7 1l-3 5.5" />
      <path d="M6 20a3 3 0 1 0 0-6" />
    </svg>
  );
}

export function ScaleUpIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 19h16" />
      <path d="M7 19v-4M12 19v-8M17 19v-11" />
      <path d="M14.5 3.5H20V9" />
      <path d="M20 3.5 13 10.5" />
    </svg>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 2.5 20 6v6c0 5-3.5 8.2-8 9.5-4.5-1.3-8-4.5-8-9.5V6l8-3.5Z" />
      <path d="M8.7 12.2 11 14.5l4.5-5" />
    </svg>
  );
}

export function TargetIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.8" />
      <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SparkIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 2.5c.6 3.6 2.4 5.4 6 6-3.6.6-5.4 2.4-6 6-.6-3.6-2.4-5.4-6-6 3.6-.6 5.4-2.4 6-6Z" />
      <path d="M19 16.5c.3 1.6 1 2.3 2.6 2.6-1.6.3-2.3 1-2.6 2.6-.3-1.6-1-2.3-2.6-2.6 1.6-.3 2.3-1 2.6-2.6Z" />
    </svg>
  );
}

export function TeamIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 20c.6-3.4 2.7-5.2 5.5-5.2s4.9 1.8 5.5 5.2" />
      <circle cx="17.5" cy="9" r="2.4" />
      <path d="M14.8 15c2.5.3 4.2 2 4.7 5" />
    </svg>
  );
}

export function ClipboardIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="5.5" y="4.5" width="13" height="17" rx="1.5" />
      <path d="M9 4.5V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1.5" />
      <path d="M8.5 12.5 11 15l4.5-5" />
    </svg>
  );
}

export function FacilityIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 21V9.5L12 4l8 5.5V21" />
      <path d="M9 21v-6.5h6V21" />
      <path d="M9 10h.01M12 10h.01M15 10h.01" />
    </svg>
  );
}

export function MapPinIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M12 21.5S5 15.6 5 10a7 7 0 0 1 14 0c0 5.6-7 11.5-7 11.5Z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  );
}

export function PhoneIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M5 4.5h3.2l1.3 4-2 1.4a11.5 11.5 0 0 0 5.6 5.6l1.4-2 4 1.3V18a1.5 1.5 0 0 1-1.6 1.5A15.5 15.5 0 0 1 3.5 6.1 1.5 1.5 0 0 1 5 4.5Z" />
    </svg>
  );
}

export function MailIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="1.5" />
      <path d="m4 6.5 8 6.5 8-6.5" />
    </svg>
  );
}

export function GearIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.8v2.6M12 18.6v2.6M21.2 12h-2.6M5.4 12H2.8M18.1 5.9l-1.8 1.8M7.7 16.3l-1.8 1.8M18.1 18.1l-1.8-1.8M7.7 7.7 5.9 5.9" />
    </svg>
  );
}

export function BeakerIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M8 2.5h8" />
      <path d="M9.5 2.5v6.8L4.9 17a2 2 0 0 0 1.7 3h10.8a2 2 0 0 0 1.7-3l-4.6-7.7V2.5" />
      <path d="M6.5 14.5h11" />
      <circle cx="10.5" cy="17.5" r=".6" fill="currentColor" stroke="none" />
      <circle cx="13.5" cy="18.5" r=".6" fill="currentColor" stroke="none" />
    </svg>
  );
}
