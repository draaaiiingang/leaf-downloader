import { state } from './state.js';
import { QUALITIES } from './config.js';

export function renderHome() {
  return `
    <div class="leaf-stack">
      <img class="leaf-logo" src="/icons/leaf.png" alt="" draggable="false">
      <div class="leaf-box">
        <div class="leaf-input-wrap">
          <input class="leaf-input" value="" spellcheck="false" autocomplete="off" aria-label="paste a link">
          <span class="leaf-typed-ph" aria-hidden="true">paste a link</span>
        </div>
        <button class="leaf-paste" type="button" aria-label="paste from clipboard" title="paste from clipboard">
          <img class="leaf-paste-icon" src="/icons/paste.png" alt="" draggable="false">
        </button>
        <button class="leaf-go" type="button" aria-label="submit">
          <img class="leaf-go-icon" src="/icons/enter.png" alt="" draggable="false">
        </button>
      </div>
      <div class="leaf-modes" role="group" aria-label="download mode">
        <button class="leaf-mode-btn${state.mode === 'normal' ? ' active' : ''}" data-mode="normal" type="button" aria-pressed="${state.mode === 'normal'}">video</button>
        <button class="leaf-mode-btn${state.mode === 'audio' ? ' active' : ''}" data-mode="audio" type="button" aria-pressed="${state.mode === 'audio'}">audio</button>
        <button class="leaf-mode-btn${state.mode === 'mute' ? ' active' : ''}" data-mode="mute" type="button" aria-pressed="${state.mode === 'mute'}">mute</button>
      </div>
    </div>
  `;
}

function renderOutputTab() {
  return `
    <div class="leaf-settings-row">
      <div class="leaf-settings-info">
        <div class="leaf-settings-label">open in browser</div>
        <div class="leaf-settings-desc">will open in browser instead of downloading automatically</div>
      </div>
      <button class="leaf-toggle${state.openInBrowser ? ' on' : ''}" type="button" role="switch" aria-checked="${state.openInBrowser}" aria-label="open in browser">
        <span class="leaf-toggle-knob"></span>
      </button>
    </div>

    <div class="leaf-settings-divider"></div>

    <div class="leaf-settings-row">
      <div class="leaf-settings-info">
        <div class="leaf-settings-label">autostart</div>
        <div class="leaf-settings-desc">once a link is entered, download starts immediately.</div>
      </div>
      <button class="leaf-toggle${state.autoStart ? ' on' : ''}" type="button" role="switch" aria-checked="${state.autoStart}" aria-label="autostart" data-autostart-toggle>
        <span class="leaf-toggle-knob"></span>
      </button>
    </div>

    <div class="leaf-settings-divider"></div>

    <div class="leaf-settings-block">
      <div class="leaf-settings-label">quality label</div>
      <div class="leaf-settings-desc">will output all videos as this quality.</div>
      <div class="leaf-quality" role="group" aria-label="quality">
        ${QUALITIES.map(q => `
          <button class="leaf-quality-btn${state.quality === q ? ' active' : ''}" data-quality="${q}" type="button" aria-pressed="${state.quality === q}">${q}</button>
        `).join('')}
      </div>
    </div>
  `;
}

function renderVisualTab() {
  return `
    <div class="leaf-settings-row">
      <div class="leaf-settings-info">
        <div class="leaf-settings-label">reduce motion</div>
        <div class="leaf-settings-desc">removes animations and transitions, keeps visuals more transparent.</div>
      </div>
      <button class="leaf-toggle${state.reduceMotion ? ' on' : ''}" type="button" role="switch" aria-checked="${state.reduceMotion}" aria-label="reduce motion" data-reduce-motion-toggle>
        <span class="leaf-toggle-knob"></span>
      </button>
    </div>
  `;
}

export function renderSettings() {
  const tab = state.settingsTab === 'visual' ? 'visual' : 'output';

  return `
    <div class="leaf-stack">
      <div class="leaf-settings">
        <div class="leaf-settings-header">
          <div class="leaf-settings-title">settings</div>
          <div class="leaf-settings-tabs" role="tablist" aria-label="settings sections">
            <button class="leaf-settings-tab${tab === 'output' ? ' active' : ''}" type="button" role="tab" data-settings-tab="output" aria-selected="${tab === 'output'}">output</button>
            <span class="leaf-settings-tab-sep" aria-hidden="true">|</span>
            <button class="leaf-settings-tab${tab === 'visual' ? ' active' : ''}" type="button" role="tab" data-settings-tab="visual" aria-selected="${tab === 'visual'}">visual</button>
          </div>
        </div>

        <div class="leaf-settings-body">
          ${tab === 'visual' ? renderVisualTab() : renderOutputTab()}
        </div>
      </div>
    </div>
  `;
}
