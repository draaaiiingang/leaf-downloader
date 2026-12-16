export function installShortcuts() {
  window.addEventListener('keydown', event => {
    const key = (event.key || '').toLowerCase();
    const viewSource = (event.ctrlKey || event.metaKey) && key === 'u';
    const savePage = (event.ctrlKey || event.metaKey) && key === 's';
    if (viewSource || savePage) {
      event.preventDefault();
      event.stopPropagation();
      return false;
    }
  }, true);
}
