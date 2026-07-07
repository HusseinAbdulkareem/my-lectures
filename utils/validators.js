const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(value = '') {
  return EMAIL_REGEX.test(value.trim());
}

export function isValidPhone(value = '') {
  const digitsOnly = value.replace(/[^\d]/g, '');
  return digitsOnly.length >= 7 && digitsOnly.length <= 15;
}

export function isValidIdentifier(value = '') {
  return isValidEmail(value) || isValidPhone(value);
}

export function isValidPassword(value = '') {
  return value.length >= 6;
}
