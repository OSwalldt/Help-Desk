import { invoke } from '@tauri-apps/api/core';

const $ = id => document.getElementById(id);
let activeEntry = null;
let todayEntries = [];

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
      invoke('get_active_activity'),
      invoke('get_today_entries')
    ]);
    activeEntry = active;
    todayEntries = entries;
    renderActive();
    renderEntries();
    showError('');
  } catch (error) {
    showError('Не удалось подключиться к локальной базе WorkLog. Открой приложение через Windows-сборку Tauri.');
    $('todayEntries').innerHTML = '<div class="empty">История доступна в установленном приложении.</div>';
    console.error(error);
  }
}

$('activityForm').addEventListener('submit', async event => {
  event.preventDefault();
  const category = $('activityCategory').value;
  const description = $('activityDescription').value.trim();

  try {
    await invoke('start_activity', { category, description });
    $('activityDescription').value = '';
    await refresh();
  } catch (error) {
    showError(String(error));
  }
});

$('finishActivityButton').addEventListener('click', async () => {
  try {
    await invoke('finish_activity');
    await refresh();
  } catch (error) {
    showError(String(error));
  }
});

$('refreshEntriesButton').addEventListener('click', refresh);

const themeToggle = $('themeToggle');
if (themeToggle) {
  const applyTheme = dark => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('helpdesk-theme', dark ? 'dark' : 'light');
    themeToggle.setAttribute('aria-pressed', String(dark));
    themeToggle.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
  };
  applyTheme(document.documentElement.dataset.theme === 'dark');
  themeToggle.addEventListener('click', () => {
    applyTheme(document.documentElement.dataset.theme !== 'dark');
  });
}

refresh();
window.setInterval(() => {
  if (activeEntry) renderActive();
}, 1000);
window.setInterval(refresh, 30000);