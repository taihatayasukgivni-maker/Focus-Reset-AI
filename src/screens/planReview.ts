import type { DetoxPlan } from '../types';
import { computeTotalMinutes } from '../planUtils';

/**
 * Renders the Plan Review screen.
 *
 * Displays all activities with their name, description, and duration,
 * the total estimated duration, and "Start Session" / "Cancel" buttons.
 *
 * Requirements: 2.4, 2.5
 */
export function renderPlanReview(
  plan: DetoxPlan,
  onConfirm: () => void,
  onCancel: () => void
): HTMLElement {
  const totalMinutes = computeTotalMinutes(plan.activities);

  // Root container
  const section = document.createElement('section');
  section.setAttribute('aria-labelledby', 'plan-review-heading');

  // Heading
  const heading = document.createElement('h1');
  heading.id = 'plan-review-heading';
  heading.textContent = 'Your Reset Plan';
  section.appendChild(heading);

  // Activity list
  const list = document.createElement('ol');
  list.setAttribute('aria-label', 'Planned activities');

  for (const activity of plan.activities) {
    const item = document.createElement('li');

    const article = document.createElement('article');

    const nameEl = document.createElement('h2');
    nameEl.textContent = activity.name;
    article.appendChild(nameEl);

    const descEl = document.createElement('p');
    descEl.textContent = activity.description;
    article.appendChild(descEl);

    const durationEl = document.createElement('p');
    durationEl.textContent = `Duration: ${activity.durationMinutes} minute${activity.durationMinutes === 1 ? '' : 's'}`;
    article.appendChild(durationEl);

    item.appendChild(article);
    list.appendChild(item);
  }

  section.appendChild(list);

  // Total duration summary
  const totalEl = document.createElement('p');
  totalEl.textContent = `Total estimated duration: ${totalMinutes} minute${totalMinutes === 1 ? '' : 's'}`;
  section.appendChild(totalEl);

  // Action buttons
  const actions = document.createElement('div');
  actions.setAttribute('role', 'group');
  actions.setAttribute('aria-label', 'Session actions');

  const confirmBtn = document.createElement('button');
  confirmBtn.type = 'button';
  confirmBtn.textContent = 'Start Session';
  confirmBtn.addEventListener('click', onConfirm);
  actions.appendChild(confirmBtn);

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.textContent = 'Cancel';
  cancelBtn.addEventListener('click', onCancel);
  actions.appendChild(cancelBtn);

  section.appendChild(actions);

  return section;
}
