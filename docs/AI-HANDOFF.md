# Передача проекта WorkDesk

Обязательная точка входа для нового чата. Перед работой проверять актуальный GitHub HEAD, исходники и Actions: документация может отставать от кода.

## Репозиторий и текущий релиз

- Репозиторий: https://github.com/OSwalldt/Help-Desk
- Рабочая ветка: `worklog-tauri-bootstrap`.
- Не менять `main` и резервные ветки без прямого разрешения.
- Последний опубликованный релиз: WorkDesk `0.1.14`.
- Release: https://github.com/OSwalldt/Help-Desk/releases/tag/v0.1.14.
- Релиз публикуется единым workflow `.github/workflows/desktop-check.yml`; после push сверять commit SHA, номер Actions run и assets по фактическому результату.
- Ожидаемые assets: `latest.json`, `WorkDesk_0.1.14_x64-setup.exe`, `WorkDesk_0.1.14_x64-setup.exe.sig`.
- Пользователь подтвердил успешное обновление через встроенный механизм на одном из предыдущих переходов; установку 0.1.14 на пользовательском компьютере пока отдельно не подтверждал.

Перед началом каждой задачи получить актуальный HEAD рабочей ветки, список последних Actions и содержимое файлов, которые будут меняться.

## Читать перед работой

1. `README.md`
2. `README-WINDOWS.md`
3. `docs/PROJECT-PASSPORT.md`
4. `docs/ARCHITECTURE.md`
5. `docs/DEVELOPMENT-STATUS.md`
6. `docs/ROADMAP.md`
7. `docs/UPDATER.md`

## Название и цель

Desktop-приложение — **WorkDesk**. Внутренние самостоятельные порталы — **Help Desk** и **WorkLog**. Tauri identifier `ru.oswalldt.helpdesk-worklog` не менять без анализа.

Одно Windows desktop-приложение Tauri 2 с сохранением перехода Help Desk ↔ WorkLog. Не объединять порталы в один экран и не переписывать стабильный Help Desk без необходимости.

### WorkLog

- Одна активная деятельность; запуск следующей закрывает предыдущую.
- Категории: эффективная работа, внутренняя рабочая деятельность, ожидание, простой.
- Напоминание появляется после 15 минут без подтверждения.
- Пропущенные интервалы не заполнять фиктивно.
- Не добавлять второй таймер задач: время задач уже фиксируется в Help Desk.
- Browser preview и desktop SQLite — разные хранилища.

### Верхняя панель и ширина

Обе страницы должны сохранять однострочную шапку высотой около 76px. Не использовать вертикальную компоновку и отдельный ряд бренда: кнопка проверки обновлений, название портала, ссылка HD/WL и переключатель темы находятся на одной горизонтали. Проверка обновлений — слева, HD/WL и тема — справа; название портала выровнено по началу основной панели. Двухстрочная шапка считается регрессией.

Основные панели Help Desk «Новая заявка» и WorkLog «Текущая деятельность» используют общий CSS-токен `--workspace-panel-max-width: 1144px`.

## Данные

- Help Desk: WebView localStorage, ключи `call_requests_v2` и `help_desk_ticket_counters_v1`; архивные записи имеют поля `archived` и `archivedAt` в том же массиве. Бинарные вложения отдельно в IndexedDB `workdesk_helpdesk_attachments`.
- В текущем интерфейсе можно архивировать всю историю разом, открывать архив и восстанавливать отдельные заявки или все записи.
- Вложения хранятся в IndexedDB (`workdesk_helpdesk_attachments`), object store `attachments`; карточка заявки содержит стабильный внутренний `id`, по которому вложения индексируются.
- `js/attachments.js` отвечает за выбор файлов, Ctrl+V изображений в textarea `problem`, вертикальный список миниатюр, просмотр, изменение подписи и удаление.
- Не переносить бинарные данные вложений в `call_requests_v2` и не сохранять Base64 в localStorage. Допустимый размер одного файла в текущем интерфейсе — 25 МБ.
- Архив по умолчанию показывает отдельные группы по дате архивации; фильтр даты — одно текстовое поле с календарным значком справа; поле остаётся редактируемым после выбора даты в календаре. Сброс фильтра показывает все дни.
- WorkLog desktop: SQLite `worklog.sqlite`, путь через Tauri `app.path().app_data_dir()`.
- WorkLog browser preview: отдельный localStorage `helpdesk_worklog_entries_v1`.
- Хранилища не объединены и не синхронизируются.
- Не удалять данные, не пересоздавать БД, не менять identifier.
- Сохранность данных при обновлении проверять отдельно.

