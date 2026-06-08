/**
 * api.ts
 *
 * Client-side plan and summary generation.
 * Uses built-in dopamine-detox recommendations — no API key required.
 *
 * The same screen flow and state transitions are preserved; the only change
 * is that plans and summaries are generated locally instead of via OpenAI.
 */

import type { Activity, CheckInData } from './types';
import { setState } from './stateMachine';
import { generateDetoxPlan, generateSummary } from './recommendations';

// ---------------------------------------------------------------------------
// fetchDetoxPlan  (was: POST /api/ai-plan)
// ---------------------------------------------------------------------------

/**
 * Generates a detox plan from the built-in recommendation library and
 * transitions the app to the plan-review screen.
 *
 * A small artificial delay (600 ms) keeps the plan-loading screen visible
 * long enough that the transition doesn't feel jarring.
 */
export async function fetchDetoxPlan(checkIn: CheckInData): Promise<void> {
  // Brief simulated "thinking" pause so the loading screen feels intentional
  await new Promise<void>((resolve) => setTimeout(resolve, 600));

  const plan = generateDetoxPlan(checkIn.mood, checkIn.score);
  setState({ plan, screen: 'plan-review', error: null });
}

// ---------------------------------------------------------------------------
// fetchSummary  (was: POST /api/ai-summary)
// ---------------------------------------------------------------------------

/**
 * Generates a session summary from built-in templates and transitions the
 * app to the summary screen.
 *
 * A small artificial delay (400 ms) keeps the summary-loading screen visible
 * long enough that the transition doesn't feel jarring.
 */
export async function fetchSummary(
  activities: Activity[],
  totalSeconds: number,
): Promise<void> {
  await new Promise<void>((resolve) => setTimeout(resolve, 400));

  const summary = generateSummary(activities, totalSeconds);
  setState({ screen: 'summary', summary });
}
