import { OPEN_IN_BROWSER_KEY, QUALITY_KEY, REDUCE_MOTION_KEY, AUTO_START_KEY, QUEUE_KEY, QUALITIES, MAX_QUEUE } from './config.js';

export const state = {
  url: '',
  queue: [],
  busy: false,
  fading: new Set(),
  showPolicy: false,
  mode: 'normal',
  view: 'home',
  settingsTab: 'output',
  openInBrowser: false,
  quality: 'normal',
  reduceMotion: false,
  autoStart: true
};

export function getOpenInBrowser() {
  try {
    return window.localStorage.getItem(OPEN_IN_BROWSER_KEY) === '1';
  } catch {
    return false;
  }
}

export function setOpenInBrowser(value) {
  state.openInBrowser = value;
  try {
    window.localStorage.setItem(OPEN_IN_BROWSER_KEY, value ? '1' : '0');
  } catch {}
}

export function getQuality() {
  try {
    const value = window.localStorage.getItem(QUALITY_KEY);
    return QUALITIES.includes(value) ? value : 'normal';
  } catch {
    return 'normal';
  }
}

export function setQuality(value) {
  if (!QUALITIES.includes(value)) return;
  state.quality = value;
  try {
    window.localStorage.setItem(QUALITY_KEY, value);
  } catch {}
}

export function getReduceMotion() {
  try {
    return window.localStorage.getItem(REDUCE_MOTION_KEY) === '1';
  } catch {
    return false;
  }
}

export function setReduceMotion(value) {
  state.reduceMotion = value;
  try {
    window.localStorage.setItem(REDUCE_MOTION_KEY, value ? '1' : '0');
  } catch {}
  applyReduceMotion(value);
}

export function applyReduceMotion(value) {
  document.documentElement.dataset.reduceMotion = value ? '1' : '0';
}

export function getAutoStart() {
  try {
    const value = window.localStorage.getItem(AUTO_START_KEY);
    return value === null ? true : value === '1';
  } catch {
    return true;
  }
}

export function setAutoStart(value) {
  state.autoStart = value;
  try {
    window.localStorage.setItem(AUTO_START_KEY, value ? '1' : '0');
  } catch {}
}

export function saveQueue() {
  try {
    const pending = state.queue
      .filter(item => item.status === 'queued')
      .slice(0, MAX_QUEUE)
      .map(item => ({ url: item.url, mode: item.mode, quality: item.quality }));
    window.localStorage.setItem(QUEUE_KEY, JSON.stringify(pending));
  } catch {}
}

export function loadQueue() {
  try {
    const raw = window.localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(entry => entry && typeof entry.url === 'string' && entry.url.length > 0)
      .slice(0, MAX_QUEUE)
      .map(entry => ({
        url: entry.url,
        mode: ['normal', 'audio', 'mute'].includes(entry.mode) ? entry.mode : 'normal',
        quality: QUALITIES.includes(entry.quality) ? entry.quality : 'normal'
      }));
  } catch {
    return [];
  }
}
