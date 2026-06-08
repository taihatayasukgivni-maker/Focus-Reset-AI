import type { AppState } from '../types';
import { createCountdownTimer } from '../timer';
import { formatTime } from '../formatTime';
import { playTransitionCue } from '../audio';

/**
 * Renders the Session screen for a single activity.
 *
 * Shows the current activity name, description, a live countdown timer, and
 * a progress label ("Activity {i} of {N}"). The timer starts immediately and
 * ticks every ~100 ms, updating the displayed time in-place without re-rendering
 * the whole screen.
 *
 * When the countdown completes:
 *   - plays the transition audio cue
 *   - calls onActivityComplete(nextIndex) if more activities remain, or
 *   - calls onActivityComplete('done') on the final activity
 *
 * The "Quit Session" button destroys the timer and calls onQuit().
 *
 * Requirements: 3.1, 3.3, 3.4, 3.5, 3.6, 3.7
 */
export function renderSession(
  state: AppState,
  onActivityComplete: (nextIndex: number | 'done') => void,
  onQuit: () => void,
): HTMLElement {
  // state.sessionState is guaranteed non-null when this screen is shown
  const { plan, currentActivityIndex } = state.sessionState!;
  const activities = plan.activities;
  const activity = activities[currentActivityIndex];
  const totalCount = activities.length;
  const durationSeconds = Math.min(3600, Math.max(60, activity.durationMinutes * 60));

  // ----- Root container -----------------------------------------------

  const section = document.createElement('section');
  section.className = 'screen session-screen';
  section.setAttribute('aria-labelledby', 'session-activity-name');

  // ----- Activity name ------------------------------------------------

  const nameEl = document.createElement('h2');
  nameEl.id = 'session-activity-name';
  nameEl.textContent = activity.name;
  section.appendChild(nameEl);

  // ----- Activity description -----------------------------------------

  const descEl = document.createElement('p');
  descEl.className = 'session-description';
  descEl.textContent = activity.description;
  section.appendChild(descEl);

  // ----- Timer region -------------------------------------------------

  const timerRegion = document.createElement('div');
  timerRegion.className = 'session-timer-region';
  timerRegion.setAttribute('role', 'status');
  timerRegion.setAttribute('aria-live', 'polite');
  timerRegion.setAttribute('aria-label', 'Countdown timer');

  const timerDisplay = document.createElement('p');
  timerDisplay.className = 'session-timer-display';
  timerDisplay.textContent = formatTime(durationSeconds);

  timerRegion.appendChild(timerDisplay);
  section.appendChild(timerRegion);

  // ----- Progress label -----------------------------------------------

  const progressEl = document.createElement('p');
  progressEl.className = 'session-progress';
  progressEl.textContent = `Activity ${currentActivityIndex + 1} of ${totalCount}`;
  section.appendChild(progressEl);

  // ----- Quit button --------------------------------------------------

  const quitBtn = document.createElement('button');
  quitBtn.type = 'button';
  quitBtn.className = 'session-quit-btn';
  quitBtn.textContent = 'Quit Session';
  quitBtn.addEventListener('click', () => {
    timer.destroy();
    onQuit();
  });
  section.appendChild(quitBtn);

  // ----- Timer --------------------------------------------------------

  const nextIndex = currentActivityIndex + 1;
  const isLastActivity = nextIndex >= totalCount;

  const timer = createCountdownTimer(
    durationSeconds,
    (remaining) => {
      // Update the displayed countdown in-place — no full re-render
      timerDisplay.textContent = formatTime(remaining);
    },
    () => {
      // Timer reached zero — play audio cue then advance
      void playTransitionCue().then(() => {
        if (isLastActivity) {
          onActivityComplete('done');
        } else {
          onActivityComplete(nextIndex);
        }
      });
    },
  );

  timer.start();

  return section;
}
