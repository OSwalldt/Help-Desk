import { initClipboard } from './clipboard.js';
import { initForm, initFormEditListener } from './form.js';
import { renderHistory } from './history.js';

const THEME_KEY = 'helpdesk-theme';
const CAPTCHA_PHRASE = 'ЛУНА ПОДПИСАЛА АКТ';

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

function openDarkThemeCaptcha(onSuccess) {
  const backdrop = document.createElement('div');
  backdrop.className = 'captcha-backdrop';

  const dialog = document.createElement('section');
  dialog.className = 'captcha-dialog';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'captchaTitle');

  dialog.innerHTML = `
    <div class="captcha-eyebrow">ГОСУДАРСТВЕННАЯ КОМИССИЯ ПО НОЧНОМУ РЕЖИМУ</div>
    <h2 id="captchaTitle">Проверка допуска к темноте</h2>
    <p class="captcha-intro">Для включения тёмной темы необходимо доказать, что вы обладаете достаточной квалификацией в области наступления сумерек.</p>

    <div class="captcha-task">
      <label for="captchaSelect">1. Какой документ необходимо предъявить луне для получения разрешения на затмение?</label>
      <select id="captchaSelect">
        <option value="">Выберите строго утверждённый вариант</option>
        <option value="passport">Паспорт монитора с отметкой о несветимости</option>
        <option value="cucumber">Три огурца и нотариально заверенная тень</option>
        <option value="tea">Справка о прохождении курсов ночного неба</option>
      </select>
    </div>

    <div class="captcha-task">
      <label for="captchaPhrase">2. Введите контрольную фразу, произнесённую главным инспектором полуночи:</label>
      <div class="captcha-phrase">ЛУНА ПОДПИСАЛА АКТ</div>
      <input id="captchaPhrase" type="text" autocomplete="off" placeholder="Введите фразу без ошибок">
    </div>

    <div class="captcha-task captcha-checkbox-task">
      <label><input id="captchaShadow" type="checkbox"> Подтверждаю, что лично получил письменное согласие собственной тени на переход в тёмный режим.</label>
    </div>

    <div class="captcha-task captcha-checkbox-task">
      <label><input id="captchaOwl" type="checkbox"> Подтверждаю, что уведомил минимум одну сову о предстоящем затемнении интерфейса.</label>
    </div>

    <div class="captcha-error" id="captchaError" role="alert" aria-live="polite"></div>
    <div class="captcha-actions">
      <button type="button" class="captcha-cancel" id="captchaCancel">Отказаться от темноты</button>
      <button type="button" class="primary" id="captchaSubmit">Подтвердить квалификацию</button>
    </div>
    <div class="captcha-footnote">Форма 0-Б/Ночь. Рассмотрение заявления: от 3 до 5 рабочих полнолуний.</div>
  `;

  const close = () => backdrop.remove();
  dialog.querySelector('#captchaCancel').addEventListener('click', close);
  backdrop.addEventListener('click', event => {
    if (event.target === backdrop) close();
  });

  dialog.querySelector('#captchaSubmit').addEventListener('click', () => {
    const select = dialog.querySelector('#captchaSelect');
    const phrase = dialog.querySelector('#captchaPhrase');
    const shadow = dialog.querySelector('#captchaShadow');
    const owl = dialog.querySelector('#captchaOwl');
    const error = dialog.querySelector('#captchaError');

    const valid =
      select.value === 'cucumber' &&
      phrase.value.trim().toLocaleUpperCase('ru-RU') === CAPTCHA_PHRASE &&
      shadow.checked &&
      owl.checked;

    if (!valid) {
      error.textContent = 'ДОПУСК НЕ ПОДТВЕРЖДЁН. Проверьте документы, повторите фразу и получите согласие у теневого отдела.';
      dialog.classList.remove('captcha-shake');
      void dialog.offsetWidth;
      dialog.classList.add('captcha-shake');
      return;
    }

    close();
    onSuccess();
  });

  const handleEscape = event => {
    if (event.key === 'Escape') {
      close();
      document.removeEventListener('keydown', handleEscape);
    }
  };
  document.addEventListener('keydown', handleEscape);
  backdrop.addEventListener('DOMNodeRemoved', () => {
    document.removeEventListener('keydown', handleEscape);
  }, { once: true });

  backdrop.appendChild(dialog);
  document.body.appendChild(backdrop);
  dialog.querySelector('#captchaSelect').focus();
}

function initThemeToggle() {
  const toggle = document.getElementById('themeToggle');
  if (!toggle) return;

  const savedTheme = document.documentElement.dataset.theme === 'dark';
  applyTheme(savedTheme);

  toggle.addEventListener('click', () => {
    const isDark = document.documentElement.dataset.theme === 'dark';

    if (isDark) {
      applyTheme(false);
      return;
    }

    openDarkThemeCaptcha(() => applyTheme(true));
  });
}

initThemeToggle();
