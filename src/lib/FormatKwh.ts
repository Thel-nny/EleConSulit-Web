/** Shortens a backend decimal like "1203.100" to "1203.1", keeping at least one decimal. */
export function FormatKwh(value: string): string {
  if (!value.includes(".")) return `${value}.0`;
  const trimmed = value.replace(/0+$/, "");
  return trimmed.endsWith(".") ? `${trimmed}0` : trimmed;
}
