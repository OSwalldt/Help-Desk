const $ = id => document.getElementById(id);
const STORAGE_KEY = 'helpdesk_worklog_entries_v1';
const isTauri = Boolean(window.__TAURI_INTERNALS__);
let invoke = null;
let activeEntry = null;
let todayEntries = [];
let reminderVisible = false;

const tauriApiReady = isTauri
  ? import('@tauri-apps/api/core')
      .then(module => { invoke = module.invoke; })
      .catch(error => {
        console.error('Не удалось подключить Tauri API:', error);
        throw error;
      })
  : Promise.resolve();

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit'
  });
}

function formatDuration(milliseconds) {
  const totalMinutes = Math.max(0, Math.floor(milliseconds / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return hours ? `${hours} ч ${String(minutes).padStart(2, '0')} мин` : `${minutes} мин`;
}

function showError(message) {
  $('worklogError').textContent = message;
  $('worklogError').hidden = !message;
}

function readEntries() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(value) ? value : [];
  } catch (error) {
    console.error('Не удалось прочитать локальные записи WorkLog:', error);
    return [];
  }
}

function writeEntries(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function browserGetActive() {
  return readEntries().find(entry => !entry.endedAtMs) || null;
}

function browserStartActivity(category, description) {
  const entries = readEntries();
  const now = Date.now();
  entries.forEach(entry => {
    if (!entry.endedAtMs) entry.endedAtMs = now;
  });
  const entry = {
    id: crypto.randomUUID ? crypto.randomUUID() : `entry-${now}-${Math.random().toString(16).slice(2)}`,
    source: 'worklog',
    category: category.trim(),
    description: description.trim(),
    startedAtMs: now,
    endedAtMs: null,
    lastPromptMs: now,
    createdAtMs: now
  };
  entries.push(entry);
  writeEntries(entries);
  return entry;
}

function browserFinishActivity() {
  const entries = readEntries();
  const entry = entries.find(item => !item.endedAtMs);
  if (!entry) return null;
  entry.endedAtMs = Date.now();
  writeEntries(entries);
  return entry;
}

function browserAcknowledgeActivity() {
  const entries = readEntries();
  const entry = entries.find(item => !item.endedAtMs);
  if (entry) {
    entry.lastPromptMs = Date.now();
    writeEntries(entries);
  }
}

function browserUpdateDescription(description) {
  const entries = readEntries();
  const entry = entries.find(item => !item.endedAtMs);
  if (entry) {
    entry.description = description.trim();
    writeEntries(entries);
  }
}

function localDayStart(timestamp = Date.now()) {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

async function backendGetActive() {
  if (!isTauri) return browserGetActive();
  await tauriApiReady;
  return invoke('get_active_activity');
}

async function backendGetToday() {
  if (isTauri) {
    await tauriApiReady;
    return invoke('get_today_entries');
  }
  const start = localDayStart();
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  return readEntries()
    .filter(entry => entry.startedAtMs >= start && entry.startedAtMs < end.getTime())
    .sort((a, b) => b.startedAtMs - a.startedAtMs);
}

async function backendStart(category, description) {
  if (!isTauri) return browserStartActivity(category, description);
  await tauriApiReady;
  return invoke('start_activity', { category, description });
}

async function backendFinish() {
  if (!isTauri) return browserFinishActivity();
  await tauriApiReady;
  return invoke('finish_activity');
}

async function backendAcknowledge() {
  if (!isTauri) return browserAcknowledgeActivity();
  await tauriApiReady;
  return invoke('acknowledge_activity');
}

async function backendUpdateDescription(description) {
  if (!isTauri) return browserUpdateDescription(description);
  await tauriApiReady;
  return invoke('update_active_description', { description });
}

function renderActive() {
  const host = $('activeActivity');
  const duration = $('activeDuration');
  const finishButton = $('finishActivityButton');

  if (!activeEntry) {
    host.classList.add('empty-active');
    host.querySelector('.active-activity-copy').innerHTML =
      '<strong>Деятельность не выбрана</strong><span>Выбери категорию и начни запись рабочего времени.</span>';
    duration.textContent = '—';
    finishButton.disabled = true;
    return;
  }

  host.classList.remove('empty-active');
  host.querySelector('.active-activity-copy').innerHTML =
    `<strong>${escapeHtml(activeEntry.category)}</strong><span>${escapeHtml(activeEntry.description || 'Описание не добавлено')}</span>`;
  duration.textContent = formatDuration(Date.now() - activeEntry.startedAtMs);
  finishButton.disabled = false;
}

function renderEntries() {
  const host = $('todayEntries');
  if (!todayEntries.length) {
    host.innerHTML = '<div class="empty">За сегодня пока нет записей.</div>';
    return;
  }

  host.innerHTML = todayEntries.map(entry => {
    const isActive = !entry.endedAtMs;
    const duration = (entry.endedAtMs || Date.now()) - entry.startedAtMs;
    return `
      <article class="entry-row ${isActive ? 'is-active' : ''}">
        <div class="entry-time">${formatTime(entry.startedAtMs)} — ${isActive ? 'сейчас' : formatTime(entry.endedAtMs)}</div>
        <div class="entry-description">
          <strong>${escapeHtml(entry.category)}</strong>
          <span>${escapeHtml(entry.description || 'Описание не добавлено')}</span>
        </div>
        <div class="entry-duration">${formatDuration(duration)}${isActive ? ' · активно' : ''}</div>
      </article>`;
  }).join('');
}

async function refresh() {
  try {
    const [active, entries] = await Promise.all([
      backendGetActive(),
      backendGetToday()
    ]);
    activeEntry = active;
    todayEntries = entries;
    renderActive();
    renderEntries();
    showError('');
    checkBrowserReminder();
  } catch (error) {
    showError(`Не удалось загрузить записи WorkLog: ${String(error)}`);
    console.error(error);
  }
}

function showBrowserReminder() {
  if (isTauri || reminderVisible || !activeEntry) return;
  reminderVisible = true;
  $('browserReminder').hidden = false;
  $('reminderCategory').textContent = activeEntry.category;
  $('reminderDescription').value = activeEntry.description || '';
  $('reminderDescription').focus();
}

function hideBrowserReminder() {
  reminderVisible = false;
  $('browserReminder').hidden = true;
}

function checkBrowserReminder() {
  if (isTauri || !activeEntry || reminderVisible) return;
  const lastPrompt = activeEntry.lastPromptMs || activeEntry.startedAtMs;
  if (Date.now() - lastPrompt >= 15 * 60 * 1000) showBrowserReminder();
}

$('activityForm').addEventListener('submit', async event => {
  event.preventDefault();
  const category = $('activityCategory').value;
  const description = $('activityDescription').value.trim();

  try {
    await backendStart(category, description);
    $('activityDescription').value = '';
    hideBrowserReminder();
    await refresh();
  } catch (error) {
    showError(String(error));
  }
});

$('finishActivityButton').addEventListener('click', async () => {
  try {
    await backendFinish();
    hideBrowserReminder();
    await refresh();
  } catch (error) {
    showError(String(error));
  }
});

$('refreshEntriesButton').addEventListener('click', refresh);

$('reminderContinueButton').addEventListener('click', async () => {
  try {
    await backendAcknowledge();
    hideBrowserReminder();
    await refresh();
  } catch (error) {
    showError(String(error));
  }
});

$('reminderSaveButton').addEventListener('click', async () => {
  try {
    await backendUpdateDescription($('reminderDescription').value);
    await backendAcknowledge();
    hideBrowserReminder();
    await refresh();
  } catch (error) {
    showError(String(error));
  }
});

$('reminderSwitchButton').addEventListener('click', () => {
  hideBrowserReminder();
  $('activityDescription').focus();
  $('activityForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
});

$('reminderFinishButton').addEventListener('click', async () => {
  try {
    await backendFinish();
    hideBrowserReminder();
    await refresh();
  } catch (error) {
    showError(String(error));
  }
});

const themeToggle = $('themeToggle');
if (themeToggle) {
  const applyTheme = dark => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('helpdesk-theme', dark ? 'dark' : 'light');
    themeToggle.setAttribute('aria-pressed', String(dark));
    themeToggle.setAttribute('aria-label', dark ? 'Выключить тёмную тему' : 'Включить тёмную тему');
    themeToggle.querySelector('.theme-toggle-label').textContent = dark ? 'Светлая тема' : 'Тёмная тема';
  };
  applyTheme(document.documentElement.dataset.theme === 'dark');
  themeToggle.addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme !== 'dark');
  });
}

const modeLabel = $('modeLabel');
if (modeLabel) {
  modeLabel.textContent = isTauri
    ? 'Desktop · локальная база'
    : 'Браузер · сохранение на этом устройстве';
}

window.addEventListener('storage', event => {
  if (event.key === STORAGE_KEY) refresh();
});
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refresh();
});

refresh();
window.setInterval(() => {
  if (activeEntry) {
    renderActive();
    checkBrowserReminder();
  }
}, 1000);
window.setInterval(refresh, 30000);
