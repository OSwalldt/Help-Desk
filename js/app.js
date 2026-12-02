import { initClipboard } from './clipboard.js';
import { initForm, initFormEditListener } from './form.js';
import { renderHistory } from './history.js';

const THEME_KEY = 'helpdesk-theme';

function refresh() {
  renderHistory(item => {
    document.dispatchEvent(new CustomEvent('helpdesk:edit-item', { detail: item }));
  });
}

initClipboard(id => document.getElementById(id).value.trim());
initForm(refresh);
initFormEditListener();
refresh();

function applyTheme(isDark) {
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  const toggle = document.getElementById('themeToggle');
  if (toggle) {
    toggle.setAttribute('aria-pressed', String(isDark));
    toggle.setAttribute('aria-label', isDark ? 'Выключить тёмную тему' : 'Включить тёмную тему');
    toggle.querySelector('.theme-toggle-label').textContent = isDark ? 'Светлая тема' : 'Тёмная тема';
  }

  try {
    localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
  } catch (_) {
    // Тема останется включённой до перезагрузки, если хранилище недоступно.
  }
}

function initThemeToggle() {
  const toggle = document.getElementById('themeToggle');
  if (!toggle) return;

  applyTheme(document.documentElement.dataset.theme === 'dark');

  toggle.addEventListener('click', () => {
    const isDark = document.documentElement.dataset.theme === 'dark';
    applyTheme(!isDark);
  });
}

initThemeToggle();
