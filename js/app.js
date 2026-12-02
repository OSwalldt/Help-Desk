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

function createImperialWarning() {
  const backdrop = document.createElement('div');
  backdrop.className = 'imperial-warning-backdrop';
  backdrop.setAttribute('role', 'presentation');

  backdrop.innerHTML = `
    <section class="imperial-warning" role="dialog" aria-modal="true" aria-labelledby="imperialWarningTitle" aria-describedby="imperialWarningText">
      <div class="imperial-warning-topline">Святая Терра · Департаментум Муниторум</div>
      <div class="imperial-aquila" aria-hidden="true">
        <svg viewBox="0 0 260 150" xmlns="http://www.w3.org/2000/svg">
          <g fill="#C9A45B" stroke="#7D5725" stroke-width="2" stroke-linejoin="round">
            <path d="M130 67 111 47 93 23 99 55 73 35 87 70 52 55 75 87 34 83 68 108 22 119 83 124 112 108 130 91 148 108 177 124 238 119 192 108 226 83 185 87 208 55 173 70 187 35 161 55 167 23 149 47Z"/>
            <path d="M130 17 119 39 130 52 141 39Z"/>
            <path d="M130 46 115 65 119 105 130 119 141 105 145 65Z"/>
            <path d="M111 72 91 91 104 96 119 84ZM149 72 169 91 156 96 141 84Z"/>
            <path d="M116 105 101 132 119 124 130 139 141 124 159 132 144 105Z"/>
            <path d="M115 53 102 45 108 64 122 73ZM145 53 158 45 152 64 138 73Z"/>
            <path d="M130 119 119 143 130 137 141 143Z"/>
          </g>
          <g fill="#E8D2A0">
            <circle cx="122" cy="72" r="3"/><circle cx="138" cy="72" r="3"/>
            <path d="M130 79 125 86 130 91 135 86Z"/>
          </g>
        </svg>
      </div>
      <div class="imperial-warning-kicker">Святая Инквизиция Империума Человечества</div>
      <div class="imperial-warning-ordo">Ордо Еретикус · Приказ о проверке благонадёжности</div>
      <h2 id="imperialWarningTitle">Имперское предупреждение</h2>
      <p id="imperialWarningText" class="imperial-warning-lead">Гражданин Империума! Вы намерены активировать тёмный режим интерфейса. Перед продолжением ознакомьтесь с настоящим предписанием.</p>
      <div class="imperial-warning-decree">
        <strong>ВНИМАНИЕ. ПРЕДУПРЕЖДЕНИЕ ИНКВИЗИЦИИ.</strong>
        <p>Любое проявление ереси, порчи и несанкционированного вмешательства в священные системы Империума подлежит расследованию. Сохраняйте бдительность. Не допускайте проникновения Хаоса.</p>
      </div>
      <div class="imperial-warning-seal">Во имя Бога-Императора. Во имя человечества.</div>
      <div class="imperial-warning-actions">
        <button type="button" class="imperial-accept">Подтвердить верность Императору</button>
        <button type="button" class="imperial-refuse">Отказаться</button>
      </div>
    </section>
  `;

  const close = () => backdrop.remove();
  backdrop.querySelector('.imperial-accept').addEventListener('click', () => {
    close();
    applyTheme(true);
  });
  backdrop.querySelector('.imperial-refuse').addEventListener('click', close);
  backdrop.addEventListener('click', event => {
    if (event.target === backdrop) close();
  });
  document.addEventListener('keydown', function onKeydown(event) {
    if (event.key === 'Escape' && backdrop.isConnected) {
      close();
      document.removeEventListener('keydown', onKeydown);
    }
  });

  document.body.appendChild(backdrop);
  backdrop.querySelector('.imperial-accept').focus();
}

function initThemeToggle() {
  const toggle = document.getElementById('themeToggle');
  if (!toggle) return;

  applyTheme(document.documentElement.dataset.theme === 'dark');

  toggle.addEventListener('click', () => {
    const isDark = document.documentElement.dataset.theme === 'dark';
    if (isDark) {
      applyTheme(false);
    } else {
      createImperialWarning();
    }
  });
}

initThemeToggle();
