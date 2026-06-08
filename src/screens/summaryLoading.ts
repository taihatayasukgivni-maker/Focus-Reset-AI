/**
 * Summary Loading screen
 * Requirement 4.1 — show a loading state while the AI summary is being fetched
 */

export function renderSummaryLoading(): HTMLElement {
  const container = document.createElement('div');
  container.className = 'screen summary-loading-screen';
  container.setAttribute('role', 'status');
  container.setAttribute('aria-live', 'polite');

  const spinner = document.createElement('div');
  spinner.className = 'spinner';
  spinner.setAttribute('aria-hidden', 'true');

  const message = document.createElement('p');
  message.className = 'loading-message';
  message.textContent = 'Preparing your summary…';

  container.appendChild(spinner);
  container.appendChild(message);

  return container;
}
