import { state, setOpenInBrowser, setQuality, setReduceMotion, setAutoStart } from './state.js';
import { renderQueue } from './queue.js';
import { renderPolicy } from './policy.js';
import { renderHome, renderSettings } from './views.js';
import { enqueue } from './enqueue.js';

function looksLikeUrl(value) {
  const text = String(value || '').trim();
  if (!/^https?:\/\//i.test(text)) return false;
  try {
    const url = new URL(text);
    return url.hostname.includes('.');
  } catch {
    return false;
  }
}

export function render(axios, root) {
  root.innerHTML = `
    <main class="leaf-root">
      <button class="leaf-top-left" type="button">privacy policy</button>
      <div class="leaf-bottom-left">not a cobalt fork</div>
      <button class="leaf-bottom-right" type="button" aria-label="settings" title="settings">
        <img src="/icons/settings.png" alt="" draggable="false">
      </button>
      <aside class="leaf-queue is-hidden" aria-label="Processing queue">
        <div class="leaf-queue-list"></div>
      </aside>
      <section class="leaf-center">${state.view === 'settings' ? renderSettings() : renderHome()}</section>
    </main>
  `;

  let autoStartTimer = null;

  const input = root.querySelector('.leaf-input');
  if (input) {
    input.value = state.url;
    const ph = root.querySelector('.leaf-typed-ph');
    if (ph) ph.hidden = state.url.length > 0 || document.activeElement === input;

    input.addEventListener('input', event => {
      state.url = event.target.value;
      const placeholder = root.querySelector('.leaf-typed-ph');
      if (placeholder) placeholder.hidden = state.url.length > 0 || document.activeElement === input;

      if (!state.autoStart) return;
      clearTimeout(autoStartTimer);
      autoStartTimer = setTimeout(() => {
        if (looksLikeUrl(input.value)) enqueue(axios, root);
      }, 2500);
    });

    input.addEventListener('focus', () => {
      const placeholder = root.querySelector('.leaf-typed-ph');
      if (placeholder) placeholder.hidden = true;
    });

    input.addEventListener('blur', () => {
      const placeholder = root.querySelector('.leaf-typed-ph');
      if (placeholder) placeholder.hidden = state.url.length > 0;
    });

    input.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        clearTimeout(autoStartTimer);
        enqueue(axios, root);
      }
    });
  }

  root.querySelector('.leaf-paste')?.addEventListener('click', async () => {
    const field = root.querySelector('.leaf-input');
    if (!field) return;

    let text = '';
    try {
      text = await navigator.clipboard.readText();
    } catch {
      return;
    }

    const value = String(text || '').trim();
    if (!value) return;

    field.value = value;
    state.url = value;
    const placeholder = root.querySelector('.leaf-typed-ph');
    if (placeholder) placeholder.hidden = true;
    field.focus();

    if (state.autoStart && looksLikeUrl(value)) {
      enqueue(axios, root);
    }
  });

  root.querySelector('.leaf-go')?.addEventListener('click', () => {
    clearTimeout(autoStartTimer);
    enqueue(axios, root);
  });

  root.querySelector('.leaf-top-left')?.addEventListener('click', () => {
    state.showPolicy = true;
    renderPolicy(root);
  });

  root.querySelector('.leaf-bottom-right')?.addEventListener('click', () => {
    state.view = state.view === 'settings' ? 'home' : 'settings';
    if (state.view === 'settings') state.settingsTab = 'output';
    render(axios, root);
  });

  root.querySelectorAll('.leaf-mode-btn').forEach(button => {
    button.addEventListener('click', () => {
      const value = button.dataset.mode;
      state.mode = value;
      root.querySelectorAll('.leaf-mode-btn').forEach(other => {
        const active = other.dataset.mode === value;
        other.classList.toggle('active', active);
        other.setAttribute('aria-pressed', String(active));
      });
    });
  });

  root.querySelector('.leaf-toggle:not([data-reduce-motion-toggle]):not([data-autostart-toggle])')?.addEventListener('click', event => {
    const button = event.currentTarget;
    const next = !state.openInBrowser;
    setOpenInBrowser(next);
    button.classList.toggle('on', next);
    button.setAttribute('aria-checked', String(next));
  });

  root.querySelector('[data-autostart-toggle]')?.addEventListener('click', event => {
    const button = event.currentTarget;
    const next = !state.autoStart;
    setAutoStart(next);
    button.classList.toggle('on', next);
    button.setAttribute('aria-checked', String(next));
  });

  root.querySelector('[data-reduce-motion-toggle]')?.addEventListener('click', event => {
    const button = event.currentTarget;
    const next = !state.reduceMotion;
    setReduceMotion(next);
    button.classList.toggle('on', next);
    button.setAttribute('aria-checked', String(next));
  });

  root.querySelectorAll('.leaf-quality-btn').forEach(button => {
    button.addEventListener('click', () => {
      const value = button.dataset.quality;
      setQuality(value);
      root.querySelectorAll('.leaf-quality-btn').forEach(other => {
        const active = other.dataset.quality === value;
        other.classList.toggle('active', active);
        other.setAttribute('aria-pressed', String(active));
      });
    });
  });

  root.querySelectorAll('.leaf-settings-tab').forEach(button => {
    button.addEventListener('click', () => {
      const tab = button.dataset.settingsTab;
      if (tab === state.settingsTab) return;
      state.settingsTab = tab;
      render(axios, root);
    });
  });

  renderQueue();
}
