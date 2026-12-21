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
const restoreIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"></path><path d="M3 3v5h5"></path><path d="M12 7v5l3 2"></path></svg>';
const waitingIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M10 9v6"></path><path d="M14 9v6"></path></svg>';
const clockIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v3"></path><path d="M16 2v3"></path><rect x="3" y="4" width="18" height="17" rx="2"></rect><path d="M3 10h18"></path><circle cx="17" cy="16" r="4"></circle><path d="M17 14.5v1.7l1 0.8"></path></svg>';


function openWaitingDialog(item, startEdit) {
  const wasWaiting = !!item.waiting;
  const backdrop = document.createElement('div');
  backdrop.className = 'waiting-dialog-backdrop';

  const dialog = document.createElement('section');
  dialog.className = 'waiting-dialog';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'waitingDialogTitle');

  const heading = document.createElement('h2');
  heading.id = 'waitingDialogTitle';
  heading.textContent = 'Ожидание';

  const description = document.createElement('p');
  description.className = 'waiting-dialog-description';
  description.textContent = wasWaiting
    ? 'Можно изменить причину ожидания или отменить ожидание.'
    : 'Укажите причину ожидания, чтобы перенести заявку в соответствующую колонку.';

  const label = document.createElement('label');
  label.className = 'waiting-dialog-label';
  label.textContent = 'Причина ожидания';

  const reasonInput = document.createElement('textarea');
  reasonInput.className = 'waiting-dialog-input';
  reasonInput.rows = 4;
  reasonInput.value = item.waitingReason || '';
  reasonInput.placeholder = 'Укажите причину ожидания';
  reasonInput.setAttribute('aria-label', 'Причина ожидания');

  const error = document.createElement('div');
  error.className = 'waiting-dialog-error';
  error.setAttribute('aria-live', 'polite');

  const actions = document.createElement('div');
  actions.className = 'waiting-dialog-actions';

  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.textContent = wasWaiting ? 'Закрыть' : 'Отмена';

  const saveButton = document.createElement('button');
  saveButton.type = 'button';
  saveButton.className = 'primary';
  saveButton.textContent = wasWaiting ? 'Сохранить' : 'Перевести в ожидание';

  function closeDialog() {
    document.removeEventListener('keydown', handleKeydown);
    backdrop.remove();
  }

  function handleKeydown(event) {
    if (event.key === 'Escape') closeDialog();
  }

  closeButton.addEventListener('click', closeDialog);

  saveButton.addEventListener('click', () => {
    const reason = reasonInput.value.trim();
    if (!reason) {
      error.textContent = 'Укажите причину ожидания.';
      reasonInput.focus();
      return;
    }

    const current = loadItems();
    const target = current.find(entry => entry.id === item.id);
    if (!target) {
      closeDialog();
      return;
    }

    target.waiting = true;
    target.waitingReason = reason;
    target.completed = false;
    target.completionPending = false;
    target.completedAt = null;
    target.includeTime = false;

    saveItems(current);
    closeDialog();
    renderHistory(startEdit);
  });

  if (wasWaiting) {
    const cancelWaitingButton = document.createElement('button');
    cancelWaitingButton.type = 'button';
    cancelWaitingButton.className = 'waiting-dialog-cancel';
    cancelWaitingButton.textContent = 'Отменить ожидание';
    cancelWaitingButton.addEventListener('click', () => {
      const current = loadItems();
      const target = current.find(entry => entry.id === item.id);
      if (!target) {
        closeDialog();
        return;
      }

      target.waiting = false;
      target.waitingReason = '';
      saveItems(current);
      closeDialog();
      renderHistory(startEdit);
    });
    actions.appendChild(cancelWaitingButton);
  }

  actions.append(closeButton, saveButton);
  label.appendChild(reasonInput);
  dialog.append(heading, description, label, error, actions);
  backdrop.appendChild(dialog);

  backdrop.addEventListener('click', event => {
    if (event.target === backdrop) closeDialog();
  });

  document.addEventListener('keydown', handleKeydown);
  document.body.appendChild(backdrop);
  reasonInput.focus();
}

const statuses = [
  { status: 'inProgress', countId: 'countInProgress', hostId: 'historyInProgress', empty: 'Заявок в работе пока нет.' },
  { status: 'waiting', countId: 'countWaiting', hostId: 'historyWaiting', empty: 'Заявок в ожидании пока нет.' },
  { status: 'completed', countId: 'countCompleted', hostId: 'historyCompleted', empty: 'Выполненных заявок пока нет.' }
];

function getItemStatus(item) {
  if (item.completed) return 'completed';
  if (item.waiting) return 'waiting';
  return 'inProgress';
}

