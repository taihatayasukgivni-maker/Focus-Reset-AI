/**
 * Plan Loading screen
 * Requirement 1.4 — show a loading state while the detox plan is being generated
 */

export function renderPlanLoading(): HTMLElement {
  const container = document.createElement('div');
  container.className = 'screen plan-loading-screen';
  container.setAttribute('role', 'status');
  container.setAttribute('aria-live', 'polite');

  const spinner = document.createElement('div');
  spinner.className = 'spinner';
  spinner.setAttribute('aria-hidden', 'true');

  const message = document.createElement('p');
  message.className = 'loading-message';
  message.textContent = 'Generating your detox plan…';

  container.appendChild(spinner);
  container.appendChild(message);

  return container;
}
