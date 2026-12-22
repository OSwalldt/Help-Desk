import { initAttachments } from './attachments.js';
import { initClipboard } from './clipboard.js';
import { initForm, initFormEditListener } from './form.js';
import { renderHistory } from './history.js';

// Vite включает изображение в desktop-сборку и сохраняет исходный путь в браузере.
const imperialEagleImage = new URL('../assets/Imperial_Eagle.jpg', import.meta.url).href;

const THEME_KEY = 'helpdesk-theme';
function refresh() {
  renderHistory(item => document.dispatchEvent(new CustomEvent('helpdesk:edit-item', { detail: item })));
}
initClipboard(id => document.getElementById(id).value.trim());
initAttachments();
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
      <div class="imperial-warning-topline">Святая Терра · Администратум</div>
      <div class="imperial-aquila" aria-hidden="true"><img src="${imperialEagleImage}" alt=""></div>
      <div class="imperial-warning-kicker">Инквизиция Империума Человечества</div>
      <div class="imperial-warning-ordo">Ордо Еретикус · Инквизиторский декрет</div>
      <h2 id="imperialWarningTitle">Директива: запрет на отступление от Света</h2>
      <p id="imperialWarningText" class="imperial-warning-lead">Гражданин Империума! Зафиксирована попытка активации несанкционированного режима отображения. Немедленно прекратите данное действие. Свет Императора да пребудет с вами.</p>
      <div class="imperial-warning-decree">
        <strong>+++ ИМПЕРСКИЙ ДЕКРЕТ · ОБЯЗАТЕЛЕН К ИСПОЛНЕНИЮ +++</strong>
        <p>Тьма служит прибежищем ереси, а сомнение — её первым предвестником. Изменение установленного порядка без соответствующего дозволения рассматривается как проявление нелояльности к Империуму.</p>
        <p>Всякий, кто сознательно отвергает Свет Императора, подлежит проверке на предмет еретических наклонностей. Ордо Еретикус оставляет за собой право на проведение соответствующего дознания.</p>
        <p><strong>Сохраняйте установленный порядок. Не подвергайте свою верность сомнению.</strong></p>
      </div>
      <div class="imperial-warning-seal">Сомнение порождает ересь. Бдительность — долг.</div>
      <div class="imperial-warning-actions">
        <button type="button" class="imperial-refuse">Остаться в свете</button>
        <button type="button" class="imperial-defy">Нарушить предписание</button>
      </div>
    </section>`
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
