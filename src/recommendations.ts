/**
 * recommendations.ts
 *
 * Built-in dopamine-detox plan and summary generator.
 * Replaces OpenAI API calls so the app works without any API key.
 *
 * Plans are selected based on the overstimulation score and mood keywords.
 * Summaries are generated from templates using the completed activity names.
 */

import type { Activity, DetoxPlan, SummaryData } from './types';

// ---------------------------------------------------------------------------
// Activity library
// ---------------------------------------------------------------------------

const ACTIVITIES = {
  boxBreathing: {
    type: 'breathwork' as const,
    name: '4-7-8 Box Breathing',
    description:
      'Inhale for 4 counts, hold for 7, exhale slowly for 8. This pattern activates your parasympathetic nervous system.',
    durationMinutes: 3,
  },
  deepBreathing: {
    type: 'breathwork' as const,
    name: 'Deep Belly Breathing',
    description:
      'Place one hand on your chest, one on your belly. Breathe deeply so only the lower hand rises. Repeat slowly.',
    durationMinutes: 3,
  },
  stretchBreak: {
    type: 'stretching' as const,
    name: 'Gentle Neck & Shoulder Stretch',
    description:
      'Slowly roll your shoulders back, then gently tilt your head side to side. Release tension accumulated from screen time.',
    durationMinutes: 5,
  },
  fullBodyStretch: {
    type: 'stretching' as const,
    name: 'Standing Full-Body Stretch',
    description:
      'Reach your arms overhead, then fold forward. Hold each position for 5 breaths. No equipment needed.',
    durationMinutes: 5,
  },
  mindfulWalk: {
    type: 'brief walk' as const,
    name: 'Mindful 5-Minute Walk',
    description:
      'Step outside or walk around your space. Notice 5 things you can see, 4 you can touch, 3 you can hear.',
    durationMinutes: 5,
  },
  outdoorWalk: {
    type: 'brief walk' as const,
    name: 'Fresh Air Walk',
    description:
      'Walk at a comfortable pace without your phone. Focus on your surroundings and let your mind rest.',
    durationMinutes: 10,
  },
  gratitudeJournal: {
    type: 'journaling' as const,
    name: 'Gratitude Journal',
    description:
      'Write three specific things you are grateful for today. Be concrete — avoid vague answers like "family".',
    durationMinutes: 5,
  },
  feelingsJournal: {
    type: 'journaling' as const,
    name: 'Feelings Check-In Journal',
    description:
      'Write freely for a few minutes about how you feel right now. No editing, no judgment — just honest expression.',
    durationMinutes: 5,
  },
  coldWater: {
    type: 'cold water exposure' as const,
    name: 'Cold Water Face Splash',
    description:
      'Splash cold water on your face 5–10 times. This triggers the dive reflex, slowing your heart rate almost immediately.',
    durationMinutes: 2,
  },
  silentRest: {
    type: 'silent rest' as const,
    name: 'Screen-Free Silent Rest',
    description:
      'Lie down or sit comfortably with no screens, no music, no input. Let your mind wander freely.',
    durationMinutes: 10,
  },
  bodyScanning: {
    type: 'silent rest' as const,
    name: 'Body Scan Rest',
    description:
      'Close your eyes and slowly scan from head to toe, noticing any tension. Breathe into each area and let it soften.',
    durationMinutes: 7,
  },
  mindfulMovement: {
    type: 'mindful movement' as const,
    name: 'Slow Mindful Movement',
    description:
      'Move your body slowly and deliberately — gentle arm circles, hip rolls, or slow swaying. No goal, just presence.',
    durationMinutes: 5,
  },
} satisfies Record<string, Activity>;

// ---------------------------------------------------------------------------
// Plan templates — indexed by score bracket
// ---------------------------------------------------------------------------

/** Low overstimulation (1–3): light reset, short activities */
const PLANS_LOW: Activity[][] = [
  [
    ACTIVITIES.deepBreathing,
    ACTIVITIES.gratitudeJournal,
    ACTIVITIES.stretchBreak,
  ],
  [
    ACTIVITIES.boxBreathing,
    ACTIVITIES.mindfulWalk,
  ],
  [
    ACTIVITIES.stretchBreak,
    ACTIVITIES.feelingsJournal,
    ACTIVITIES.deepBreathing,
  ],
];

