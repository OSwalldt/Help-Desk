import { createAttachmentOwnerId, setAttachmentOwner, hasAttachmentsForTicket } from './attachments.js';
import { loadItems, saveItems, createTicketInfo } from './storage.js';

const fields = ['organization', 'clientName', 'lastDigits', 'problem'];
let editingId = null;
let draftId = createAttachmentOwnerId();

const $ = id => document.getElementById(id);
const value = id => $(id).value.trim();

function createNewItem(data, id) {
  return {
    id,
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
  if (item) setAttachmentOwner(item.id);
}

function cancelEdit() {
  setEditMode(null);
  fields.forEach(id => $(id).value = '');
  draftId = createAttachmentOwnerId();
  setAttachmentOwner(draftId);
}

function startEdit(item) {
  fields.forEach(id => $(id).value = item[id] || '');
  $('lastDigits').value = $('lastDigits').value.replace(/\D/g, '').slice(0, 11);
  setEditMode(item);
  $('organization').focus();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

export function initForm(onChange) {
  setAttachmentOwner(draftId);
  $('lastDigits').addEventListener('input', event => {
    event.target.value = event.target.value.replace(/\D/g, '').slice(0, 11);
  });

  $('callForm').addEventListener('submit', async event => {
    event.preventDefault();

    const data = {
      organization: value('organization'),
      clientName: value('clientName'),
      lastDigits: value('lastDigits').replace(/\D/g, '').slice(0, 11),
      problem: value('problem')
    };

    const attachmentOwnerId = editingId || draftId;
    const hasAttachments = await hasAttachmentsForTicket(attachmentOwnerId).catch(() => false);
    if (!data.organization && !data.clientName && !data.lastDigits && !data.problem && !hasAttachments) return;

    const creatingNewRequest = !editingId;
    const items = loadItems();

    if (editingId) {
      const index = items.findIndex(item => item.id === editingId);

      if (index !== -1) {
        items[index] = { ...items[index], ...data };
      } else {
        items.unshift(createNewItem(data, draftId));
      }
    } else {
      items.unshift(createNewItem(data, draftId));
    }

    saveItems(items);
    cancelEdit();
    if (creatingNewRequest) {
      document.dispatchEvent(new Event('helpdesk:show-current-history'));
    }
    onChange();
  });

  $('cancelEdit').addEventListener('click', cancelEdit);

  $('clearForm').addEventListener('click', () => {
    fields.forEach(id => $(id).value = '');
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