## Технологии и архитектура

HTML/CSS/JavaScript ES modules + Vite multipage, Tauri 2 + Rust, SQLite через `rusqlite`, NSIS installer. Основной backend: `src-tauri/src/main.rs`. Updater client: `js/updater.js`. Release overlay script: `scripts/prepare-updater-config.mjs`.

## Updater и релизы

Updater проверяет обновления через 3 секунды после запуска, далее каждые 60 секунд и вручную; перед установкой запрашивает согласие, после установки перезапускает приложение.

Tracked `src-tauri/tauri.conf.json` сохраняет placeholder public key и `createUpdaterArtifacts=false`. Подписанная CI-сборка формирует временную конфигурацию из GitHub Variable `TAURI_UPDATER_PUBLIC_KEY` и Secrets `TAURI_SIGNING_PRIVATE_KEY`, `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`. Не передавать приватный ключ или пароль в чат/репозиторий.

Единый workflow: `.github/workflows/desktop-check.yml`. Обычный push создаёт проверочный NSIS installer artifact. Commit message с маркером `[release]` переключает workflow на подписанную сборку и публикацию; `tauri-apps/tauri-action@v1` создаёт тег, GitHub Release, EXE, подпись и `latest.json`. Отдельный ZIP updater asset не ожидается.

Первый переход с WorkDesk 0.1.0, содержащего placeholder key, на подписанную версию 0.1.1 нужно было выполнить вручную. Пользователь ранее подтвердил успешное получение и установку одного обновления через встроенный механизм.

## Обязательные правила GitHub

- Все новые разработки — только в `worklog-tauri-bootstrap`.
- Один логически завершённый набор файлов — один commit и один push.
- Для multi-file использовать Git Data API: blobs → один tree → один commit → одно обновление branch ref.
- Не делать последовательные update_file для отдельных файлов — это создаёт лишние commits и Actions.
- Перед push проверить, что предыдущие Actions завершены; не отправлять новый push при queued/in-progress.
- Перед обновлением ref сверить актуальный HEAD и использовать expected SHA; force не применять.
- Не force push, не переписывать историю, не удалять и не массово отменять Actions без разрешения.
- Не менять `main` и backup branches без разрешения.
- Не запускать повторные сборки без необходимости.
- Код и связанную документацию коммитить вместе.
- Не публиковать private keys, пароли, токены и пользовательские данные.
- Успешная CI-сборка не равна runtime-проверке.

## Следующие шаги

1. Проверить на Windows новую панель вложений: добавление, вставку изображения через Ctrl+V, просмотр, подпись, удаление и повторное открытие заявки.
2. Проверить сохранность Help Desk localStorage и WorkLog SQLite после обновления.
3. Проверить иконку, меню Пуск и поведение окна напоминания на Windows.
4. Вести задачи из `docs/ROADMAP.md`; обновлять документацию вместе с кодом.

## Стартовый запрос

«Продолжаем WorkDesk. Прочитай README.md, README-WINDOWS.md, docs/PROJECT-PASSPORT.md, docs/ARCHITECTURE.md, docs/DEVELOPMENT-STATUS.md, docs/ROADMAP.md и docs/UPDATER.md. Проверь актуальный HEAD и CI ветки worklog-tauri-bootstrap. Не меняй main и резервные ветки. Сохраняй два самостоятельных портала и их данные. Все связанные изменения выполняй одним commit и одним push через Git Data API. Не запускай новый push, пока предыдущие Actions не завершились. Обновляй документацию вместе с кодом и не выдавай compile за runtime test»».
