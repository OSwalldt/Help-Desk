const DB_NAME = 'workdesk_helpdesk_attachments';
const DB_VERSION = 1;
const STORE_NAME = 'attachments';
const MAX_ATTACHMENT_SIZE = 25 * 1024 * 1024;

let databasePromise = null;
let currentOwnerId = null;
let thumbnailUrls = [];

export function createAttachmentOwnerId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return 'request-' + Date.now() + '-' + Math.random().toString(16).slice(2);
}

function openDatabase() {
  if (databasePromise) return databasePromise;

  const promise = new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('Хранилище вложений недоступно в этом окружении.'));
      return;
    }

    let request;
    try {
      request = window.indexedDB.open(DB_NAME, DB_VERSION);
    } catch (error) {
      reject(error);
      return;
    }

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('ticketId', 'ticketId', { unique: false });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Не удалось открыть хранилище вложений.'));
    request.onblocked = () => reject(new Error('Хранилище вложений занято другим окном приложения.'));
  });

  databasePromise = promise.catch(error => {
    databasePromise = null;
    throw error;
  });
  return databasePromise;
}

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Ошибка чтения вложения.'));
  });
}

export async function getAttachmentsForTicket(ticketId) {
  if (!ticketId) return [];
  const database = await openDatabase();
  const transaction = database.transaction(STORE_NAME, 'readonly');
  const request = transaction.objectStore(STORE_NAME).index('ticketId').getAll(ticketId);
  const records = await requestResult(request);
  return records.sort((first, second) => String(first.createdAt).localeCompare(String(second.createdAt)));
}

export async function hasAttachmentsForTicket(ticketId) {
  const records = await getAttachmentsForTicket(ticketId);
  return records.length > 0;
}

export async function getAttachmentCountsForTickets(ticketIds) {
  const ids = [...new Set((ticketIds || []).filter(Boolean))];
  if (ids.length === 0) return new Map();

  const database = await openDatabase();
  const transaction = database.transaction(STORE_NAME, 'readonly');
  const index = transaction.objectStore(STORE_NAME).index('ticketId');
  const requests = ids.map(ticketId => requestResult(index.count(ticketId)));
  const counts = await Promise.all(requests);

  return new Map(ids.map((ticketId, position) => [ticketId, counts[position]]));
}

async function storeAttachment(ticketId, file) {
  const database = await openDatabase();
  const record = {
    id: createAttachmentOwnerId(),
    ticketId: ticketId,
    name: file.name || ('Вложение ' + new Date().toLocaleString('ru-RU')),
    caption: '',
    mimeType: file.type || 'application/octet-stream',
    size: file.size,
    createdAt: new Date().toISOString(),
    blob: file
  };

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).put(record);
    transaction.oncomplete = () => resolve(record);
    transaction.onerror = () => reject(transaction.error || new Error('Не удалось сохранить вложение.'));
    transaction.onabort = () => reject(transaction.error || new Error('Сохранение вложения отменено.'));
  });
}

async function updateAttachmentCaption(id, caption) {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(id);
    request.onsuccess = () => {
      if (!request.result) return;
      const record = request.result;
      record.caption = caption;
      store.put(record);
    };
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error('Не удалось изменить подпись.'));
    transaction.onabort = () => reject(transaction.error || new Error('Изменение подписи отменено.'));
  });
}

async function deleteAttachment(id) {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).delete(id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error('Не удалось удалить вложение.'));
    transaction.onabort = () => reject(transaction.error || new Error('Удаление вложения отменено.'));
  });
}

export async function deleteAttachmentsForTicket(ticketId) {
  if (!ticketId) return;
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.index('ticketId').getAllKeys(ticketId);
    request.onsuccess = () => request.result.forEach(id => store.delete(id));
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error('Не удалось удалить вложения заявки.'));
    transaction.onabort = () => reject(transaction.error || new Error('Удаление вложений заявки отменено.'));
  });
}

function setStatus(message) {
  const status = document.getElementById('attachmentStatus');
  if (status) status.textContent = message || '';
}

