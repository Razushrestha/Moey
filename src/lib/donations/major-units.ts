/** Converts a PayPal decimal string ("30.00") into integer minor units. */
export function majorToMinor(value: string): number | null {
  const match = /^(\d+)\.(\d{2})$/.exec(value);
  if (!match) return null;
  const minor = Number(match[1]) * 100 + Number(match[2]);
  if (!Number.isSafeInteger(minor)) return null;
  return minor;
}

/** Minor units to the two-decimal string PayPal's APIs require. */
export function minorToMajor(amountMinor: number): string {
  const whole = Math.trunc(amountMinor / 100);
  const cents = String(Math.abs(amountMinor % 100)).padStart(2, "0");
  return `${whole}.${cents}`;
}
