/** True when Enter belongs to the focused control, so a page-level Enter shortcut should stand down. */
export function isEnterOwnedByTarget(event: Event): boolean {
  const target = event.target instanceof Element ? event.target : null;
  return (
    event.defaultPrevented ||
    !!target?.closest('a, button, input, textarea, select, [role="button"], [contenteditable]')
  );
}
