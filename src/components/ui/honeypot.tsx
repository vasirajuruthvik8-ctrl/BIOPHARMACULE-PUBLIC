/**
 * Invisible-to-humans field that basic form-spam bots fill in because they
 * auto-fill every input. A real visitor never sees or reaches it (off-screen,
 * excluded from tab order and screen readers), so any submission with this
 * field non-empty is treated as spam server-side -- see isHoneypotFilled in
 * @/lib/honeypot.
 */
export function Honeypot() {
  return (
    <input
      type="text"
      name="url"
      tabIndex={-1}
      autoComplete="off"
      aria-hidden="true"
      className="absolute left-[-9999px] top-auto h-px w-px overflow-hidden"
    />
  );
}
