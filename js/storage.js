
export const STORAGE_KEY = 'call_requests_v2';
const COUNTERS_KEY = 'help_desk_ticket_counters_v1';

function loadCounters() {
  try {
    const counters = JSON.parse(localStorage.getItem(COUNTERS_KEY) || '{}');
    return counters && typeof counters === 'object' && !Array.isArray(counters)
      ? counters
      : {};
  } catch (_) {
    return {};
  }
}

function saveCounters(counters) {
  localStorage.setItem(COUNTERS_KEY, JSON.stringify(counters));
}

// Выдаёт следующий номер для конкретного номера телефона.
export function createTicketInfo(lastDigits) {
  const phone = String(lastDigits || '').trim();
  const counters = loadCounters();

  const sequence = (Number(counters[phone]) || 0) + 1;
  counters[phone] = sequence;

  saveCounters(counters);

  return {
    ticketPhone: phone,
    ticketSequence: sequence,
    ticketNumber: `${phone || '0000'}-${String(sequence).padStart(5, '0')}`
  };
}

export function loadItems() {
  try {
    const items = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(items)) return [];

    const counters = loadCounters();
    let changed = false;
    let countersChanged = false;

    items.forEach(item => {
      if (!item.id) {
        item.id = 'request-' + Date.now() + '-' + Math.random().toString(16).slice(2);
        changed = true;
      }

      if (typeof item.completed !== 'boolean') {
        item.completed = false;
        changed = true;
      }

      if (typeof item.archived !== 'boolean') {
        item.archived = false;
        changed = true;
      }

      if (!Object.prototype.hasOwnProperty.call(item, 'archivedAt')) {
        item.archivedAt = null;
        changed = true;
      }

      if (typeof item.includeTime !== 'boolean') {
        item.includeTime = false;
        changed = true;
      }

      if (!item.completed && !item.completionPending && item.includeTime) {
        item.includeTime = false;
        changed = true;
      }

      if (!Object.prototype.hasOwnProperty.call(item, 'completedAt')) {
        item.completedAt = null;
        changed = true;
      }
    });

    // Старые заявки нумеруются от самых ранних к новым.
    [...items].reverse().forEach(item => {
      const phone = String(item.ticketPhone ?? item.lastDigits ?? '').trim();

      if (!item.ticketNumber) {
        const sequence = (Number(counters[phone]) || 0) + 1;

        counters[phone] = sequence;
        countersChanged = true;

        item.ticketPhone = phone;
        item.ticketSequence = sequence;
        item.ticketNumber = `${phone || '0000'}-${String(sequence).padStart(5, '0')}`;

        changed = true;
      } else {
        const match = String(item.ticketNumber).match(/-(\d+)$/);
        const sequence = Number(item.ticketSequence) || (match ? Number(match[1]) : 0);

        if (!item.ticketPhone) {
          item.ticketPhone = phone;
          changed = true;
        }

        if (!item.ticketSequence && sequence) {
          item.ticketSequence = sequence;
          changed = true;
        }

        if (sequence > (Number(counters[phone]) || 0)) {
          counters[phone] = sequence;
          countersChanged = true;
        }
      }
    });

    if (countersChanged) saveCounters(counters);
    if (changed) saveItems(items);

    return items;
  } catch (_) {
    return [];
  }
}

export function saveItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}
