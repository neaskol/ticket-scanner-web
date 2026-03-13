/**
 * Validate email format.
 */
export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Get password strength score (0-4).
 * 0: Very weak, 1: Weak, 2: Fair, 3: Good, 4: Strong
 */
export function getPasswordStrength(password: string): number {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return Math.min(score, 4);
}

/**
 * Validate amount is a positive number.
 */
export function validateAmount(value: string): boolean {
  const num = parseFloat(value);
  return !isNaN(num) && num >= 0;
}
