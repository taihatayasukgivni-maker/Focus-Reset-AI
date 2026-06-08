import type { Activity, ActivityType, DetoxPlan } from './types';

const ALLOWED_TYPES: ReadonlySet<string> = new Set<ActivityType>([
  'breathwork',
  'mindful movement',
  'journaling',
  'cold water exposure',
  'brief walk',
  'silent rest',
  'stretching',
]);

function isActivityType(value: unknown): value is ActivityType {
  return typeof value === 'string' && ALLOWED_TYPES.has(value);
}

function parseActivity(raw: unknown): Activity | null {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }

  const obj = raw as Record<string, unknown>;

  // Validate type
  if (!isActivityType(obj['type'])) {
    return null;
  }

  // Validate name: non-empty string, ≤ 60 characters
  const name = obj['name'];
  if (typeof name !== 'string' || name.length === 0 || name.length > 60) {
    return null;
  }

  // Validate description: non-empty string, ≤ 200 characters
  const description = obj['description'];
  if (
    typeof description !== 'string' ||
    description.length === 0 ||
    description.length > 200
  ) {
    return null;
  }

  // Validate durationMinutes: integer in [1, 15]
  const durationMinutes = obj['durationMinutes'];
  if (
    typeof durationMinutes !== 'number' ||
    !Number.isInteger(durationMinutes) ||
    durationMinutes < 1 ||
    durationMinutes > 15
  ) {
    return null;
  }

  return {
    type: obj['type'] as ActivityType,
    name,
    description,
    durationMinutes,
  };
}

/**
 * Parses and validates an unknown value as a DetoxPlan.
 *
 * Returns a DetoxPlan if and only if:
 *  - `activities` is an array of length 2–5
 *  - Every element has a valid `type` (from allowed set), non-empty `name` (≤ 60 chars),
 *    non-empty `description` (≤ 200 chars), and integer `durationMinutes` in [1, 15]
 *
 * Returns null for any deviation from these constraints.
 *
 * Validates: Requirements 2.1, 2.2, 2.3, 2.6
 */
export function parseDetoxPlan(raw: unknown): DetoxPlan | null {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }

  const obj = raw as Record<string, unknown>;
  const rawActivities = obj['activities'];

  if (!Array.isArray(rawActivities)) {
    return null;
  }

  // activities array must have length 2–5
  if (rawActivities.length < 2 || rawActivities.length > 5) {
    return null;
  }

  const activities: Activity[] = [];

  for (const item of rawActivities) {
    const activity = parseActivity(item);
    if (activity === null) {
      return null;
    }
    activities.push(activity);
  }

  const totalMinutes = activities.reduce(
    (sum, a) => sum + a.durationMinutes,
    0,
  );

  return { activities, totalMinutes };
}
