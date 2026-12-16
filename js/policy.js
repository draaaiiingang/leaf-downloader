import { state } from './state.js';

export function renderPolicy(root) {
  const existing = document.querySelector('.leaf-policy-overlay');
  if (existing) existing.remove();
  if (!state.showPolicy) return;

  const overlay = document.createElement('div');
  overlay.className = 'leaf-policy-overlay';
  overlay.addEventListener('click', () => {
    state.showPolicy = false;
    renderPolicy(root);
  });

  const policy = document.createElement('div');
  policy.className = 'leaf-policy';
  policy.addEventListener('click', event => event.stopPropagation());

  const close = document.createElement('button');
  close.className = 'leaf-policy-close';
  close.type = 'button';
  close.setAttribute('aria-label', 'close');
  close.textContent = '×';
  close.addEventListener('click', () => {
    state.showPolicy = false;
    renderPolicy(root);
  });

  const updated = document.createElement('div');
  updated.className = 'leaf-policy-updated';
  updated.textContent = 'last updated: december 6th, 2026';

  const line = document.createElement('div');
  line.className = 'leaf-policy-line';

  const text = document.createElement('p');
  text.className = 'leaf-policy-text';
  text.textContent = "I don't store, log your queries, or log anything that is done while you use the service.";

  policy.append(close, updated, line, text);
  overlay.appendChild(policy);
  root.appendChild(overlay);
}
