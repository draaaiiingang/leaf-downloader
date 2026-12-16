const { default: axios } = await import('https://esm.sh/axios@1');

import { state, getOpenInBrowser, getQuality, getReduceMotion, applyReduceMotion, loadQueue } from './state.js';
import { render } from './render.js';
import { processQueue } from './process.js';
import { installShortcuts } from './shortcuts.js';
import { uid } from './utils.js';

const root = document.getElementById('app');

state.openInBrowser = getOpenInBrowser();
state.quality = getQuality();
state.reduceMotion = getReduceMotion();
applyReduceMotion(state.reduceMotion);

const restored = loadQueue();
for (const entry of restored) {
  state.queue.push({
    id: uid(),
    url: entry.url,
    status: 'queued',
    mode: entry.mode,
    quality: entry.quality
  });
}

if (root) {
  installShortcuts();

  function bootstrap() {
    render(axios, root);
    processQueue(axios);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
  } else {
    bootstrap();
  }
}
