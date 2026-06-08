import type { SummaryData } from '../types';
import { formatTime } from '../formatTime';

/**
 * Renders the Summary screen shown after a session completes.
 *
 * Displays:
 *  - A "Session Complete" heading
 *  - The AI-generated (or fallback) summary text
 *  - The total elapsed session time formatted as MM:SS
 *  - A subtle fallback indicator when isFallback is true
 *  - A "Start New Session" button
 *
 * Requirements: 4.1, 4.2, 4.3
 */
export function renderSummary(
  summary: SummaryData,
  onNewSession: () => void,
): HTMLElement {
  // Root container
  const section = document.createElement('section');
  section.className = 'screen summary-screen';
  if (summary.isFallback) {
    section.classList.add('summary--fallback');
  }
  section.setAttribute('aria-labelledby', 'summary-heading');

  // Heading
  const heading = document.createElement('h1');
  heading.id = 'summary-heading';
  heading.textContent = 'Session Complete';
  section.appendChild(heading);

  // Summary text
  const summaryText = document.createElement('blockquote');
  summaryText.className = 'summary-text';
  summaryText.textContent = summary.text;
  if (summary.isFallback) {
    summaryText.setAttribute(
      'aria-label',
      'Session summary (offline message)',
    );
  }
  section.appendChild(summaryText);

  // Total session time
  const timeContainer = document.createElement('p');
  timeContainer.className = 'summary-total-time';

  const timeLabel = document.createElement('span');
  timeLabel.textContent = 'Total session time: ';

  const timeValue = document.createElement('time');
  timeValue.className = 'summary-time-value';
  timeValue.setAttribute('aria-label', `${formatTime(summary.totalSeconds)} total`);
  timeValue.textContent = formatTime(summary.totalSeconds);

  timeContainer.appendChild(timeLabel);
  timeContainer.appendChild(timeValue);
  section.appendChild(timeContainer);

  // Fallback notice (screen-reader-friendly, visually subtle via CSS class)
  if (summary.isFallback) {
    const fallbackNotice = document.createElement('p');
    fallbackNotice.className = 'summary-fallback-notice';
    fallbackNotice.textContent =
      'Summary generated offline — AI was unavailable.';
    section.appendChild(fallbackNotice);
  }

  // "Start New Session" button
  const newSessionBtn = document.createElement('button');
  newSessionBtn.type = 'button';
  newSessionBtn.className = 'summary-new-session-btn';
  newSessionBtn.textContent = 'Start New Session';
  newSessionBtn.addEventListener('click', onNewSession);
  section.appendChild(newSessionBtn);

  return section;
}
