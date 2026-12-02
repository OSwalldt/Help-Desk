import { loadItems, saveItems, createTicketInfo } from './storage.js';

const fields = ['organization', 'clientName', 'lastDigits', 'problem'];
let editingId = null;

const $ = id => document.getElementById(id);
const value = id => $(id).value.trim();

function createNewItem(data) {
  return {
    ...data,
    ...createTicketInfo(data.lastDigits),
    completed: false,
    completedAt: null,
    includeTime: false,
    date: new Date().toLocaleString('ru-RU')
  };
}

function setEditMode(item) {
  editingId = item ? item.id : null;
  $('submitButton').textContent = item ? 'Сохранить изменения' : 'Сохранить заявку';
  $('cancelEdit').hidden = !item;
}

function cancelEdit() {
  setEditMode(null);
  fields.forEach(id => $(id).value = '');
}

function startEdit(item) {
  fields.forEach(id => $(id).value = item[id] || '');
  $('lastDigits').value = $('lastDigits').value.replace(/\D/g, '').slice(0, 11);
  setEditMode(item);
  $('organization').focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function initForm(onChange) {
  $('lastDigits').addEventListener('input', event => {
    event.target.value = event.target.value.replace(/\D/g, '').slice(0, 11);
  });

  $('callForm').addEventListener('submit', event => {
    event.preventDefault();

    const data = {
      organization: value('organization'),
      clientName: value('clientName'),
      lastDigits: value('lastDigits').replace(/\D/g, '').slice(0, 11),
      problem: value('problem')
    };

    if (!data.organization && !data.clientName && !data.lastDigits && !data.problem) return;

    const items = loadItems();

    if (editingId) {
      const index = items.findIndex(item => item.id === editingId);

      if (index !== -1) {
        items[index] = { ...items[index], ...data };
      } else {
        items.unshift(createNewItem(data));
      }
    } else {
      items.unshift(createNewItem(data));
    }

    saveItems(items);
    cancelEdit();
    onChange();
  });

  $('cancelEdit').addEventListener('click', cancelEdit);

  $('clearForm').addEventListener('click', () => {
    fields.forEach(id => $(id).value = '');
  });

  $('clearHistory').addEventListener('click', () => {
    $('clearConfirm').hidden = false;
    $('clearHistory').hidden = true;
  });

  $('cancelClearHistory').addEventListener('click', () => {
    $('clearConfirm').hidden = true;
    $('clearHistory').hidden = false;
  });

  $('confirmClearHistory').addEventListener('click', () => {
    saveItems([]);
    // Сохраняем текущие значения формы, но завершаем режим редактирования удалённой заявки.
    setEditMode(null);
    $('clearConfirm').hidden = true;
    $('clearHistory').hidden = false;
    onChange();
  });
}

export function getFieldValue(id) {
  return value(id);
}

export function getFields() {
  return fields;
}

export function initFormEditListener() {
  document.addEventListener('helpdesk:edit-item', event => startEdit(event.detail));
}