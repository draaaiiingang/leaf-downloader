import { MAX_QUEUE } from './config.js';
import { state, saveQueue } from './state.js';
import { uid } from './utils.js';
import { renderQueue } from './queue.js';
import { processQueue } from './process.js';

export function enqueue(axios, root) {
  const input = root.querySelector('.leaf-input');
  const value = (input?.value || state.url || '').trim();
  if (!value || state.queue.length >= MAX_QUEUE) return;
  state.queue.push({
    id: uid(),
    url: value,
    status: 'queued',
    mode: state.mode,
    quality: state.quality
  });
  state.url = '';
  if (input) input.value = '';
  const placeholder = root.querySelector('.leaf-typed-ph');
  if (placeholder) placeholder.hidden = false;
  saveQueue();
  renderQueue();
  processQueue(axios);
}
