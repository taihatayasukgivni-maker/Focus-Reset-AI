import { describe, it, expect } from 'vitest';
import { validateCheckIn } from './validation';

describe('validateCheckIn', () => {
  // --- valid inputs ---
  it('returns valid:true for a normal mood and score', () => {
    const result = validateCheckIn('Feeling calm', 5);
    expect(result.valid).toBe(true);
  });

  it('accepts score at lower boundary (1)', () => {
    expect(validateCheckIn('ok', 1).valid).toBe(true);
  });

  it('accepts score at upper boundary (10)', () => {
    expect(validateCheckIn('ok', 10).valid).toBe(true);
  });

  it('accepts mood exactly 500 characters', () => {
    const mood = 'a'.repeat(500);
    expect(validateCheckIn(mood, 5).valid).toBe(true);
  });

  // --- invalid mood ---
  it('rejects empty mood string', () => {
    const result = validateCheckIn('', 5);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.errors.mood).toBeDefined();
  });

  it('rejects whitespace-only mood', () => {
    const result = validateCheckIn('   ', 5);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.errors.mood).toBeDefined();
  });

  it('rejects mood longer than 500 characters', () => {
    const result = validateCheckIn('a'.repeat(501), 5);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.errors.mood).toBeDefined();
  });

  // --- invalid score ---
  it('rejects score of 0 (below range)', () => {
    const result = validateCheckIn('ok', 0);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.errors.score).toBeDefined();
  });

  it('rejects score of 11 (above range)', () => {
    const result = validateCheckIn('ok', 11);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.errors.score).toBeDefined();
  });

  it('rejects non-integer score', () => {
    const result = validateCheckIn('ok', 5.5);
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.errors.score).toBeDefined();
  });

  it('rejects string score', () => {
    const result = validateCheckIn('ok', '5');
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.errors.score).toBeDefined();
  });

  // --- valid fields must not appear in errors ---
  it('does not include mood in errors when mood is valid', () => {
    const result = validateCheckIn('ok', 0); // score invalid
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.errors.mood).toBeUndefined();
  });

  it('does not include score in errors when score is valid', () => {
    const result = validateCheckIn('', 5); // mood invalid
    expect(result.valid).toBe(false);
    if (!result.valid) expect(result.errors.score).toBeUndefined();
  });
});
