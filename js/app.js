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

const captchaExams = [
  {
    title: 'Проверка допуска к темноте',
    eyebrow: 'ГОСУДАРСТВЕННАЯ КОМИССИЯ ПО НОЧНОМУ РЕЖИМУ',
    intro: 'Для включения тёмной темы необходимо доказать, что вы обладаете достаточной квалификацией в области наступления сумерек.',
    tasks: `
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
      </div>`,
    validate: d =>
      d.querySelector('#captchaSelect').value === 'cucumber' &&
      d.querySelector('#captchaPhrase').value.trim().toLocaleUpperCase('ru-RU') === 'ЛУНА ПОДПИСАЛА АКТ' &&
      d.querySelector('#captchaShadow').checked &&
      d.querySelector('#captchaOwl').checked
  },
  {
    title: 'Аттестация главного архивариуса облаков',
    eyebrow: 'ФЕДЕРАЛЬНОЕ УПРАВЛЕНИЕ ПО УЧЁТУ НЕБЕСНЫХ ОБЪЕКТОВ',
    intro: 'Облака самовольно перемещаются по небу. Докажите, что способны вести их документацию и не перепутаете кучевое облако с бухгалтерским.',
    tasks: `
      <div class="captcha-task">
        <label for="captchaCloud">1. Какой документ облако обязано заполнить перед сменой места дислокации?</label>
        <select id="captchaCloud">
          <option value="">Выберите документ</option>
          <option value="map">Заявление на отпуск в стратосферу</option>
          <option value="form">Форма К-ОБЛ «Согласование кучевости»</option>
          <option value="menu">Меню столовой аэропорта</option>
        </select>
      </div>
      <div class="captcha-task">
        <label for="captchaCloudPhrase">2. Введите пароль архивариуса:</label>
        <div class="captcha-phrase">ПЕРО ПОДАЛО ЗАЯВЛЕНИЕ</div>
        <input id="captchaCloudPhrase" type="text" autocomplete="off" placeholder="Секретная фраза">
      </div>
      <div class="captcha-task captcha-checkbox-task">
        <label><input id="captchaCloudSeal" type="checkbox"> Подтверждаю, что облако № 7 поставило подпись каплей дождя.</label>
      </div>`,
    validate: d =>
      d.querySelector('#captchaCloud').value === 'form' &&
      d.querySelector('#captchaCloudPhrase').value.trim().toLocaleUpperCase('ru-RU') === 'ПЕРО ПОДАЛО ЗАЯВЛЕНИЕ' &&
      d.querySelector('#captchaCloudSeal').checked
  },
  {
    title: 'Экзамен по холодильной дипломатии',
    eyebrow: 'МИНИСТЕРСТВО МЕЖДУНАРОДНЫХ ХОЛОДНЫХ ОТНОШЕНИЙ',
    intro: 'Холодильник отказался признавать границы полок. Чтобы включить тёмную тему, необходимо урегулировать дипломатический конфликт.',
    tasks: `
      <div class="captcha-task">
        <label for="captchaEnvoy">1. Кто имеет право представлять интересы холодильника на переговорах?</label>
        <select id="captchaEnvoy">
          <option value="">Выберите посла</option>
          <option value="cheese">Кусок сыра с действующим паспортом</option>
          <option value="spoon">Деревянная ложка без аккредитации</option>
          <option value="lamp">Лампочка из подъезда</option>
        </select>
      </div>
      <div class="captcha-task">
        <label for="captchaColdPhrase">2. Введите дипломатическую формулу:</label>
        <div class="captcha-phrase">СЫР НЕ ПОДЛЕЖИТ ЭКСТРАДИЦИИ</div>
        <input id="captchaColdPhrase" type="text" autocomplete="off" placeholder="Введите формулу">
      </div>
      <div class="captcha-task captcha-checkbox-task">
        <label><input id="captchaColdTreaty" type="checkbox"> Подтверждаю, что все стороны согласны не хранить дипломатов в морозилке.</label>
      </div>
      <div class="captcha-task captcha-checkbox-task">
        <label><input id="captchaColdDoor" type="checkbox"> Обязуюсь закрывать дверь холодильника после завершения переговоров.</label>
      </div>`,
    validate: d =>
      d.querySelector('#captchaEnvoy').value === 'cheese' &&
      d.querySelector('#captchaColdPhrase').value.trim().toLocaleUpperCase('ru-RU') === 'СЫР НЕ ПОДЛЕЖИТ ЭКСТРАДИЦИИ' &&
      d.querySelector('#captchaColdTreaty').checked &&
      d.querySelector('#captchaColdDoor').checked
  },
  {
    title: 'Сертификация межгалактического бухгалтера',
    eyebrow: 'ГАЛАКТИЧЕСКАЯ НАЛОГОВАЯ ИНСПЕКЦИЯ № 42',
    intro: 'Марс прислал отчётность на бумажном полотенце, а Сатурн просит вычет за кольца. Решите спор и подтвердите квалификацию.',
    tasks: `
      <div class="captcha-task">
        <label for="captchaMath">1. На восьми планетах выписали по три счёта, а затем пять счетов аннулировали. Сколько счетов осталось?</label>
        <select id="captchaMath">
          <option value="">Укажите результат</option>
          <option value="19">19</option>
          <option value="21">21</option>
          <option value="24">24</option>
        </select>
      </div>
      <div class="captcha-task">
        <label for="captchaAccountPhrase">2. Введите обязательную фразу для отчёта Марса:</label>
        <div class="captcha-phrase">МАРС СДАЛ НУЛЕВОЙ ОТЧЁТ</div>
        <input id="captchaAccountPhrase" type="text" autocomplete="off" placeholder="Фраза из отчёта">
      </div>
      <div class="captcha-task captcha-checkbox-task">
        <label><input id="captchaTax" type="checkbox"> Подтверждаю, что кольца Сатурна не являются расходными материалами.</label>
      </div>`,
    validate: d =>
      d.querySelector('#captchaMath').value === '19' &&
      d.querySelector('#captchaAccountPhrase').value.trim().toLocaleUpperCase('ru-RU') === 'МАРС СДАЛ НУЛЕВОЙ ОТЧЁТ' &&
      d.querySelector('#captchaTax').checked
  },
  {
    title: 'Высшая квалификационная комиссия по абсолютной темноте',
    eyebrow: 'МЕЖВЕДОМСТВЕННЫЙ ЭКЗАМЕН. УРОВЕНЬ ДОПУСКА: НЕОБОСНОВАННО ВЫСОКИЙ',
    intro: 'Это не обычная проверка, а комплексный экзамен из нескольких дисциплин. Ошибка в любом пункте означает, что ваша тень ещё не готова к государственной службе.',
    tasks: `
      <div class="captcha-task">
        <label for="captchaHardOrder">1. Восстановите протокольную последовательность объектов (введите через дефис, без пробелов): луна → сова → огурец → тень → бухгалтер.</label>
        <input id="captchaHardOrder" type="text" autocomplete="off" placeholder="Пять объектов в правильном порядке">
      </div>
      <div class="captcha-task">
        <label for="captchaHardMath">2. Контрольный расчёт: (17 × 3) − 8 = ?</label>
        <input id="captchaHardMath" type="number" inputmode="numeric" placeholder="Только число">
      </div>
      <div class="captcha-task">
        <label for="captchaHardDivision">3. Дополнительная проверка: 144 / 12 = ?</label>
        <select id="captchaHardDivision">
          <option value="">Выберите ответ</option>
          <option value="10">10</option>
          <option value="12">12</option>
          <option value="14">14</option>
        </select>
      </div>
      <div class="captcha-task">
        <label for="captchaHardPhrase">4. Введите фразу, не нарушая регламент:</label>
        <div class="captcha-phrase">ТЕНЬ ПРОШЛА ПРОВЕРКУ ИНВЕНТАРИЗАЦИИ</div>
        <input id="captchaHardPhrase" type="text" autocomplete="off" placeholder="Точное совпадение обязательно">
      </div>
      <div class="captcha-task captcha-checkbox-task">
        <label><input id="captchaHardOwl" type="checkbox"> 5. Сова уведомлена, зарегистрирована и внесена в журнал ночных наблюдений.</label>
      </div>
      <div class="captcha-task captcha-checkbox-task">
        <label><input id="captchaHardShadow" type="checkbox"> 6. Моя тень прошла инструктаж по охране труда и подписала акт допуска.</label>
      </div>
      <div class="captcha-task captcha-checkbox-task">
        <label><input id="captchaHardCucumber" type="checkbox"> 7. Огурец не является должностным лицом и не имеет права заверять протокол.</label>
      </div>`,
    validate: d =>
      d.querySelector('#captchaHardOrder').value.trim().toLocaleUpperCase('ru-RU') === 'ЛУНА-СОВА-ОГУРЕЦ-ТЕНЬ-БУХГАЛТЕР' &&
      d.querySelector('#captchaHardMath').value === '43' &&
      d.querySelector('#captchaHardDivision').value === '12' &&
      d.querySelector('#captchaHardPhrase').value.trim().toLocaleUpperCase('ru-RU') === 'ТЕНЬ ПРОШЛА ПРОВЕРКУ ИНВЕНТАРИЗАЦИИ' &&
      d.querySelector('#captchaHardOwl').checked &&
      d.querySelector('#captchaHardShadow').checked &&
      d.querySelector('#captchaHardCucumber').checked
  }
];

