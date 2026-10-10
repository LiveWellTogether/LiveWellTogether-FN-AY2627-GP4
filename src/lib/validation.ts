export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 64;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

/** Very small deny list. The API will check against a much larger list (risk R1). */
const COMMON_PASSWORDS = new Set([
  'password',
  'password1',
  'password123',
  'passw0rd',
  'p@ssw0rd',
  '12345678',
  '123456789',
  '1234567890',
  'qwertyui',
  'qwerty123',
  'iloveyou',
  'letmein1',
  'welcome1',
  'admin123',
  'abc12345',
  'livewell123',
]);

export const PASSWORD_RULE_IDS = ['length', 'upper', 'lower', 'number', 'symbol', 'notCommon'] as const;
export type PasswordRuleId = (typeof PASSWORD_RULE_IDS)[number];

export function checkPassword(value: string): Record<PasswordRuleId, boolean> {
  return {
    length: value.length >= PASSWORD_MIN_LENGTH && value.length <= PASSWORD_MAX_LENGTH,
    upper: /[A-Z]/.test(value),
    lower: /[a-z]/.test(value),
    number: /[0-9]/.test(value),
    symbol: /[^A-Za-z0-9\s]/.test(value),
    notCommon: value.length > 0 && !COMMON_PASSWORDS.has(value.toLowerCase()),
  };
}

export function isStrongPassword(value: string): boolean {
  return Object.values(checkPassword(value)).every(Boolean);
}

export const HEIGHT_RANGE_CM = { min: 100, max: 230 } as const;
export const WEIGHT_RANGE_KG = { min: 25, max: 300 } as const;

/** Parses an optional number field. Returns undefined when empty, NaN when invalid. */
export function parseOptionalNumber(value: string): number | undefined {
  const trimmed = value.trim();
  if (trimmed === '') return undefined;
  return Number(trimmed);
}

export function isInRange(value: number | undefined, range: { min: number; max: number }): boolean {
  return value === undefined || (Number.isFinite(value) && value >= range.min && value <= range.max);
}
