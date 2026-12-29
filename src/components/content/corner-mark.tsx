// A small drafting-corner registration mark, used on the precision/blueprint
// panels (Facilities, Project Management) as a technical-drawing accent.
export function CornerMark({ className = "" }: { className?: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className}>
      <path d="M1 8V1H8" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
