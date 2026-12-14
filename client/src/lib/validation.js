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

  const passedCount = Object.values(checks).filter(Boolean).length;
  const strength =
    passedCount <= 2 ? 'Weak' : passedCount <= 4 ? 'Fair' : 'Strong';

  const missing = [];
  if (!checks.minLength) missing.push('at least 8 characters');
  if (!checks.uppercase) missing.push('an uppercase letter');
  if (!checks.lowercase) missing.push('a lowercase letter');
  if (!checks.number) missing.push('a number');
  if (!checks.special) missing.push('a special character');

  return {
    valid: missing.length === 0,
    checks,
    passedCount,
    strength,
    message: missing.length ? `Include ${missing.join(', ')}.` : '',
  };
}
