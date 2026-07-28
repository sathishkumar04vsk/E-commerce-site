export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateLogin(values) {
  const errors = {};
  if (!values.email.trim()) errors.email = 'Enter your email address.';
  else if (!emailPattern.test(values.email)) errors.email = 'Use a valid email, like name@example.com.';
  if (!values.password) errors.password = 'Enter your password.';
  return errors;
}

export function validateRegister(values) {
  const errors = {};
  const name = values.name.trim();
  if (!name) errors.name = 'Tell us your name.';
  else if (name.length < 2) errors.name = 'Name must be at least 2 characters.';
  else if (name.length > 60) errors.name = 'Name must be 60 characters or fewer.';
  if (!values.email.trim()) errors.email = 'Enter your email address.';
  else if (!emailPattern.test(values.email)) errors.email = 'Use a valid email, like name@example.com.';
  if (!values.password) errors.password = 'Create a password.';
  else if (values.password.length < 8) errors.password = 'Use at least 8 characters.';
  else if (values.password.length > 64) errors.password = 'Use no more than 64 characters.';
  else if (!/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) errors.password = 'Include at least one letter and one number.';
  if (!values.confirm) errors.confirm = 'Confirm your password.';
  else if (values.password !== values.confirm) errors.confirm = 'The passwords do not match.';
  if (!values.terms) errors.terms = 'Please accept the terms to create an account.';
  return errors;
}

export function validateAddress(values) {
  const errors = {};
  if (values.name.trim().length < 2) errors.name = 'Enter the recipient’s full name.';
  if (values.line1.trim().length < 5) errors.line1 = 'Enter a complete street address.';
  if (values.city.trim().length < 2) errors.city = 'Enter a valid city.';
  if (!/^\d{6}$/.test(values.postalCode)) errors.postalCode = 'Enter a valid 6-digit PIN code.';
  if (!/^[6-9]\d{9}$/.test(values.phone)) errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  return errors;
}
