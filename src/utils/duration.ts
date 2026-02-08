/**
 * @example parseDuration('10m') -> 600_000
 * @example parseDuration('30d') -> 2_592_000_000
 */
export function parseDuration(duration: string): number {
  const match = duration.match(/^(\d+)([smhdwy])$/);

  if (!match) {
    throw new Error(
      `Invalid duration format: "${duration}". Expected format: <number><unit> (e.g., 10m, 30d)`
    );
  }

  const value = parseInt(match[1], 10);
  const unit = match[2];

  const MS_MULTIPLIERS: Record<string, number> = {
    s: 1_000,
    m: 60 * 1_000,
    h: 60 * 60 * 1_000,
    d: 24 * 60 * 60 * 1_000,
    w: 7 * 24 * 60 * 60 * 1_000,
    y: 365 * 24 * 60 * 60 * 1_000,
  };

  return value * MS_MULTIPLIERS[unit];
}

/**
 * Returns a Date representing now + duration.
 */
export function expiresAtFromNow(duration: string): Date {
  return new Date(Date.now() + parseDuration(duration));
}
