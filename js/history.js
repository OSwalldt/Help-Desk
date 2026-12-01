
import { loadItems, saveItems } from './storage.js';
import { copyText } from './clipboard.js';
import { formatHistoryMeta } from './date-utils.js';

function formatItem(item) {
  return [
    'Организация: ' + (item.organization || ''),
    'Имя: ' + (item.clientName || ''),
    'Номер: ' + (item.lastDigits || ''),
    'Суть проблемы: ' + (item.problem || '')
  ].join('\n');
}

function createIconButton(className, title, svg, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.title = title;
  button.setAttribute('aria-label', title);
  button.innerHTML = svg;
  button.addEventListener('click', onClick);
  return button;
}

const editIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"></path></svg>';

const copyIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"></rect><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"></path></svg>';

const deleteIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="m19 6-1 14H6L5 6"></path><path d="M10 11v5"></path><path d="M14 11v5"></path></svg>';

export function renderHistory(startEdit) {
  const host = document.getElementById('history');
  const items = loadItems();
  host.innerHTML = '';
  document.getElementById('clearHistory').disabled = items.length === 0;

  if (!items.length) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = 'Сохранённых заявок пока нет.';
    host.appendChild(empty);
    return;
  }

  items.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'history-item' + (item.completed ? ' completed' : '');

    const toggles = document.createElement('div');
    toggles.className = 'history-toggles';

    const completionLabel = document.createElement('label');
    completionLabel.className = 'history-toggle';

    const completion = document.createElement('input');
    completion.type = 'checkbox';
    completion.checked = !!item.completed;
    completion.setAttribute('aria-label', 'Заявка выполнена');
    completion.addEventListener('change', () => {
      const current = loadItems();
      const target = current.find(entry => entry.id === item.id);
      if (!target) return;

      target.completed = completion.checked;
      target.completedAt = completion.checked ? new Date().toISOString() : null;

      if (!completion.checked) target.includeTime = false;

      saveItems(current);
      renderHistory(startEdit);
    });

    const completionText = document.createElement('span');
    completionText.textContent = 'Выполнено';
    completionLabel.append(completion, completionText);

    const completionRow = document.createElement('div');
    completionRow.className = 'history-toggle-row';
    completionRow.appendChild(completionLabel);

    if (item.completed) {
      const timeButton = document.createElement('button');
      timeButton.type = 'button';
      timeButton.className = 'history-time-button' + (item.includeTime ? ' active' : '');
      timeButton.title = 'Учесть время';
      timeButton.setAttribute('aria-label', 'Учесть время');
      timeButton.setAttribute('aria-pressed', String(!!item.includeTime));
      timeButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>';

      timeButton.addEventListener('click', () => {
        const current = loadItems();
        const target = current.find(entry => entry.id === item.id);
        if (!target || !target.completed) return;

        target.includeTime = !target.includeTime;
        saveItems(current);
        renderHistory(startEdit);
      });

      completionRow.appendChild(timeButton);
    }

    toggles.appendChild(completionRow);

    const meta = document.createElement('div');
    meta.className = 'history-meta';
    meta.textContent = formatHistoryMeta(item);

    const content = document.createElement('div');
    content.className = 'history-text';
    content.textContent = formatItem(item);

    const actions = document.createElement('div');
    actions.className = 'history-actions';

    const edit = createIconButton(
      'history-action-button',
      'Редактировать',
      editIcon,
      () => startEdit(item)
    );

    const copy = createIconButton(
      'history-action-button',
      'Копировать заявку',
      copyIcon,
      () => copyText(formatItem(item))
    );

    const remove = createIconButton(
      'history-action-button history-action-delete',
      'Удалить',
      deleteIcon,
      () => {
        const current = loadItems();
        current.splice(index, 1);
        saveItems(current);
        renderHistory(startEdit);
      }
    );

    actions.append(edit, copy, remove);
    card.append(toggles, meta, content, actions);
    host.appendChild(card);
  });
}
