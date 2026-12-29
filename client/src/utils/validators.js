export const isValidPhone = (phone = '') => {
  const digits = String(phone).replace(/\D/g, '');
  const normalized = digits.length === 12 && digits.startsWith('91') ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(normalized);
};

export const normalizePhone = (phone = '') => {
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
};

export const isValidPinCode = (pin = '') => /^[1-9]\d{5}$/.test(String(pin).trim());

export const isValidEmail = (email = '') => /^\S+@\S+\.\S+$/.test(String(email).trim());

export const validateCheckoutForm = (form) => {
  const errors = {};
  if (!form.name || form.name.trim().length < 2) {
    errors.name = 'Please enter your full name.';
  }
  if (!isValidPhone(form.phone)) {
    errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  }
  if (form.alternatePhone && !isValidPhone(form.alternatePhone)) {
    errors.alternatePhone = 'Enter a valid 10-digit alternate number.';
  }
  if (!form.houseNumber || !form.houseNumber.trim()) {
    errors.houseNumber = 'House / Flat number is required.';
  }
  if (!form.street || !form.street.trim()) {
    errors.street = 'Street / Area is required.';
  }
  if (!form.city || !form.city.trim()) {
    errors.city = 'City is required.';
  }
  if (!form.state || !form.state.trim()) {
    errors.state = 'State is required.';
  }
  if (!isValidPinCode(form.pinCode)) {
    errors.pinCode = 'Enter a valid 6-digit PIN code.';
  }
  return errors;
};