function openDarkThemeCaptcha(onSuccess) {
  const exam = captchaExams[Math.floor(Math.random() * captchaExams.length)];
  const backdrop = document.createElement('div');
  backdrop.className = 'captcha-backdrop';

  const dialog = document.createElement('section');
  dialog.className = 'captcha-dialog';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-labelledby', 'captchaTitle');

  dialog.innerHTML = `
    <div class="captcha-eyebrow">${exam.eyebrow}</div>
    <h2 id="captchaTitle">${exam.title}</h2>
    <p class="captcha-intro">${exam.intro}</p>
    ${exam.tasks}
    <div class="captcha-error" id="captchaError" role="alert" aria-live="polite"></div>
    <div class="captcha-actions">
      <button type="button" class="captcha-cancel" id="captchaCancel">Отказаться от темноты</button>
      <button type="button" class="primary" id="captchaSubmit">Подтвердить квалификацию</button>
    </div>
    <div class="captcha-footnote">Экзаменационная форма ${String(captchaExams.indexOf(exam) + 1).padStart(2, '0')}-Б/Ночь. Рассмотрение заявления: от 3 до 5 рабочих полнолуний.</div>
  `;

  const close = () => {
    document.removeEventListener('keydown', handleEscape);
    backdrop.remove();
  };
  dialog.querySelector('#captchaCancel').addEventListener('click', close);
  backdrop.addEventListener('click', event => {
    if (event.target === backdrop) close();
  });

  dialog.querySelector('#captchaSubmit').addEventListener('click', () => {
    const error = dialog.querySelector('#captchaError');
    if (!exam.validate(dialog)) {
      error.textContent = 'ДОПУСК НЕ ПОДТВЕРЖДЁН. Комиссия обнаружила несоответствия. Проверьте каждый пункт и попробуйте снова.';
      dialog.classList.remove('captcha-shake');
      void dialog.offsetWidth;
      dialog.classList.add('captcha-shake');
      return;
    }

    close();
    onSuccess();
  });

  const handleEscape = event => {
    if (event.key === 'Escape') close();
  };
  document.addEventListener('keydown', handleEscape);
  backdrop.appendChild(dialog);
  document.body.appendChild(backdrop);
  dialog.querySelector('input, select')?.focus();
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
