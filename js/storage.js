export const STORAGE_KEY = 'call_requests_v2';

export function loadItems() {
  try {
    const items = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(items)) return [];
    let changed = false;
    items.forEach(item => {
      if (!item.id) {
        item.id = 'request-' + Date.now() + '-' + Math.random().toString(16).slice(2);
        changed = true;
      }
      if (typeof item.completed !== 'boolean') {
        item.completed = false;
        changed = true;
      }
      if (typeof item.includeTime !== 'boolean') {
        item.includeTime = false;
        changed = true;
      }
      if (!item.completed && item.includeTime) {
        item.includeTime = false;
        changed = true;
      }
      if (!Object.prototype.hasOwnProperty.call(item, 'completedAt')) {
        item.completedAt = null;
        changed = true;
      }
    });
    if (changed) saveItems(items);
    return items;
  } catch (_) { return []; }
}

export function saveItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}
