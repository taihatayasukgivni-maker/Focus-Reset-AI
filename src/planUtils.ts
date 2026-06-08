import type { Activity } from './types';

/**
 * Returns the sum of `durationMinutes` across all activities.
 * Returns 0 for an empty array.
 */
export function computeTotalMinutes(activities: Activity[]): number {
  return activities.reduce((sum, activity) => sum + activity.durationMinutes, 0);
}
