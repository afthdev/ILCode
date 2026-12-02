/** Normalises a typed command so spacing, quotes and a leading `$` do not matter. */
export function normalizeCommand(input: string): string {
  return input
    .trim()
    .replace(/^\$\s*/, "")
    .replace(/[“”]/g, '"')
    .replace(/"/g, "'")
    .replace(/\s+/g, " ")
    .replace(/;+$/, "")
    .trim();
}

/** True when the typed command matches one of the accepted forms. */
export function commandMatches(input: string, accept: string[]): boolean {
  const normalized = normalizeCommand(input);
  if (!normalized) return false;
  return accept.some((candidate) => normalizeCommand(candidate) === normalized);
}
