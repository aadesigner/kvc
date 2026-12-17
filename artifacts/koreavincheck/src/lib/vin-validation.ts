import { inspectVinFormat } from "@workspace/vin-decode";

/**
 * Character-level check that works while the user is still typing (any length):
 * I, O and Q never appear in a VIN, and nothing but A–Z / 0–9 is allowed.
 */
export function getLiveVinIssueKey(vin: string): string | null {
  const v = vin.toUpperCase();
  if (/[IOQ]/.test(v)) return "vin_error_invalid_chars";
  if (/[^A-Z0-9]/.test(v)) return "vin_error_symbols";
  return null;
}

export function getVinValidationErrorKey(vin: string): string | null {
  const live = getLiveVinIssueKey(vin);
  if (live) return live;
  const issue = inspectVinFormat(vin);
  if (!issue) return null;
  return "vin_error_length";
}
