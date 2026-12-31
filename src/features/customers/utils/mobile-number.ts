
const INDIAN_MOBILE_PATTERN = /^(?:\+91)?[6-9]\d{9}$/;

export function isValidIndianMobileNumber(
  mobileNumber: string
): boolean {
  return INDIAN_MOBILE_PATTERN.test(mobileNumber.trim());
}

export function normalizeIndianMobileNumber(
  mobileNumber: string
): string {
  const value = mobileNumber.trim();

  if (!INDIAN_MOBILE_PATTERN.test(value)) {
    throw new Error(
      "Enter a valid 10-digit Indian mobile number, with or without +91."
    );
  }

  return value.startsWith("+91")
    ? value.substring(3)
    : value;
}
