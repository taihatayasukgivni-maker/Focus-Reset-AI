import { describe, it, expect } from 'vitest';
import { parseDetoxPlan } from './planParser';
import type { Activity } from './types';

function makeActivity(overrides: Partial<Activity> = {}): Activity {
  return {
    type: 'breathwork',
    name: 'Box Breathing',
    description: 'Inhale 4 counts, hold 4, exhale 4.',
    durationMinutes: 5,
    ...overrides,
  };
}

function makePlan(count: number, overrides: Partial<Activity> = {}) {
  return { activities: Array.from({ length: count }, () => makeActivity(overrides)) };
}

describe('parseDetoxPlan', () => {
  // --- valid plans ---
  it('parses a valid plan with 2 activities', () => {
    const result = parseDetoxPlan(makePlan(2));
    expect(result).not.toBeNull();
    expect(result?.activities).toHaveLength(2);
  });

  it('parses a valid plan with 5 activities', () => {
    const result = parseDetoxPlan(makePlan(5));
    expect(result).not.toBeNull();
    expect(result?.activities).toHaveLength(5);
  });

  it('computes totalMinutes as sum of durationMinutes', () => {
    const activities = [
      makeActivity({ durationMinutes: 5 }),
      makeActivity({ durationMinutes: 10 }),
    ];
    const result = parseDetoxPlan({ activities });
    expect(result?.totalMinutes).toBe(15);
  });

  it('accepts all allowed activity types', () => {
    const types = [
      'breathwork',
      'mindful movement',
      'journaling',
      'cold water exposure',
      'brief walk',
      'silent rest',
      'stretching',
    ] as const;
    for (const type of types) {
      const result = parseDetoxPlan({ activities: [makeActivity({ type }), makeActivity({ type })] });
      expect(result).not.toBeNull();
    }
  });

  // --- invalid array lengths ---
  it('returns null for 1 activity (too few)', () => {
    expect(parseDetoxPlan(makePlan(1))).toBeNull();
  });

  it('returns null for 6 activities (too many)', () => {
    expect(parseDetoxPlan(makePlan(6))).toBeNull();
  });

  // --- invalid structure ---
  it('returns null for null input', () => {
    expect(parseDetoxPlan(null)).toBeNull();
  });

  it('returns null for a plain string', () => {
    expect(parseDetoxPlan('hello')).toBeNull();
  });

  it('returns null when activities is missing', () => {
    expect(parseDetoxPlan({})).toBeNull();
  });

  it('returns null when activities is not an array', () => {
    expect(parseDetoxPlan({ activities: 'bad' })).toBeNull();
  });

  // --- invalid activity fields ---
  it('returns null when an activity has an unknown type', () => {
    expect(parseDetoxPlan(makePlan(2, { type: 'yoga' as never }))).toBeNull();
  });

  it('returns null when name is empty', () => {
    expect(parseDetoxPlan(makePlan(2, { name: '' }))).toBeNull();
  });

  it('returns null when name exceeds 60 characters', () => {
    expect(parseDetoxPlan(makePlan(2, { name: 'a'.repeat(61) }))).toBeNull();
  });

  it('returns null when description is empty', () => {
    expect(parseDetoxPlan(makePlan(2, { description: '' }))).toBeNull();
  });

  it('returns null when description exceeds 200 characters', () => {
    expect(parseDetoxPlan(makePlan(2, { description: 'a'.repeat(201) }))).toBeNull();
  });

  it('returns null when durationMinutes is 0 (below range)', () => {
    expect(parseDetoxPlan(makePlan(2, { durationMinutes: 0 }))).toBeNull();
  });

  it('returns null when durationMinutes is 16 (above range)', () => {
    expect(parseDetoxPlan(makePlan(2, { durationMinutes: 16 }))).toBeNull();
  });

  it('returns null when durationMinutes is a float', () => {
    expect(parseDetoxPlan(makePlan(2, { durationMinutes: 2.5 }))).toBeNull();
  });
});
