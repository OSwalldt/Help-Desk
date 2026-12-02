
import { loadItems, saveItems } from './storage.js';
import { copyText } from './clipboard.js';
import { formatHistoryMeta } from './date-utils.js';

let activeStatus = 'inProgress';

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

const waitingIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>';

const clockIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>';

// Круговая иконка обновления с симметричными V-образными наконечниками.
const refreshIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6.2 6.2A8.2 8.2 0 0 1 18 12"></path><path d="m14.8 9.2 3.2 2.8-3.2 2.8"></path><path d="M17.8 17.8A8.2 8.2 0 0 1 6 12"></path><path d="m9.2 9.2-3.2 2.8 3.2 2.8"></path></svg>';

const statusTabs = [
  { status: 'inProgress', id: 'tabInProgress', countId: 'countInProgress' },
  { status: 'waiting', id: 'tabWaiting', countId: 'countWaiting' },
  { status: 'completed', id: 'tabCompleted', countId: 'countCompleted' }
];

function getItemStatus(item) {
  if (item.completed) return 'completed';
  if (item.waiting) return 'waiting';
  return 'inProgress';
}

function ensureHistoryToolbar() {
  const tabs = document.querySelector('.history-tabs');

  if (!tabs) return null;

  let toolbar = document.querySelector('.history-toolbar');

  if (!toolbar) {
    toolbar = document.createElement('div');
    toolbar.className = 'history-toolbar';

    tabs.parentNode.insertBefore(toolbar, tabs);
    toolbar.appendChild(tabs);
  }

  let refreshButton = document.getElementById('refreshHistory');

  if (!refreshButton) {
    refreshButton = createIconButton(
      'refresh-history-button',
      'Обновить заявки',
      refreshIcon,
      () => {
        const current = loadItems();
        let changed = false;

        current.forEach(item => {
          if (!item.completionPending) return;

          item.completed = true;
          item.completionPending = false;
          item.waiting = false;

          changed = true;
        });

        if (!changed) return;

        saveItems(current);
        renderHistory(currentStartEdit);
      }
    );

    refreshButton.id = 'refreshHistory';
    toolbar.appendChild(refreshButton);
  }

  return refreshButton;
}

function updateTabs(items, host) {
  const counts = {
    inProgress: 0,
    waiting: 0,
    completed: 0
  };

  items.forEach(item => {
    counts[getItemStatus(item)]++;
  });

  statusTabs.forEach(tab => {
    const button = document.getElementById(tab.id);
    const counter = document.getElementById(tab.countId);

    if (!button || !counter) return;

    counter.textContent = counts[tab.status];

    const active = activeStatus === tab.status;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));

    button.onclick = () => {
      activeStatus = tab.status;
      renderHistory(currentStartEdit);
    };
  });

  const activeTab = statusTabs.find(tab => tab.status === activeStatus);

  if (activeTab) {
    host.setAttribute('aria-labelledby', activeTab.id);
  }

  const refreshButton = ensureHistoryToolbar();

  if (refreshButton) {
    refreshButton.disabled = !items.some(item => item.completionPending);
  }
}

let currentStartEdit = null;

export function renderHistory(startEdit) {
  currentStartEdit = startEdit;

  const host = document.getElementById('history');
  const items = loadItems();

  host.innerHTML = '';

  document.getElementById('clearHistory').disabled = items.length === 0;

  updateTabs(items, host);

  const filteredItems = items.filter(
    item => getItemStatus(item) === activeStatus
  );

  if (!filteredItems.length) {
    const empty = document.createElement('div');
    empty.className = 'empty';

    const messages = {
      inProgress: 'Заявок в работе пока нет.',
      waiting: 'Заявок в ожидании пока нет.',
      completed: 'Выполненных заявок пока нет.'
    };

    empty.textContent = messages[activeStatus];
    host.appendChild(empty);
    return;
  }

  filteredItems.forEach(item => {
    const card = document.createElement('div');

    card.className = 'history-item';

    if (item.completed) {
      card.classList.add('completed');
    }

    if (item.completionPending) {
      card.classList.add('completion-pending');
    }

    const toggles = document.createElement('div');
    toggles.className = 'history-toggles';

    const completionRow = document.createElement('div');
    completionRow.className = 'history-toggle-row';

    const waitingButton = createIconButton(
      'history-time-button' + (item.waiting ? ' active' : ''),
      'Ожидание',
      waitingIcon,
      () => {
        const current = loadItems();
        const target = current.find(entry => entry.id === item.id);

        if (!target) return;

        target.waiting = !target.waiting;

        if (target.waiting) {
          target.completed = false;
          target.completionPending = false;
          target.completedAt = null;
          target.includeTime = false;
        }

        saveItems(current);
        renderHistory(startEdit);
      }
    );

    waitingButton.setAttribute('aria-pressed', String(!!item.waiting));

    const completionLabel = document.createElement('label');
    completionLabel.className = 'history-toggle';

    const completion = document.createElement('input');
    completion.type = 'checkbox';
    completion.checked = !!item.completed || !!item.completionPending;
    completion.setAttribute('aria-label', 'Заявка выполнена');

    completion.addEventListener('change', () => {
      const current = loadItems();
      const target = current.find(entry => entry.id === item.id);

      if (!target) return;

      if (completion.checked) {
        target.completionPending = true;
        target.completedAt = new Date().toISOString();
        target.waiting = false;
      } else {
        target.completed = false;
        target.completionPending = false;
        target.completedAt = null;
        target.includeTime = false;
      }

      saveItems(current);
      renderHistory(startEdit);
    });

    const completionText = document.createElement('span');
    completionText.textContent = 'Выполнено';

    completionLabel.append(completion, completionText);

    completionRow.append(waitingButton, completionLabel);

    const isCompleted = !!item.completed || !!item.completionPending;

    const timeButton = createIconButton(
      'history-time-button' + (item.includeTime ? ' active' : ''),
      'Учитывать время в отчёте',
      clockIcon,
      () => {
        const current = loadItems();
        const target = current.find(entry => entry.id === item.id);

        if (!target || (!target.completed && !target.completionPending)) {
          return;
        }

        target.includeTime = !target.includeTime;

        saveItems(current);
        renderHistory(startEdit);
      }
    );

    timeButton.setAttribute('aria-pressed', String(!!item.includeTime));

    if (!isCompleted) {
      timeButton.disabled = true;
      timeButton.style.visibility = 'hidden';
      timeButton.tabIndex = -1;
      timeButton.setAttribute('aria-hidden', 'true');
    }

    completionRow.appendChild(timeButton);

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
        const index = current.findIndex(entry => entry.id === item.id);

        if (index === -1) return;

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
