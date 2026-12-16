import { state } from './state.js';

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return null;
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value.toFixed(unit === 0 ? 0 : 1)} ${units[unit]}`;
}

function openLightbox(src) {
  const existing = document.querySelector('.leaf-lightbox');
  if (existing) existing.remove();

  const overlay = document.createElement('div');
  overlay.className = 'leaf-lightbox';
  overlay.addEventListener('click', () => overlay.remove());

  const img = document.createElement('img');
  img.className = 'leaf-lightbox-image';
  img.src = src;
  img.alt = '';
  img.draggable = false;

  overlay.appendChild(img);
  document.body.appendChild(overlay);
}

function buildRow(item) {
  const isCarousel = Array.isArray(item.images) && item.images.length >= 1;
  const fading = state.fading.has(item.id);
  const row = document.createElement('div');
  row.className = `leaf-queue-item${isCarousel ? ' leaf-queue-carousel' : ''}${fading ? ' leaf-queue-fading' : ''}`;

  if (isCarousel) {
    const count = document.createElement('div');
    count.className = 'leaf-queue-count';
    count.textContent = item.images.length === 1
      ? 'downloading 1 image...'
      : `downloading ${item.images.length} images...`;

    const line = document.createElement('div');
    line.className = 'leaf-queue-line';

    const strip = document.createElement('div');
    strip.className = 'leaf-queue-images';

    for (const src of item.images) {
      const img = document.createElement('img');
      img.className = 'leaf-queue-image';
      img.src = src;
      img.alt = '';
      img.draggable = false;
      img.decoding = 'async';
      img.addEventListener('click', () => openLightbox(src));
      strip.appendChild(img);
    }

    row.append(count, line, strip);
  } else {
    const thumb = document.createElement('img');
    thumb.className = 'leaf-queue-thumb';
    thumb.src = item.thumbnail || '';
    thumb.alt = '';
    thumb.draggable = false;
    thumb.decoding = 'async';
    thumb.addEventListener('click', () => openLightbox(thumb.src));

    const body = document.createElement('div');
    body.className = 'leaf-queue-body';

    const caption = document.createElement('div');
    caption.className = 'leaf-queue-caption';
    caption.textContent = item.caption || '';

    const creator = document.createElement('div');
    creator.className = 'leaf-queue-creator';
    creator.textContent = `by @${item.creator || 'unknown'}`;

    body.append(caption, creator);

    if (item.status === 'processing' && !fading) {
      const loading = document.createElement('div');
      loading.className = 'leaf-queue-loading';

      const spinner = document.createElement('span');
      spinner.className = 'leaf-queue-spinner';

      const label = document.createElement('span');
      label.className = 'leaf-queue-loading-text';
      label.textContent = 'processing...';

      loading.append(spinner, label);
      body.appendChild(loading);
    }

    const totalSize = item.totalSize || 0;
    const loadedSize = item.loadedSize || 0;
    const sizeText = formatBytes(totalSize);

    if (sizeText) {
      const size = document.createElement('div');
      size.className = 'leaf-queue-size';
      size.textContent = loadedSize > 0
        ? `${formatBytes(loadedSize)} / ${sizeText}`
        : `~${sizeText}`;
      body.appendChild(size);
    }

    if (totalSize > 0 && loadedSize > 0) {
      const bar = document.createElement('div');
      bar.className = 'leaf-queue-bar';

      const fill = document.createElement('div');
      fill.className = 'leaf-queue-bar-fill';
      fill.style.width = `${Math.min(100, Math.round((loadedSize / totalSize) * 100))}%`;

      bar.appendChild(fill);
      body.appendChild(bar);
    }

    row.append(thumb, body);
  }

  return row;
}

export function renderQueue() {
  const box = document.querySelector('.leaf-queue');
  const list = box?.querySelector('.leaf-queue-list');
  if (!box || !list) return;

  list.replaceChildren();

  const visible = state.queue.filter(item =>
    (item.status === 'processing' || state.fading.has(item.id)) &&
    (item.thumbnail || (Array.isArray(item.images) && item.images.length))
  );

  box.classList.toggle('is-hidden', visible.length === 0);

  for (const item of visible) {
    list.appendChild(buildRow(item));
  }
}
