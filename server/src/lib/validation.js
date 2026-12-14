export function isValidEmail(email = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email).trim());
}

export function validatePasswordStrength(password = '') {
  const pw = String(password);
  const checks = {
    minLength: pw.length >= 8,
    uppercase: /[A-Z]/.test(pw),
    lowercase: /[a-z]/.test(pw),
    number: /[0-9]/.test(pw),
    special: /[^A-Za-z0-9\s]/.test(pw),
  };

  const failures = [];
  if (!checks.minLength) failures.push('at least 8 characters');
  if (!checks.uppercase) failures.push('an uppercase letter');
  if (!checks.lowercase) failures.push('a lowercase letter');
  if (!checks.number) failures.push('a number');
  if (!checks.special) failures.push('a special character');

  return {
    valid: failures.length === 0,
    checks,
    message: failures.length ? `Password must include ${failures.join(', ')}.` : '',
  };
}
