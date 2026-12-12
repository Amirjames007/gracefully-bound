import {
  FIELD_LIMITS,
  HEIGHT_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  type ProfileFormInput,
} from '../types/models';

export const WHATSAPP_REGEX = /^\+923[0-9]{9}$/;

/**
 * Normalizes common mobile WhatsApp formats (e.g. 03001234567, 0300-1234567,
 * +92 300 1234567, 923001234567) into E.164 format (+923XXXXXXXXX).
 * Returns null if the number does not match the supported mobile pattern.
 */
export function normalizeWhatsAppNumber(raw: string): string | null {
  const cleaned = raw.replace(/[\s\-().]/g, '');
  let normalized = cleaned;

  if (normalized.startsWith('0092')) {
    normalized = '+92' + normalized.slice(4);
  } else if (normalized.startsWith('92') && !normalized.startsWith('+')) {
    normalized = '+' + normalized;
  } else if (normalized.startsWith('03')) {
    normalized = '+92' + normalized.slice(1);
  }

  if (!WHATSAPP_REGEX.test(normalized)) {
    return null;
  }
  return normalized;
}

export function validateProfileInput(input: ProfileFormInput): {
  valid: boolean;
  errors: Partial<Record<keyof ProfileFormInput, string>>;
  normalizedWhatsApp: string | null;
} {
  const errors: Partial<Record<keyof ProfileFormInput, string>> = {};

  const fullName = input.fullName.trim();
  if (fullName.length < FIELD_LIMITS.fullNameMin || fullName.length > FIELD_LIMITS.fullNameMax) {
    errors.fullName = `Full name must be between ${FIELD_LIMITS.fullNameMin} and ${FIELD_LIMITS.fullNameMax} characters.`;
  }

  if (input.gender !== 'Male' && input.gender !== 'Female') {
    errors.gender = 'Please select Male or Female.';
  }

  if (
    !Number.isInteger(input.age) ||
    input.age < FIELD_LIMITS.ageMin ||
    input.age > FIELD_LIMITS.ageMax
  ) {
    errors.age = `Age must be between ${FIELD_LIMITS.ageMin} and ${FIELD_LIMITS.ageMax}.`;
  }

  if (!HEIGHT_OPTIONS.includes(input.height as (typeof HEIGHT_OPTIONS)[number])) {
    errors.height = 'Please select a valid height.';
  }

  const education = input.education.trim();
  if (education.length < FIELD_LIMITS.educationMin || education.length > FIELD_LIMITS.educationMax) {
    errors.education = `Education must be between ${FIELD_LIMITS.educationMin} and ${FIELD_LIMITS.educationMax} characters.`;
  }

  const city = input.city.trim();
  if (city.length < FIELD_LIMITS.cityMin || city.length > FIELD_LIMITS.cityMax) {
    errors.city = `City must be between ${FIELD_LIMITS.cityMin} and ${FIELD_LIMITS.cityMax} characters.`;
  }

  const occupation = input.occupation.trim();
  if (occupation.length < FIELD_LIMITS.occupationMin || occupation.length > FIELD_LIMITS.occupationMax) {
    errors.occupation = `Occupation must be between ${FIELD_LIMITS.occupationMin} and ${FIELD_LIMITS.occupationMax} characters.`;
  }

  if (!MARITAL_STATUS_OPTIONS.includes(input.maritalStatus)) {
    errors.maritalStatus = 'Please select a valid marital status.';
  }

  const caste = input.caste.trim();
  if (caste.length < FIELD_LIMITS.casteMin || caste.length > FIELD_LIMITS.casteMax) {
    errors.caste = `Denomination / Caste must be between ${FIELD_LIMITS.casteMin} and ${FIELD_LIMITS.casteMax} characters.`;
  }

  const normalizedWhatsApp = normalizeWhatsAppNumber(input.whatsappNumber);
  if (!normalizedWhatsApp) {
    errors.whatsappNumber = 'Enter a valid WhatsApp mobile number (e.g. 03001234567 or +923001234567).';
  }

  const aboutMe = input.aboutMe.trim();
  if (aboutMe.length < FIELD_LIMITS.aboutMeMin || aboutMe.length > FIELD_LIMITS.aboutMeMax) {
    errors.aboutMe = `About Me must be between ${FIELD_LIMITS.aboutMeMin} and ${FIELD_LIMITS.aboutMeMax} characters.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalizedWhatsApp,
  };
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const digits = whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatRequestReference(requestId: string): string {
  return `GB-${requestId.slice(0, 6).toUpperCase()}${requestId.slice(-4).toUpperCase()}`;
}

export function getDisplayFirstName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  return parts[0] || fullName;
}

export function getInitialColorClasses(name: string): string {
  const palettes = [
    'bg-[#0F766E] text-white',
    'bg-[#115E59] text-[#FDFBF7]',
    'bg-[#8A6D1B] text-white',
    'bg-[#1E3A5F] text-white',
    'bg-[#6D3B47] text-white',
    'bg-[#3F6212] text-white',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return palettes[Math.abs(hash) % palettes.length];
}
