import type { AppState, AppScreen } from './types';

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------

const INITIAL_STATE: AppState = {
  screen: 'check-in',
  checkIn: null,
  plan: null,
  sessionState: null,
  summary: null,
  error: null,
};

// ---------------------------------------------------------------------------
// Module-level state and listener registry
// ---------------------------------------------------------------------------

let currentState: AppState = { ...INITIAL_STATE };

const listeners: Array<(state: AppState) => void> = [];

// ---------------------------------------------------------------------------
// Core API
// ---------------------------------------------------------------------------

/**
 * Returns a shallow copy of the current application state.
 */
export function getState(): AppState {
  return { ...currentState };
}

/**
 * Merges `patch` into the current state and notifies all registered callbacks.
 */
export function setState(patch: Partial<AppState>): void {
  currentState = { ...currentState, ...patch };
  const snapshot = { ...currentState };
  for (const listener of listeners) {
    listener(snapshot);
  }
}

/**
 * Registers a callback that is invoked with the latest state on every change.
 * Call this once from `main.ts` to wire up the DOM renderer.
 */
export function onStateChange(callback: (state: AppState) => void): void {
  listeners.push(callback);
}

// ---------------------------------------------------------------------------
// Typed transition helpers
// ---------------------------------------------------------------------------

/**
 * Transitions to the given screen and clears any error.
 * Satisfies Requirements 3.3 and 3.4 (state transitions drive screen changes).
 */
export function transitionTo(screen: AppScreen): void {
  setState({ screen, error: null });
}

/**
 * Resets all session-related data and returns the user to the check-in screen.
 * Clears checkIn, plan, sessionState, summary, and error.
 */
export function resetCheckIn(): void {
  setState({
    screen: 'check-in',
    checkIn: null,
    plan: null,
    sessionState: null,
    summary: null,
    error: null,
  });
}
