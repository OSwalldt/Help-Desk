# Архитектура WorkDesk

Актуально на 22.12.2026. Рабочая ветка: `worklog-tauri-bootstrap`. Актуальная версия приложения: `0.1.17`.

## 1. Общая схема

Одно Windows desktop-приложение Tauri 2 содержит два самостоятельных портала и отдельное окно напоминания WorkLog:

- `index.html` — Help Desk;
- `worklog.html` — WorkLog;
- `reminder.html` — отдельное окно подтверждения деятельности.

Vite собирает три страницы в `dist/`; Tauri открывает локальные страницы в WebView. Help Desk и WorkLog остаются отдельными HTML-документами с переключением между ними. Browser preview WorkLog использует отдельное хранилище и не синхронизируется с desktop SQLite.

## 2. Основные файлы

| Файл | Назначение |
|---|---|
| `package.json` | Версия, зависимости и npm scripts |
| `vite.config.js` | multipage сборка трёх HTML-страниц |
| `index.html`, `worklog.html` | Порталы Help Desk и WorkLog |
| `reminder.html` | Окно напоминания |
| `js/app.js`, `js/form.js`, `js/history.js`, `js/storage.js` | Логика Help Desk и хранение заявок |
| `js/attachments.js` | Вложения Help Desk: IndexedDB, выбор файлов, вставка из clipboard и просмотр |
| `js/worklog.js`, `js/reminder.js` | WorkLog frontend и браузерное напоминание |
| `js/updater.js` | Встроенная проверка обновлений Tauri |
| `css/style.css`, `css/worklog.css`, `css/reminder.css` | Стили порталов и окна напоминания |
| `src-tauri/tauri.conf.json` | Имя, identifier, окна, bundle и базовая конфигурация updater |
| `src-tauri/src/main.rs` | Rust backend WorkLog, SQLite, команды и планировщик |
| `src-tauri/build.rs` | Fallback генерация ICO при Cargo build |
| `src-tauri/capabilities/default.json` | Разрешения основного и reminder окон, updater |
| `scripts/prepare-icon.mjs` | Генерация ICO перед командами Tauri |
| `scripts/prepare-updater-config.mjs` | Проверка версии и создание временной release-конфигурации |
| `.github/workflows/desktop-check.yml` | Windows CI и подписанная публикация |

Сверять этот список с фактическим деревом GitHub перед изменениями.

## 3. Интерфейс и компоновка

- Верхняя панель порталов общая по стилю и использует однострочную компоновку.
- `.app-header` имеет `min-height: 76px`; внутренний ряд — `min-height: 48px`, вертикальные отступы — 14 px.
- Компактная круглая кнопка проверки обновлений располагается слева; название портала находится в том же горизонтальном ряду; HD/WL и переключатель темы — справа. В кнопке отображается SVG-значок кругового обновления с искрой; подпись доступна через title и aria-label.
- Анимация значка: короткий наклон при наведении, непрерывное вращение во время проверки, мягкая пульсация при загрузке. Состояния задаются классами is-checking и is-downloading из js/updater.js; для prefers-reduced-motion анимация отключается.
- Не переводить шапку на вертикальную компоновку и не добавлять второй ряд бренда: это увеличивает высоту и является регрессией.
- Для основных рабочих панелей Help Desk и WorkLog используется общий CSS-токен `--workspace-panel-max-width: 1144px`.
- Счётчик вложений в карточке истории/архива размещается абсолютно внутри уже зарезервированной нижней зоны `.history-item`; он не входит в поток документа и не изменяет ширину или высоту карточки. При нулевом количестве индикатор скрыт, но нижний отступ одинаков для всех заявок. Высота карточки определяется только текстовым содержимым.
- В карточке активной заявки доступно действие «Архивировать заявку» вместо безвозвратного удаления. Для уже архивированной заявки показывается действие восстановления; отдельное удаление заявки из истории отсутствует. Архивация устанавливает `archived=true` и время `archivedAt`, не удаляя карточку, счётчик или связанные вложения.

Эти значения описывают CSS-правила версии 0.1.6. Фактическое отображение после установки необходимо проверять на Windows-клиенте.

## 4. Хранение данных

### Help Desk
- Заявки: WebView `localStorage`, ключ `call_requests_v2`.
- Счётчики нумерации: WebView `localStorage`, ключ `help_desk_ticket_counters_v1`.
- Вложения: WebView IndexedDB, база `workdesk_helpdesk_attachments`, object store `attachments`, связь с карточкой по её внутреннему `id`.
- Бинарные данные вложений не записываются в JSON карточек и не увеличивают `call_requests_v2`.
- Для счётчиков в карточках `js/attachments.js` использует индекс `ticketId` и IndexedDB `count()` в одной read-only транзакции; сами бинарные файлы не загружаются в память при построении списка. `js/history.js` обновляет индикаторы асинхронно, не меняя геометрию карточек.
- Изображения можно добавлять через выбор файла или Ctrl+V при фокусе в поле «Суть проблемы»; панель управления вложениями размещена справа внутри существующего блока формы.
- Хранилище локальное для профиля WebView.
- Обычный браузер и Tauri WebView — разные среды; автоматический перенос не предполагается.