function revokeThumbnailUrls() {
  thumbnailUrls.forEach(url => URL.revokeObjectURL(url));
  thumbnailUrls = [];
}

function createFileMark(mimeType, name) {
  const mark = document.createElement('span');
  mark.className = 'attachment-file-mark';
  if (mimeType === 'application/pdf') mark.textContent = 'PDF';
  else if (mimeType.startsWith('image/')) mark.textContent = 'IMG';
  else {
    const extension = String(name).split('.').pop() || 'FILE';
    mark.textContent = extension.slice(0, 5).toUpperCase();
  }
  return mark;
}

function openAttachmentViewer(attachment) {
  const backdrop = document.createElement('div');
  backdrop.className = 'attachment-viewer-backdrop';

  const dialog = document.createElement('section');
  dialog.className = 'attachment-viewer';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-label', attachment.caption || attachment.name);

  const header = document.createElement('div');
  header.className = 'attachment-viewer-header';

  const title = document.createElement('div');
  title.className = 'attachment-viewer-title';
  title.textContent = attachment.caption || attachment.name;

  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.textContent = 'Закрыть';
  closeButton.addEventListener('click', closeViewer);
  header.append(title, closeButton);

  const body = document.createElement('div');
  body.className = 'attachment-viewer-body';
  const objectUrl = URL.createObjectURL(attachment.blob);

  if (attachment.mimeType.startsWith('image/')) {
    const image = document.createElement('img');
    image.src = objectUrl;
    image.alt = attachment.caption || attachment.name;
    body.appendChild(image);
  } else if (attachment.mimeType === 'application/pdf') {
    const frame = document.createElement('iframe');
    frame.src = objectUrl;
    frame.title = attachment.caption || attachment.name;
    body.appendChild(frame);
  } else {
    const message = document.createElement('p');
    message.className = 'attachment-viewer-message';
    message.textContent = 'Предпросмотр для этого типа файла недоступен. Файл можно скачать.';
    body.appendChild(message);
  }

  const footer = document.createElement('div');
  footer.className = 'attachment-viewer-footer';
  const download = document.createElement('a');
  download.className = 'primary';
  download.href = objectUrl;
  download.download = attachment.name;
  download.textContent = 'Скачать файл';
  footer.appendChild(download);

  function closeViewer() {
    document.removeEventListener('keydown', onKeydown);
    URL.revokeObjectURL(objectUrl);
    backdrop.remove();
  }

  function onKeydown(event) {
    if (event.key === 'Escape') closeViewer();
  }

  backdrop.addEventListener('click', event => {
    if (event.target === backdrop) closeViewer();
  });
  document.addEventListener('keydown', onKeydown);
  dialog.append(header, body, footer);
  backdrop.appendChild(dialog);
  document.body.appendChild(backdrop);
  closeButton.focus();
}

