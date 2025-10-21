export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function isValidCardNumber(value: string): boolean {
  const digits = onlyDigits(value);
  return digits.length >= 13 && digits.length <= 19;
}

export function isValidExpiry(value: string): boolean {
  const cleaned = value.trim();
  const match = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(cleaned);
  if (!match) return false;
  return true;
}

export function isValidCVV(value: string): boolean {
  const digits = onlyDigits(value);
  return digits.length >= 3 && digits.length <= 4;
}
