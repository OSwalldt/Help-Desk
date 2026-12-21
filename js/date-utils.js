
export function parseCreatedDate(dateText) {
  const match = String(dateText || '').match(/^(\d{1,2})\.(\d{1,2})\.(\d{4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!match) return null;

  const [, day, month, year, hour, minute, second = '0'] = match;

  const date = new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
    Number(hour),
    Number(minute),
    Number(second)
  );

  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatClock(date) {
  return String(date.getHours()).padStart(2, '0') + ':' +
    String(date.getMinutes()).padStart(2, '0');
}

export function formatHistoryMeta(item) {
  const created = parseCreatedDate(item.date);
  const parts = [];

  if (item.ticketNumber) {
    parts.push(item.ticketNumber);
  } else if (item.lastDigits) {
    parts.push(item.lastDigits);
  }

  if (created) {
    parts.push(
      String(created.getDate()).padStart(2, '0') + '.' +
      String(created.getMonth() + 1).padStart(2, '0') + '.' +
      created.getFullYear() + ', ' +
      formatClock(created) + ':' +
      String(created.getSeconds()).padStart(2, '0')
    );
  } else if (item.date) {
    parts.push(item.date);
  }

  let result = parts.join(' · ');

  if (item.includeTime && (item.completed || item.completionPending) && item.completedAt && created) {
    const completedAt = new Date(item.completedAt);

    if (!Number.isNaN(completedAt.getTime())) {
      const elapsed = Math.max(0, completedAt.getTime() - created.getTime());
      const totalMinutes = Math.floor(elapsed / 60000);
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;

      result += ' - ' + formatClock(completedAt) + ' = ' +
        String(hours).padStart(2, '0') + ':' +
        String(minutes).padStart(2, '0');
    }
  }

  return result;
}

export function formatArchiveMeta(item) {
  if (!item.archived || !item.archivedAt) return '';

  const archivedAt = new Date(item.archivedAt);
  if (Number.isNaN(archivedAt.getTime())) return '';

  const archivedDate = String(archivedAt.getDate()).padStart(2, '0') + '.' +
    String(archivedAt.getMonth() + 1).padStart(2, '0') + '.' +
    archivedAt.getFullYear() + ', ' + formatClock(archivedAt);

  return 'В архиве: ' + archivedDate;
}