### WorkLog desktop
- Rust backend через Tauri commands и SQLite.
- Имя базы: `worklog.sqlite`.
- Путь определяется через `app.path().app_data_dir()`, не рядом с EXE.
- Таблица `time_entries` содержит поля: `id`, `source`, `ticket_id`, `category`, `description`, `started_at_ms`, `ended_at_ms`, `last_prompt_ms`, `created_at_ms`.
- `source` ограничен значениями `worklog` и `helpdesk`; текущая команда запуска WorkLog создаёт записи с `source='worklog'`.
- Используется `journal_mode=WAL`.
- SQLite triggers защищают правило одной активной записи.

### WorkLog browser preview
- localStorage key: `helpdesk_worklog_entries_v1`.
- Браузерный preview не синхронизируется с desktop SQLite.

**Хранилища не объединены.** Общее хранилище требует отдельного проекта миграции и резервирования.

## 5. Rust backend и напоминания

В `src-tauri/src/main.rs` зарегистрированы команды:
`get_active_activity`, `start_activity`, `finish_activity`, `acknowledge_activity`, `update_active_description`, `get_today_entries`, `open_main_window`.

Поведение:
- запуск новой деятельности в транзакции закрывает прежнюю активную запись и создаёт новую;
- завершение закрывает активную запись;
- подтверждение сбрасывает время следующего напоминания;
- хронология возвращает записи за текущий локальный день;
- отдельный поток проверяет напоминание каждые 10 секунд; после 15 минут без подтверждения создаёт окно `reminder`.

Окно напоминания создаётся размером 480×420, не изменяет размер, не минимизируется, не закрывается кнопкой системного окна, остаётся поверх остальных и не отображается в панели задач. При попытке закрытия запрос блокируется. Открытие основного окна закрывает напоминание и сбрасывает время подтверждения. Эти свойства требуют отдельной runtime-проверки на Windows.

Браузерный preview имеет собственную реализацию напоминания внутри страницы WorkLog; она не использует системное окно Tauri.

## 6. Встроенное обновление

- Клиент находится в `js/updater.js`.
- В desktop-режиме updater API и process API подключаются динамическим импортом.
- Проверка выполняется через 3 секунды после запуска и далее каждые 60 секунд; есть ручная проверка.
- Перед загрузкой и установкой показывается запрос подтверждения.
- После `downloadAndInstall()` приложение перезапускается через process plugin.
- Endpoint: `https://github.com/OSwalldt/Help-Desk/releases/latest/download/latest.json`.

В отслеживаемом `src-tauri/tauri.conf.json` намеренно остаётся placeholder публичного ключа и `createUpdaterArtifacts=false`. Для подписанного релиза скрипт `scripts/prepare-updater-config.mjs` читает GitHub Repository Variable `TAURI_UPDATER_PUBLIC_KEY`, сверяет версии и создаёт временный `tauri.release.conf.json` с реальным публичным ключом, `createUpdaterArtifacts=true` и `requireSignedVersion=true`. Приватный ключ и пароль используются только GitHub Actions Secrets и не должны попадать в репозиторий.

Обычная CI-сборка не публикуется как подписанный релиз. Не заменять placeholder публичного ключа секретом и не коммитить приватные ключи.

## 7. Сборка и CI

```powershell
npm install
npm run build
npm run tauri dev
npm run tauri build
```

Workflow: `.github/workflows/desktop-check.yml`.

- Runner: `windows-latest`.
- Node.js 22, Rust stable с target `x86_64-pc-windows-msvc`.
- Таргет установщика: NSIS.
- Push в `worklog-tauri-bootstrap` без маркера `[release]` выполняет обычную сборку и загружает Actions artifact `WorkDesk-Windows-Installer` на 14 дней.
- Commit message с `[release]` запускает подготовку подписанной конфигурации и `tauri-apps/tauri-action@v1`, который публикует тег, GitHub Release и updater assets.
- Workflow также поддерживает `workflow_dispatch` и pull request в `main`.

Последний подтверждённый перед версией 0.1.17 release run: [№54](https://github.com/OSwalldt/Help-Desk/actions/runs/51006243700), версия `0.1.16`, conclusion `success`. Результат workflow версии 0.1.17 проверяется после push. Успешный Actions подтверждает сборку и публикацию, но не заменяет ручную проверку установленного приложения.

## 8. Идентификатор, установка и иконка

Конфигурация: `productName=WorkDesk`, `version=0.1.17`, `identifier=ru.oswalldt.helpdesk-worklog`. NSIS: `installMode=currentUser`, `startMenuFolder=WorkDesk`.

Старый путь, сообщённый пользователем до переименования: `C:\Users\User\AppData\Local\Help Desk + WorkLog`. Это исторический путь прежней установки, а не универсальный путь текущей версии. Не обещать сохранность данных без практической проверки и резервной копии. В конфигурации нет отдельной подтверждённой настройки desktop shortcut.

Bundle ссылается на `src-tauri/icons/icon.ico`. `scripts/prepare-icon.mjs` генерирует текущую ICO-иконку перед npm-командами Tauri; `src-tauri/build.rs` содержит fallback минимальной иконки, если ICO отсутствует. Отображение иконки в установленном приложении отдельно не подтверждено.

## 9. Релиз 0.1.6

- Release: https://github.com/OSwalldt/Help-Desk/releases/tag/v0.1.6
- Release commit: `42c7e3b7d9ba495791a024484adf0d3d0d9488f2`
- Workflow run №42 — success.
- Assets: `WorkDesk_0.1.6_x64-setup.exe`, `.exe.sig`, `latest.json`.
- Отдельного ZIP updater-архива в релизе нет.
