/**
 * Input sanitization utilities for XSS protection.
 * Strips HTML tags, dangerous characters, and normalizes whitespace.
 */

const HTML_TAG_RE = /<[^>]*>/g;
const SCRIPT_RE = /javascript\s*:/gi;
const EVENT_HANDLER_RE = /\bon\w+\s*=/gi;
const DATA_URI_RE = /data\s*:[^,]*;base64/gi;

/** Strip HTML tags and dangerous patterns from a string. */
export function sanitizeText(input: string): string {
  return input
    .replace(HTML_TAG_RE, "")
    .replace(SCRIPT_RE, "")
    .replace(EVENT_HANDLER_RE, "")
    .replace(DATA_URI_RE, "")
    .trim();
}

/** Sanitize and validate an email address. */
export function sanitizeEmail(input: string): string {
  const cleaned = sanitizeText(input).toLowerCase();
  // Only allow valid email characters
  return cleaned.replace(/[^a-z0-9.@+_-]/g, "");
}

/** Sanitize a phone number — keep digits, +, spaces, dashes. */
export function sanitizePhone(input: string): string {
  return input.replace(/[^\d+\s()-]/g, "").trim();
}

/** Validate email format. */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 255;
}

/** Validate phone format (optional, Kenyan). */
export function isValidPhone(phone: string): boolean {
  if (!phone) return true; // optional
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 9 && digits.length <= 15;
}

/** Enforce max length. */
export function truncate(input: string, max: number): string {
  return input.slice(0, max);
}