/** Moderate overstimulation (4–6): balanced mix */
const PLANS_MODERATE: Activity[][] = [
  [
    ACTIVITIES.boxBreathing,
    ACTIVITIES.mindfulWalk,
    ACTIVITIES.gratitudeJournal,
  ],
  [
    ACTIVITIES.coldWater,
    ACTIVITIES.bodyScanning,
    ACTIVITIES.stretchBreak,
  ],
  [
    ACTIVITIES.deepBreathing,
    ACTIVITIES.outdoorWalk,
    ACTIVITIES.feelingsJournal,
  ],
  [
    ACTIVITIES.stretchBreak,
    ACTIVITIES.silentRest,
    ACTIVITIES.boxBreathing,
  ],
];

/** High overstimulation (7–10): deeper reset, longer activities */
const PLANS_HIGH: Activity[][] = [
  [
    ACTIVITIES.coldWater,
    ACTIVITIES.boxBreathing,
    ACTIVITIES.outdoorWalk,
    ACTIVITIES.silentRest,
  ],
  [
    ACTIVITIES.deepBreathing,
    ACTIVITIES.fullBodyStretch,
    ACTIVITIES.bodyScanning,
    ACTIVITIES.feelingsJournal,
  ],
  [
    ACTIVITIES.coldWater,
    ACTIVITIES.mindfulMovement,
    ACTIVITIES.outdoorWalk,
    ACTIVITIES.gratitudeJournal,
  ],
  [
    ACTIVITIES.boxBreathing,
    ACTIVITIES.fullBodyStretch,
    ACTIVITIES.silentRest,
    ACTIVITIES.feelingsJournal,
  ],
];

// ---------------------------------------------------------------------------
// Plan selection
// ---------------------------------------------------------------------------

/**
 * Picks a plan based on the overstimulation score.
 * Uses a simple deterministic selection (based on mood string hash)
 * so repeat check-ins with the same score get varied plans.
 */
function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export function generateDetoxPlan(mood: string, score: number): DetoxPlan {
  let pool: Activity[][];
  if (score <= 3) {
    pool = PLANS_LOW;
  } else if (score <= 6) {
    pool = PLANS_MODERATE;
  } else {
    pool = PLANS_HIGH;
  }

  const index = hashString(mood) % pool.length;
  const activities = pool[index];
  const totalMinutes = activities.reduce((s, a) => s + a.durationMinutes, 0);
  return { activities, totalMinutes };
}

// ---------------------------------------------------------------------------
// Summary generation
// ---------------------------------------------------------------------------

const OPENING_LINES = [
  'You just completed a meaningful reset — that takes real intention.',
  'Well done on showing up for yourself today.',
  'Taking time to step back from the noise is one of the most powerful things you can do.',
  'You did it — a genuine digital detox moment in the middle of a busy world.',
  'That was a real act of self-care. Give yourself credit for following through.',
];

const CLOSING_LINES = [
  'Notice how you feel now compared to when you started — that difference is yours to keep.',
  'Carry this sense of calm with you as you return to your day.',
  'Small resets like this add up. Each one makes the next one easier.',
  'Your nervous system will thank you for this pause.',
  'You have everything you need to do this again whenever you need it.',
];

export function generateSummary(
  activities: Activity[],
  totalSeconds: number,
): SummaryData {
  const hash = hashString(activities.map((a) => a.name).join(','));

  const opening = OPENING_LINES[hash % OPENING_LINES.length];
  const closing = CLOSING_LINES[(hash + 1) % CLOSING_LINES.length];

  // Build the middle sentence listing what was done
  const names = activities.map((a) => a.name.toLowerCase());
  let middle: string;
  if (names.length === 1) {
    middle = `You completed ${names[0]}.`;
  } else if (names.length === 2) {
    middle = `You moved through ${names[0]} and ${names[1]}.`;
  } else {
    const last = names[names.length - 1];
    const rest = names.slice(0, -1).join(', ');
    middle = `You moved through ${rest}, and finished with ${last}.`;
  }

  const text = `${opening} ${middle} ${closing}`;

  return {
    text,
    totalSeconds,
    isFallback: false,
  };
}