function updateColumnCounts(items) {
  const counts = { inProgress: 0, waiting: 0, completed: 0 };

  items.forEach(item => {
    counts[getItemStatus(item)]++;
  });

  statuses.forEach(status => {
    const counter = document.getElementById(status.countId);
    if (counter) counter.textContent = counts[status.status];
  });

}

let currentStartEdit = null;
let showingArchive = false;
let historyNotice = '';

document.addEventListener('helpdesk:show-current-history', () => {
  showingArchive = false;
  historyNotice = '';
});

function createToolbarButton(label, className, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

function showPhoneCopyEffect(button) {
  button.querySelector('.copy-success-effect')?.remove();

  const effect = document.createElement('span');
  effect.className = 'copy-success-effect';
  effect.setAttribute('aria-hidden', 'true');

  const check = document.createElement('span');
  check.className = 'copy-success-check';
  check.textContent = '✓';
  const randomBetween = (min, max) => min + Math.random() * (max - min);
  check.style.setProperty('--launch-angle', `${randomBetween(-9, 9).toFixed(1)}deg`);
  effect.appendChild(check);

  const particleDirections = [
    [0, -18], [13, -13], [19, 0], [13, 13],
    [0, 18], [-13, 13], [-19, 0], [-13, -13]
  ];
  const fireworkColors = [
    '#65B8FF', '#4D91FF', '#78A9FF', '#F6C85F',
    '#FFD978', '#EFC15A', '#FFFFFF', '#55D6E8'
  ];
  const burstRotation = randomBetween(-0.22, 0.22);
  let pendingAnimations = particleDirections.length + 1;

  particleDirections.forEach(([baseX, baseY]) => {
    const particle = document.createElement('span');
    const angle = Math.atan2(baseY, baseX) + burstRotation + randomBetween(-0.28, 0.28);
    const distance = Math.hypot(baseX, baseY) * randomBetween(0.76, 1.3);
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;

    particle.className = 'copy-burst-particle';
    particle.style.setProperty('--particle-x', `${x.toFixed(1)}px`);
    particle.style.setProperty('--particle-y', `${y.toFixed(1)}px`);
    particle.style.setProperty('--particle-color', fireworkColors[Math.floor(Math.random() * fireworkColors.length)]);
    particle.style.setProperty('--particle-size', `${randomBetween(5.5, 8).toFixed(1)}px`);
    particle.style.setProperty('--particle-duration', `${randomBetween(750, 1050).toFixed(0)}ms`);
    particle.style.setProperty('--particle-delay', `${randomBetween(390, 430).toFixed(0)}ms`);
    effect.appendChild(particle);
  });

  effect.addEventListener('animationend', event => {
    if (event.target === effect) return;
    pendingAnimations -= 1;
    if (pendingAnimations === 0) effect.remove();
  });

  button.appendChild(effect);
}

function createHistoryCard(item, startEdit) {
  const card = document.createElement('div');
  card.className = 'history-item';

  if (item.completed) card.classList.add('completed');

  const toggles = document.createElement('div');
  toggles.className = 'history-toggles';

  const completionRow = document.createElement('div');
  completionRow.className = 'history-toggle-row';

  const waitingButton = createIconButton(
    'history-time-button history-waiting-button' + (item.waiting ? ' active' : ''),
    'Ожидание\n' + (item.waitingReason || 'Причина не указана'),
    waitingIcon,
    () => openWaitingDialog(item, startEdit)
  );

  waitingButton.setAttribute('aria-pressed', String(!!item.waiting));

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

    if (completion.checked) {
      target.completed = true;
      target.completionPending = false;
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
  if (!item.completed) completionRow.appendChild(waitingButton);
  completionRow.appendChild(completionLabel);

  const isCompleted = !!item.completed;
  const timeButton = createIconButton(
    'history-time-button history-duration-button' + (item.includeTime ? ' active' : ''),
    'Учитывать время в отчёте',
    clockIcon,
    () => {
      const current = loadItems();
      const target = current.find(entry => entry.id === item.id);
      if (!target || !target.completed) return;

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
  content.appendChild(document.createTextNode(
    'Организация: ' + (item.organization || '') +
    '\nИмя: ' + (item.clientName || '') +
    '\nНомер: '
  ));

  if (item.lastDigits) {
    const phoneButton = document.createElement('button');
    phoneButton.type = 'button';
    phoneButton.className = 'history-phone-copy';
    phoneButton.textContent = item.lastDigits;
    phoneButton.title = 'Нажмите, чтобы скопировать номер';
    phoneButton.setAttribute('aria-label', 'Скопировать номер ' + item.lastDigits);
    phoneButton.addEventListener('click', async () => {
      await copyText(item.lastDigits);
      showPhoneCopyEffect(phoneButton);
    });
    content.appendChild(phoneButton);
  }

  content.appendChild(document.createTextNode(
    '\nСуть проблемы: ' + (item.problem || '')
  ));

  const actions = document.createElement('div');
  actions.className = 'history-actions';

  const edit = createIconButton('history-action-button', 'Редактировать', editIcon, () => startEdit(item));
  const copy = createIconButton('history-action-button', 'Копировать заявку', copyIcon, () => copyText(formatItem(item)));

  if (item.archived) {
    const restore = createIconButton(
      'history-action-button history-action-restore',
      'Вернуть из архива',
      restoreIcon,
      () => {
        const current = loadItems();
        const target = current.find(entry => entry.id === item.id);
        if (!target || !target.archived) return;

        target.archived = false;
        target.archivedAt = null;
        saveItems(current);
        historyNotice = 'Заявка возвращена в текущую историю.';
        renderHistory(startEdit);
      }
    );
    actions.appendChild(restore);
  }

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
  return card;
}

export function renderHistory(startEdit) {
  currentStartEdit = startEdit;
  const items = loadItems();

  // Переводим заявки, оставшиеся в старом отложенном состоянии, в обычный статус «Выполнено».
  let migrated = false;
  items.forEach(item => {
    if (!item.completionPending) return;
    item.completed = true;
    item.completionPending = false;
    item.waiting = false;
    migrated = true;
  });
  if (migrated) saveItems(items);

  const activeItems = items.filter(item => !item.archived);
  const archivedItems = items.filter(item => item.archived);
  if (showingArchive && archivedItems.length === 0) showingArchive = false;

  const visibleItems = showingArchive ? archivedItems : activeItems;
  const title = document.getElementById('historyTitle');
  if (title) title.textContent = showingArchive ? 'Архив заявок' : 'История заявок';

  const toolbar = document.querySelector('.history-toolbar');
  if (toolbar) {
    toolbar.replaceChildren();

    if (showingArchive) {
      toolbar.appendChild(createToolbarButton(
        `Текущие заявки (${activeItems.length})`,
        'history-toolbar-button',
        () => {
          showingArchive = false;
          historyNotice = '';
          renderHistory(currentStartEdit);
        }
      ));

      if (archivedItems.length > 0) {
        toolbar.appendChild(createToolbarButton(
          `Вернуть все из архива (${archivedItems.length})`,
          'history-toolbar-button primary',
          () => {
            const current = loadItems();
            let restored = 0;
            current.forEach(item => {
              if (!item.archived) return;
              item.archived = false;
              item.archivedAt = null;
              restored += 1;
            });
            if (restored === 0) return;
            saveItems(current);
            showingArchive = false;
            historyNotice = `В текущую историю возвращено заявок: ${restored}.`;
            renderHistory(currentStartEdit);
          }
        ));
      }
    } else {
      const archiveAllButton = createToolbarButton(
        `Архивировать все заявки (${activeItems.length})`,
        'history-toolbar-button primary',
        () => {
          const current = loadItems();
          const archivedAt = new Date().toISOString();
          let archived = 0;
          current.forEach(item => {
            if (item.archived) return;
            item.archived = true;
            item.archivedAt = archivedAt;
            archived += 1;
          });
          if (archived === 0) return;
          saveItems(current);
          historyNotice = `В архив перемещено заявок: ${archived}.`;
          renderHistory(currentStartEdit);
        }
      );
      archiveAllButton.disabled = activeItems.length === 0;
      toolbar.appendChild(archiveAllButton);

      toolbar.appendChild(createToolbarButton(
        `Архив (${archivedItems.length})`,
        'history-toolbar-button',
        () => {
          showingArchive = true;
          historyNotice = '';
          renderHistory(currentStartEdit);
        }
      ));
    }
  }

  const notice = document.getElementById('historyNotice');
  if (notice) notice.textContent = historyNotice;
  updateColumnCounts(visibleItems);

  statuses.forEach(status => {
    const host = document.getElementById(status.hostId);
    if (!host) return;
    host.innerHTML = '';
    const filteredItems = visibleItems.filter(item => getItemStatus(item) === status.status);

    if (!filteredItems.length) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = showingArchive
        ? 'В архиве пока нет заявок с этим статусом.'
        : status.empty;
      host.appendChild(empty);
      return;
    }

    // Новые заявки находятся в начале массива, поэтому порядок отображения — от новых к старым.
    filteredItems.forEach(item => host.appendChild(createHistoryCard(item, startEdit)));
  });
}
