import { ENDPOINT, QUEUE_FADE_MS } from './config.js';
import { state, saveQueue } from './state.js';
import { sessionHeaders } from './utils.js';
import { renderQueue } from './queue.js';
import { downloadFromUrl, downloadDirect, openInBrowser, isTwitterMedia } from './download.js';

export async function processQueue(axios) {
  if (state.busy) return;
  const next = state.queue.find(item => item.status === 'queued');
  if (!next) return;

  state.busy = true;
  next.status = 'processing';
  next.totalSize = 0;
  next.loadedSize = 0;
  saveQueue();
  renderQueue();

  try {
    const response = await axios.post(ENDPOINT, {
      url: next.url,
      mode: next.mode,
      quality: next.quality || 'normal'
    }, {
      headers: sessionHeaders(),
      withCredentials: true,
      validateStatus: () => true
    });

    const data = response.data || {};

    if (response.status < 200 || response.status >= 300 || !data.ok) {
      next.status = 'error';
      next.error = data.error || 'error';
    } else {
      const items = data.type === 'carousel' ? data.items : [data];
      const onlyAudio = data.type === 'audio';
      const allImages = items.every(item => item.type === 'image');

      if (next.mode !== 'normal' && onlyAudio) {
        const isSoundcloud = next.url.includes('soundcloud.com');
        next.status = 'error';
        next.error = isSoundcloud && next.mode === 'mute'
          ? "mute mode isn't available for soundcloud files."
          : 'modes are not available for audio';
      } else if (next.mode !== 'normal' && allImages) {
        next.status = 'error';
        next.error = 'audio/mute cannot be used for images.';
      } else {
        if (data.type === 'carousel' && Array.isArray(data.items)) {
          next.images = data.items.filter(i => i.type === 'image').map(i => i.url);
        }
        if (data.thumbnail) {
          next.thumbnail = data.thumbnail;
          next.caption = data.caption || '';
          next.creator = data.creator || '';
        } else if (Array.isArray(next.images) && next.images.length === 1) {
          next.thumbnail = next.images[0];
          next.caption = data.caption || '';
          next.creator = data.creator || '';
        }
        if (Number(data.size) > 0) {
          next.totalSize = Number(data.size);
        }
        renderQueue();

        const tasks = items.map((item, index) => {
          const sourceUrl = item.url;
          const sourceType = item.type;
          const downloadToken = item.downloadToken || data.downloadToken || '';
          const sourceId = item.id || data.id || `${Date.now()}_${index}`;
          const itemMode = sourceType === 'image' || sourceType === 'audio' ? 'normal' : (next.mode || 'normal');
          const quality = sourceType === 'video' && itemMode === 'normal' ? (next.quality || 'normal') : 'normal';
          const ext = sourceType === 'audio' || itemMode === 'audio' ? 'mp3' : (sourceType === 'video' ? 'mp4' : 'jpg');
          const filename = `${sourceId}.${ext}`;

          const onProgress = (loaded, total) => {
            next.totalSize = Math.max(next.totalSize || 0, total);
            next.loadedSize = loaded;
            renderQueue();
          };

          if (state.openInBrowser) {
            const target = isTwitterMedia(sourceUrl) && quality === 'normal'
              ? sourceUrl
              : `${ENDPOINT}?proxy=${encodeURIComponent(sourceUrl)}&type=${encodeURIComponent(sourceType)}&filename=${encodeURIComponent(sourceId)}&mode=${encodeURIComponent(itemMode)}&quality=${encodeURIComponent(quality)}${downloadToken ? `&token=${encodeURIComponent(downloadToken)}` : ''}&open=1`;
            openInBrowser(target);
            return Promise.resolve();
          }

          if (isTwitterMedia(sourceUrl) && itemMode === 'normal' && quality === 'normal') {
            return downloadDirect(sourceUrl, filename, onProgress);
          }

          const downloadUrl = `${ENDPOINT}?proxy=${encodeURIComponent(sourceUrl)}&type=${encodeURIComponent(sourceType)}&filename=${encodeURIComponent(sourceId)}&mode=${encodeURIComponent(itemMode)}&quality=${encodeURIComponent(quality)}${downloadToken ? `&token=${encodeURIComponent(downloadToken)}` : ''}`;
          return downloadFromUrl(axios, { downloadUrl, filename }, onProgress);
        });

        const results = await Promise.allSettled(tasks);
        const failures = results.filter(r => r.status === 'rejected');

        if (failures.length === 0) {
          next.status = 'done';
        } else if (failures.length === results.length) {
          next.status = 'error';
          const first = failures[0].reason;
          next.error = first?.message || 'error';
        } else {
          next.status = 'error';
          next.error = `${results.length - failures.length}/${results.length} downloaded, ${failures.length} failed`;
        }
      }
    }
  } catch (error) {
    next.status = 'error';
    next.error = error.message || 'error';
  } finally {
    state.busy = false;
    state.fading.add(next.id);
    saveQueue();
    renderQueue();
    const fadeMs = state.reduceMotion ? 0 : QUEUE_FADE_MS;
    const remove = () => {
      state.queue = state.queue.filter(item => item.id !== next.id);
      state.fading.delete(next.id);
      saveQueue();
      renderQueue();
      processQueue(axios);
    };
    if (fadeMs === 0) {
      remove();
    } else {
      window.setTimeout(remove, fadeMs);
    }
    processQueue(axios);
  }
}
