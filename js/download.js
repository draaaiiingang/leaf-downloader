import { state } from './state.js';

export async function downloadFromUrl(axios, item, onProgress) {
  let response;

  try {
    response = await axios.get(item.downloadUrl, {
      withCredentials: true,
      responseType: 'blob',
      timeout: 120000,
      validateStatus: () => true,
      onDownloadProgress: event => {
        if (onProgress && event.total) onProgress(event.loaded, event.total);
      }
    });
  } catch (error) {
    throw new Error(error.message || 'Download request failed');
  }

  if (response.status < 200 || response.status >= 300) {
    let message = `HTTP ${response.status}`;
    const contentType = response.headers['content-type'] || '';

    if (response.data instanceof Blob) {
      const text = await response.data.text();

      if (contentType.includes('application/json')) {
        try {
          const parsed = JSON.parse(text);
          message = parsed.error || parsed.message || message;
        } catch {
          message = text || message;
        }
      } else if (text) {
        message = text;
      }
    }

    throw new Error(message);
  }

  const blob = response.data;

  if (!blob || blob.size === 0) {
    throw new Error('The server returned an empty file');
  }

  const disposition = response.headers['content-disposition'] || '';
  const match = disposition.match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
  const filename = match
    ? decodeURIComponent(match[1])
    : item.filename || 'video.mp4';

  saveBlob(blob, filename);
}

export async function downloadDirect(url, filename, onProgress) {
  let response;

  try {
    response = await fetch(url, { mode: 'cors' });
  } catch (error) {
    throw new Error(error.message || 'Download request failed');
  }

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const total = Number(response.headers.get('content-length')) || 0;
  const reader = response.body?.getReader();
  const chunks = [];
  let loaded = 0;

  if (reader) {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      loaded += value.length;
      if (onProgress && total) onProgress(loaded, total);
    }
  }

  const blob = new Blob(chunks);

  if (!blob || blob.size === 0) {
    throw new Error('The server returned an empty file');
  }

  if (onProgress && !total) onProgress(blob.size, blob.size);

  saveBlob(blob, filename);
}

export function openInBrowser(url) {
  window.open(url, '_blank', 'noopener,noreferrer');
}

export function isTwitterMedia(url) {
  try {
    return new URL(url).hostname.toLowerCase().endsWith('twimg.com');
  } catch {
    return false;
  }
}

function saveBlob(blob, filename) {
  const objectUrl = URL.createObjectURL(blob);

  if (state.openInBrowser) {
    window.open(objectUrl, '_blank', 'noopener,noreferrer');
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 30000);
    return;
  }

  const anchor = document.createElement('a');
  anchor.href = objectUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 4000);
}
