export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export function parseNum(value: string | number): number {
  if (typeof value === 'number') return value;
  const trimmed = value.trim();
  if (trimmed === '') return NaN;
  return Number(trimmed);
}

export function validatePositive(
  value: string | number,
  label: string,
  allowZero = false
): string | null {
  const num = parseNum(value);
  if (Number.isNaN(num)) {
    return `Please enter a valid number for ${label}.`;
  }
  if (!Number.isFinite(num)) {
    return `${label} is too large.`;
  }
  if (allowZero) {
    if (num < 0) return `${label} cannot be negative.`;
  } else {
    if (num <= 0) return `${label} must be greater than 0.`;
  }
  return null;
}

export function validateOptionalNonNegative(
  value: string | number,
  label: string
): string | null {
  if (typeof value === 'string' && value.trim() === '') return null;
  return validatePositive(value, label, true);
}

export function validateMax(
  value: string | number,
  label: string,
  max: number
): string | null {
  const num = parseNum(value);
  if (Number.isNaN(num)) return null;
  if (num > max) {
    return `${label} cannot exceed ${max}.`;
  }
  return null;
}
