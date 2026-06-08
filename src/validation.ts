import type { ValidationResult, FieldErrors } from './types';

/**
 * Validates check-in form fields.
 *
 * Rules:
 *  - mood: trimmed length must be ≥ 1 and ≤ 500 (whitespace-only is rejected)
 *  - score: must be an integer in the range [1, 10] inclusive
 *
 * Returns { valid: true } when both fields pass, or
 * { valid: false, errors: FieldErrors } with per-field messages otherwise.
 * Valid fields are never added to the errors object (Req 1.3).
 */
export function validateCheckIn(mood: string, score: unknown): ValidationResult {
  const errors: FieldErrors = {};

  // --- Mood validation ---
  const trimmedMood = mood.trim();
  if (trimmedMood.length < 1) {
    errors.mood = 'Mood description is required.';
  } else if (trimmedMood.length > 500) {
    errors.mood = 'Mood description must be 500 characters or fewer.';
  }

  // --- Score validation ---
  if (typeof score !== 'number' || !Number.isInteger(score)) {
    errors.score = 'Overstimulation score must be a whole number.';
  } else if (score < 1 || score > 10) {
    errors.score = 'Overstimulation score must be between 1 and 10.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return { valid: true };
}
