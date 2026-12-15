/**
 * Splits a producers cell on commas and the word `and`.
 * Blank pieces left by a trailing comma or a dangling `and` are dropped.
 * @returns Individual producer names that received that film's nomination or win.
 * @example
 * const names = splitProducers('Jane Doe, and John Smith');
 */
export function splitProducers(cell: string): string[] {
  return cell
    .split(/\s*(?:,|\band\b)\s*/u)
    .map((name) => name.trim())
    .filter((name) => name.length > 0);
}
