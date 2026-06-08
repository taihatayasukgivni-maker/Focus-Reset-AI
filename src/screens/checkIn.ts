import type { AppState, CheckInData } from '../types';
import { validateCheckIn } from '../validation';

/**
 * Renders the check-in screen.
 *
 * Returns a self-contained HTMLElement with:
 *  - An optional error banner (when state.error is non-null)   [Req 1.5]
 *  - A <form> with mood <textarea>, score <select>, and submit <button>
 *  - Pre-populated values from state.checkIn when present (retry path)
 *  - Inline validation errors without clearing valid fields      [Req 1.2, 1.3]
 *  - Calls onSubmit({ mood, score }) on successful validation   [Req 1.4]
 *
 * @param state    Current application state snapshot.
 * @param onSubmit Callback invoked with validated CheckInData on success.
 */
export function renderCheckIn(
  state: AppState,
  onSubmit: (data: CheckInData) => void,
): HTMLElement {
  // -------------------------------------------------------------------------
  // Root container
  // -------------------------------------------------------------------------
  const root = document.createElement('section');
  root.className = 'screen screen--check-in';
  root.setAttribute('aria-label', 'Overstimulation Check-In');

  // -------------------------------------------------------------------------
  // Error banner (shown when state.error is non-null – e.g. after a timeout)
  // -------------------------------------------------------------------------
  if (state.error !== null) {
    const banner = document.createElement('div');
    banner.className = 'error-banner';
    banner.setAttribute('role', 'alert');
    banner.setAttribute('aria-live', 'assertive');
    banner.textContent = state.error;
    root.appendChild(banner);
  }

  // -------------------------------------------------------------------------
  // Page heading
  // -------------------------------------------------------------------------
  const heading = document.createElement('h1');
  heading.textContent = 'How are you feeling?';
  root.appendChild(heading);

  // -------------------------------------------------------------------------
  // Form
  // -------------------------------------------------------------------------
  const form = document.createElement('form');
  form.noValidate = true; // we handle validation ourselves
  form.setAttribute('aria-label', 'Check-in form');

  // --- Mood field -----------------------------------------------------------
  const moodGroup = document.createElement('div');
  moodGroup.className = 'field-group';

  const moodLabel = document.createElement('label');
  moodLabel.htmlFor = 'mood';
  moodLabel.textContent = 'Describe your current mood';

  const moodTextarea = document.createElement('textarea');
  moodTextarea.id = 'mood';
  moodTextarea.name = 'mood';
  moodTextarea.setAttribute('aria-label', 'Mood description');
  moodTextarea.setAttribute('aria-describedby', 'mood-error');
  moodTextarea.rows = 4;
  moodTextarea.maxLength = 500;
  moodTextarea.placeholder =
    'e.g. I feel scattered and overwhelmed after scrolling for two hours…';

  // Pre-populate from state (retry path)
  if (state.checkIn?.mood !== undefined) {
    moodTextarea.value = state.checkIn.mood;
  }

  const moodError = document.createElement('p');
  moodError.id = 'mood-error';
  moodError.className = 'field-error';
  moodError.setAttribute('role', 'alert');
  moodError.setAttribute('aria-live', 'polite');
  moodError.hidden = true;

  moodGroup.appendChild(moodLabel);
  moodGroup.appendChild(moodTextarea);
  moodGroup.appendChild(moodError);

  // --- Score field ----------------------------------------------------------
  const scoreGroup = document.createElement('div');
  scoreGroup.className = 'field-group';

  const scoreLabel = document.createElement('label');
  scoreLabel.htmlFor = 'score';
  scoreLabel.textContent = 'Overstimulation score (1 = calm, 10 = overwhelmed)';

  const scoreSelect = document.createElement('select');
  scoreSelect.id = 'score';
  scoreSelect.name = 'score';
  scoreSelect.setAttribute('aria-label', 'Overstimulation score');
  scoreSelect.setAttribute('aria-describedby', 'score-error');

  // Placeholder option
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = '— Select a score —';
  placeholder.disabled = true;
  scoreSelect.appendChild(placeholder);

  // Options 1–10
  for (let i = 1; i <= 10; i++) {
    const opt = document.createElement('option');
    opt.value = String(i);
    opt.textContent = String(i);
    scoreSelect.appendChild(opt);
  }

  // Pre-populate from state (retry path)
  if (state.checkIn?.score !== undefined) {
    scoreSelect.value = String(state.checkIn.score);
  } else {
    scoreSelect.value = ''; // show placeholder
  }

  const scoreError = document.createElement('p');
  scoreError.id = 'score-error';
  scoreError.className = 'field-error';
  scoreError.setAttribute('role', 'alert');
  scoreError.setAttribute('aria-live', 'polite');
  scoreError.hidden = true;

  scoreGroup.appendChild(scoreLabel);
  scoreGroup.appendChild(scoreSelect);
  scoreGroup.appendChild(scoreError);

  // --- Submit button --------------------------------------------------------
  const submitBtn = document.createElement('button');
  submitBtn.type = 'submit';
  submitBtn.textContent = state.error !== null ? 'Start My Reset' : 'Check In';

  // -------------------------------------------------------------------------
  // Assemble form
  // -------------------------------------------------------------------------
  form.appendChild(moodGroup);
  form.appendChild(scoreGroup);
  form.appendChild(submitBtn);
  root.appendChild(form);

  // -------------------------------------------------------------------------
  // Submit handler
  // -------------------------------------------------------------------------
  form.addEventListener('submit', (event: Event) => {
    event.preventDefault();

    const rawMood = moodTextarea.value;
    const rawScore = scoreSelect.value;
    const parsedScore = rawScore === '' ? NaN : parseInt(rawScore, 10);

    // Run validation (pass NaN for empty selection so score validation fails)
    const result = validateCheckIn(rawMood, isNaN(parsedScore) ? parsedScore : parsedScore);

    if (!result.valid) {
      // Show / hide mood error — do NOT touch mood textarea value
      if (result.errors.mood !== undefined) {
        moodError.textContent = result.errors.mood;
        moodError.hidden = false;
        moodTextarea.setAttribute('aria-invalid', 'true');
      } else {
        moodError.hidden = true;
        moodError.textContent = '';
        moodTextarea.removeAttribute('aria-invalid');
      }

      // Show / hide score error — do NOT touch score select value
      if (result.errors.score !== undefined) {
        scoreError.textContent = result.errors.score;
        scoreError.hidden = false;
        scoreSelect.setAttribute('aria-invalid', 'true');
      } else {
        scoreError.hidden = true;
        scoreError.textContent = '';
        scoreSelect.removeAttribute('aria-invalid');
      }

      return; // stop — do not call onSubmit
    }

    // Clear any lingering inline errors
    moodError.hidden = true;
    moodError.textContent = '';
    moodTextarea.removeAttribute('aria-invalid');
    scoreError.hidden = true;
    scoreError.textContent = '';
    scoreSelect.removeAttribute('aria-invalid');

    // Deliver validated data — trimmedMood and integer score
    onSubmit({
      mood: rawMood.trim(),
      score: parsedScore,
    });
  });

  return root;
}
