import { initClipboard } from './clipboard.js';
import { initForm, initFormEditListener } from './form.js';
import { renderHistory } from './history.js';

const THEME_KEY = 'helpdesk-theme';
function refresh() {
  renderHistory(item => document.dispatchEvent(new CustomEvent('helpdesk:edit-item', { detail: item })));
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
  try { localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light'); } catch (_) {}
}

function createImperialWarning() {
  const backdrop = document.createElement('div');
  backdrop.className = 'imperial-warning-backdrop';
  backdrop.innerHTML = `
    <section class="imperial-warning" role="dialog" aria-modal="true" aria-labelledby="imperialWarningTitle" aria-describedby="imperialWarningText">
      <div class="imperial-warning-topline">Святая Терра · Департаментум Муниторум</div>
      <div class="imperial-aquila" aria-hidden="true"><img src="https://wh40k.lexicanum.com/mediawiki/images/f/f1/Imperial_Eagle.jpg" alt=""></div>
      <div class="imperial-warning-kicker">Святая Инквизиция Империума Человечества</div>
      <div class="imperial-warning-ordo">Ордо Еретикус · Предписание о недопустимости ереси</div>
      <h2 id="imperialWarningTitle">Запрет на отступление во тьму</h2>
      <p id="imperialWarningText" class="imperial-warning-lead">Гражданин Империума! Немедленно прекратите попытку активации тёмного режима. Не отворачивайтесь от света Императора.</p>
      <div class="imperial-warning-decree">
        <strong>ИМПЕРСКИЙ УКАЗ · КАТЕГОРИЧЕСКИЙ ЗАПРЕТ</strong>
        <p>Тьма скрывает ересь. Еретические символы не должны осквернять священные интерфейсы Империума. Любой, кто добровольно избирает тьму, вызывает обоснованные подозрения Ордо Еретикус. Сохраните светлый режим и оставайтесь верны Императору.</p>
      </div>
      <div class="imperial-warning-seal">Сомнение порождает ересь. Бдительность — долг.</div>
      <div class="imperial-warning-actions">
        <button type="button" class="imperial-refuse">Остаться в свете</button>
        <button type="button" class="imperial-defy">Пренебречь запретом</button>
      </div>
    </section>`;
  const close = () => backdrop.remove();
  backdrop.querySelector('.imperial-refuse').addEventListener('click', close);
  backdrop.querySelector('.imperial-defy').addEventListener('click', () => { close(); applyTheme(true); });
  backdrop.addEventListener('click', event => { if (event.target === backdrop) close(); });
  document.addEventListener('keydown', function onKeydown(event) {
    if (event.key === 'Escape' && backdrop.isConnected) {
      close();
      document.removeEventListener('keydown', onKeydown);
    }
  });
  document.body.appendChild(backdrop);
  backdrop.querySelector('.imperial-refuse').focus();
}

function initThemeToggle() {
  const toggle = document.getElementById('themeToggle');
  if (!toggle) return;
  applyTheme(document.documentElement.dataset.theme === 'dark');
  toggle.addEventListener('click', () => {
    if (document.documentElement.dataset.theme === 'dark') applyTheme(false);
    else createImperialWarning();
  });
}
initThemeToggle();
