import { describe, it, expect } from 'vitest';
import { computeTotalMinutes } from './planUtils';
import type { Activity } from './types';

function makeActivity(durationMinutes: number): Activity {
  return {
    type: 'breathwork',
    name: 'Test',
    description: 'A test activity.',
    durationMinutes,
  };
}

describe('computeTotalMinutes', () => {
  it('returns 0 for an empty array', () => {
    expect(computeTotalMinutes([])).toBe(0);
  });

  it('returns the duration of a single activity', () => {
    expect(computeTotalMinutes([makeActivity(7)])).toBe(7);
  });

  it('sums durations of multiple activities', () => {
    const activities = [makeActivity(5), makeActivity(10), makeActivity(3)];
    expect(computeTotalMinutes(activities)).toBe(18);
  });

  it('handles all activities having duration 1', () => {
    const activities = Array.from({ length: 5 }, () => makeActivity(1));
    expect(computeTotalMinutes(activities)).toBe(5);
  });

  it('handles max durations (5 activities × 15 min)', () => {
    const activities = Array.from({ length: 5 }, () => makeActivity(15));
    expect(computeTotalMinutes(activities)).toBe(75);
  });
});
