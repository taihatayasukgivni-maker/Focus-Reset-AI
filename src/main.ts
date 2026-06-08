/**
 * main.ts — Root renderer
 *
 * Wires the state machine to the DOM. Registers a state-change listener,
 * renders the appropriate screen on every transition, and defines all
 * top-level event callbacks.
 *
 * Requirements: 1.1, 1.4, 2.4, 3.1, 4.1
 */

// ---------------------------------------------------------------------------
// Styles — design system tokens first, then global base, then per-screen
// ---------------------------------------------------------------------------
import './styles/tokens.css';
import './styles/global.css';
import './styles/screen-check-in.css';
import './styles/screen-plan-review.css';
import './styles/screen-session.css';
import './styles/screen-summary.css';

import type { AppState, CheckInData, SessionState } from './types';
import { getState, setState, onStateChange, transitionTo, resetCheckIn } from './stateMachine';
import { fetchDetoxPlan, fetchSummary } from './api';
import { renderCheckIn } from './screens/checkIn';
import { renderPlanLoading } from './screens/planLoading';
import { renderPlanReview } from './screens/planReview';
import { renderSession } from './screens/session';
import { renderSummaryLoading } from './screens/summaryLoading';
import { renderSummary } from './screens/summary';

// ---------------------------------------------------------------------------
// Callbacks
// ---------------------------------------------------------------------------

/**
 * Called when the user submits the check-in form.
 * Stores check-in data, transitions to plan-loading, and kicks off the AI fetch.
 */
function onCheckInSubmit(data: CheckInData): void {
  setState({ checkIn: data });
  transitionTo('plan-loading');
  void fetchDetoxPlan(data);
}

/**
 * Called when the user confirms the generated plan.
 * Builds initial SessionState and transitions to the session screen.
 * The live countdown timer is created inside renderSession.
 */
function onConfirmPlan(): void {
  const plan = getState().plan!;
  const sessionState: SessionState = {
    plan,
    currentActivityIndex: 0,
    timerHandle: null as unknown as SessionState['timerHandle'],
    startedAt: Date.now(),
    elapsedSeconds: 0,
  };
  setState({ sessionState, screen: 'session' });
}

/** Called when the user cancels the plan review and wants to re-check-in. */
function onCancelPlan(): void {
  resetCheckIn();
}

/**
 * Called by renderSession when an activity timer expires.
 *
 * - 'done'   → compute total time, transition to summary-loading, fetch summary
 * - number   → advance to the next activity index
 */
function onActivityComplete(nextIndex: number | 'done'): void {
  const sessionState = getState().sessionState!;

  if (nextIndex === 'done') {
    const totalSeconds =
      sessionState.elapsedSeconds +
      Math.floor((Date.now() - sessionState.startedAt) / 1000);
    transitionTo('summary-loading');
    void fetchSummary(sessionState.plan.activities, totalSeconds);
  } else {
    setState({
      sessionState: { ...sessionState, currentActivityIndex: nextIndex },
    });
  }
}

/**
 * Called when the user clicks "Quit Session".
 * Destroys the running timer (if any) then resets to check-in.
 */
function onQuitSession(): void {
  getState().sessionState?.timerHandle?.destroy();
  resetCheckIn();
}

/** Called when the user starts a new session from the summary screen. */
function onNewSession(): void {
  resetCheckIn();
}

// ---------------------------------------------------------------------------
// Renderer
// ---------------------------------------------------------------------------

/**
 * Replaces the contents of #app with the element for the current screen.
 * Also toggles the `session-active` class on <body>.
 */
function render(state: AppState): void {
  const app = document.getElementById('app')!;
  app.innerHTML = '';

  let element: HTMLElement;

  switch (state.screen) {
    case 'check-in':
      element = renderCheckIn(state, onCheckInSubmit);
      break;

    case 'plan-loading':
      element = renderPlanLoading();
      break;

    case 'plan-review':
      element = renderPlanReview(state.plan!, onConfirmPlan, onCancelPlan);
      break;

    case 'session':
      element = renderSession(state, onActivityComplete, onQuitSession);
      break;

    case 'summary-loading':
      element = renderSummaryLoading();
      break;

    case 'summary':
      element = renderSummary(state.summary!, onNewSession);
      break;

    default: {
      // Exhaustive check — TypeScript will error if a screen is unhandled
      const _exhaustive: never = state.screen;
      throw new Error(`Unknown screen: ${String(_exhaustive)}`);
    }
  }

  app.appendChild(element);

  // Toggle body class for session-specific global styles
  if (state.screen === 'session') {
    document.body.classList.add('session-active');
  } else {
    document.body.classList.remove('session-active');
  }
}

// ---------------------------------------------------------------------------
// Bootstrap
// ---------------------------------------------------------------------------

// Wire the renderer to state changes — fires on every setState / transitionTo
onStateChange(render);

// Render the initial check-in screen
transitionTo('check-in');