async function renderAttachmentList() {
  const list = document.getElementById('attachmentCarousel');
  const count = document.getElementById('attachmentCount');
  if (!list || !count) return;

  const ownerId = currentOwnerId;
  revokeThumbnailUrls();
  list.replaceChildren();

  if (!ownerId) {
    count.textContent = '0';
    return;
  }

  try {
    const records = await getAttachmentsForTicket(ownerId);
    if (ownerId !== currentOwnerId) return;

    count.textContent = String(records.length);
    if (records.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'attachment-empty';
      empty.textContent = 'Вложений пока нет. Нажмите «Добавить» или вставьте изображение через Ctrl+V в поле «Суть проблемы».';
      list.appendChild(empty);
      return;
    }

    records.forEach(record => {
      const item = document.createElement('article');
      item.className = 'attachment-item';
      item.setAttribute('role', 'listitem');

      const preview = document.createElement('button');
      preview.type = 'button';
      preview.className = 'attachment-preview-button';
      preview.title = 'Просмотреть вложение';
      preview.setAttribute('aria-label', 'Просмотреть: ' + (record.caption || record.name));

      if (record.mimeType.startsWith('image/')) {
        const image = document.createElement('img');
        const url = URL.createObjectURL(record.blob);
        thumbnailUrls.push(url);
        image.src = url;
        image.alt = '';
        preview.appendChild(image);
      } else {
        preview.appendChild(createFileMark(record.mimeType, record.name));
      }
      preview.addEventListener('click', () => openAttachmentViewer(record));

      const details = document.createElement('div');
      details.className = 'attachment-details';

      const name = document.createElement('div');
      name.className = 'attachment-name';
      name.textContent = record.caption || record.name;
      name.title = record.caption ? record.name : record.caption;

      const actions = document.createElement('div');
      actions.className = 'attachment-actions';

      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'attachment-action';
      edit.textContent = 'Изменить';
      edit.title = 'Изменить подпись вложения';
      edit.addEventListener('click', async () => {
        const caption = window.prompt('Подпись вложения. Оставьте поле пустым, чтобы показывалось имя файла.', record.caption || '');
        if (caption === null) return;
        try {
          await updateAttachmentCaption(record.id, caption.trim());
          if (ownerId === currentOwnerId) await renderAttachmentList();
        } catch (error) {
          setStatus(error.message || 'Не удалось изменить подпись вложения.');
        }
      });

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'attachment-action';
      remove.textContent = 'Удалить';
      remove.title = 'Удалить вложение';
      remove.addEventListener('click', async () => {
        if (!window.confirm('Удалить вложение «' + (record.caption || record.name) + '»?')) return;
        try {
          await deleteAttachment(record.id);
          if (ownerId === currentOwnerId) await renderAttachmentList();
        } catch (error) {
          setStatus(error.message || 'Не удалось удалить вложение.');
        }
      });

      actions.append(edit, remove);
      details.append(name, actions);
      item.append(preview, details);
      list.appendChild(item);
    });
  } catch (error) {
    count.textContent = '0';
    const message = document.createElement('div');
    message.className = 'attachment-empty';
    message.textContent = error.message || 'Не удалось загрузить вложения.';
    list.appendChild(message);
  }
}

export function setAttachmentOwner(ticketId) {
  currentOwnerId = ticketId || null;
  setStatus('');
  renderAttachmentList();
}

async function addFiles(files) {
  if (!currentOwnerId) {
    setStatus('Сначала откройте форму новой заявки или редактирование существующей.');
    return;
  }

  const ownerId = currentOwnerId;
  const selected = Array.from(files || []);
  if (!selected.length) return;

  let added = 0;
  const rejected = [];

  for (const file of selected) {
    if (!file || file.size === 0) {
      rejected.push(file && file.name ? file.name + ': пустой файл' : 'Пустой файл');
      continue;
    }
    if (file.size > MAX_ATTACHMENT_SIZE) {
      rejected.push((file.name || 'Файл') + ': размер больше 25 МБ');
      continue;
    }
    try {
      await storeAttachment(ownerId, file);
      added += 1;
    } catch (error) {
      rejected.push((file.name || 'Файл') + ': ' + (error.message || 'ошибка сохранения'));
    }
  }

  if (ownerId === currentOwnerId) {
    await renderAttachmentList();
    const messages = [];
    if (added) messages.push('Добавлено вложений: ' + added + '.');
    if (rejected.length) messages.push('Не добавлено: ' + rejected.join('; '));
    setStatus(messages.join(' '));
  }
}

export function initAttachments() {
  const addButton = document.getElementById('addAttachmentsButton');
  const fileInput = document.getElementById('attachmentFileInput');
  const problem = document.getElementById('problem');

  if (addButton && fileInput) {
    addButton.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async () => {
      await addFiles(fileInput.files);
      fileInput.value = '';
    });
  }

  if (problem) {
    problem.addEventListener('paste', event => {
      const clipboardItems = Array.from(event.clipboardData && event.clipboardData.items || []);
      const images = clipboardItems
        .filter(item => item.kind === 'file' && item.type.startsWith('image/'))
        .map(item => item.getAsFile())
        .filter(Boolean);

      if (images.length === 0) return;
      event.preventDefault();
      addFiles(images);
    });
  }
}
