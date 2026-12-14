# Передача проекта WorkDesk другой ИИ

Обязательная точка входа для нового чата. Документация помогает сориентироваться, но перед действиями актуальный GitHub HEAD и код — источник истины.

## Репозиторий и правила

- Репозиторий: https://github.com/OSwalldt/Help-Desk
- Рабочая ветка: `worklog-tauri-bootstrap`.
- Не менять `main` и резервные ветки без разрешения.
- Backups: `backup/pre-worklog-2026-12-14`, `backup/worklog-before-desktop-2026-12-14`.
- HEAD перед этим документационным обновлением: `bb89688f0a52742bf1ce1881b0f30bbc6bbf1598`; после коммита проверить новый HEAD.
- Перед каждой задачей получить актуальный HEAD, последние commits и CI.

## Читать перед работой

1. README.md
2. docs/PROJECT-PASSPORT.md
3. docs/ARCHITECTURE.md
4. docs/DEVELOPMENT-STATUS.md
5. docs/ROADMAP.md
6. docs/UPDATER.md
7. README-WINDOWS.md

## Название и цель

Desktop-приложение — **WorkDesk**. Внутренние самостоятельные порталы — **Help Desk** и **WorkLog**. Tauri identifier `ru.oswalldt.helpdesk-worklog` не менять без анализа.

Одно Windows desktop-приложение Tauri 2 с сохранением перехода Help Desk ↔ WorkLog. Не объединять порталы в один экран и не переписывать стабильный Help Desk без необходимости.

WorkLog: одна активная деятельность, напоминание каждые 15 минут, пропуски не заполнять фиктивно. Не добавлять дублирующий таймер задач: пользователь уже фиксирует время задач в Help Desk.

## Хранилища

- Help Desk: WebView localStorage.
- WorkLog desktop: SQLite `worklog.sqlite`, путь через Tauri `app.path().app_data_dir()`.
- WorkLog browser preview: отдельный localStorage `helpdesk_worklog_entries_v1`.
- Хранилища не объединены и не синхронизируются.
- Миграция старых заявок не требуется.
- Не удалять данные, не пересоздавать БД, не менять identifier.

## Сборка и updater

На 14.12.2026 последний подтверждённый Actions run #30: https://github.com/OSwalldt/Help-Desk/actions/runs/49258729153, commit `bb89688`. Windows NSIS build и upload artifact завершились success. Artifact `WorkDesk-Windows-Installer`, хранится 14 дней. Это не runtime-тест.

Пользователь ранее подтвердил работу основных функций предыдущей desktop-сборки. Прежний путь установки до переименования: `C:\Users\User\AppData\Local\Help Desk + WorkLog`. Новый путь и установка поверх старой версии не проверены.

Updater client skeleton подключён: проверка через 3 секунды после запуска, далее каждые 60 секунд, ручная проверка, согласие до установки. Реальная доставка не активирована: public key placeholder, `createUpdaterArtifacts=false`, signing secrets, release workflow и `latest.json` отсутствуют. Не называть updater работающим.

Иконка генерируется `scripts/prepare-icon.mjs` перед npm-командами Tauri; Cargo fallback находится в `src-tauri/build.rs`. Текущая генерация создаёт минимальную иконку, не оригинальный ImageGen asset. Desktop shortcut отдельно не подтверждён настройкой.

## Обязательные правила GitHub

- Все разработки — только в `worklog-tauri-bootstrap`.
- Один логически завершённый набор файлов — один commit и один push.
- Для многфайловых изменений Git Data API: blobs → один tree → один commit → одно обновление branch ref.
- Не делать одиночные file-update операции по очереди: каждый такой commit может инициировать Actions.
- Перед обновлением ref сверить HEAD и использовать expected SHA; force не применять.
- Не force push, не переписывать историю, не удалять и не массово отменять Actions без разрешения.
- Не запускать лишние сборки.
- Код и документацию коммитить вместе.
- В финале указывать commit и фактический CI status; compile не выдавать за runtime test.

## Следующие шаги

1. Установить последний успешный artifact на Windows, не удаляя старую версию вручную.
2. Сделать резервную копию данных.
3. Проверить установку поверх прежней версии, оба портала, навигацию, WorkLog и напоминания.
4. Проверить иконку, меню Пуск и desktop shortcut.
5. Проверить сохранность localStorage и SQLite.
6. Затем отдельно настраивать подписанный updater.

## Стартовый запрос

«Продолжаем WorkDesk. Прочитай README.md, docs/PROJECT-PASSPORT.md, docs/ARCHITECTURE.md, docs/DEVELOPMENT-STATUS.md, docs/ROADMAP.md, docs/UPDATER.md, docs/AI-HANDOFF.md и README-WINDOWS.md. Проверь актуальный HEAD и CI ветки worklog-tauri-bootstrap. Не меняй main и резервные ветки. Сохраняй два самостоятельных портала и данные. Все связанные изменения выполняй одним commit и одним push через Git Data API. Не запускай лишние Actions. Обновляй документацию вместе с кодом».
