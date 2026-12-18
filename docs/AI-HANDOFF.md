# Передача проекта WorkDesk другой ИИ

Обязательная точка входа для нового чата. Документация помогает сориентироваться, но перед действиями актуальный GitHub HEAD и код — источник истины.

## Репозиторий и правила

- Репозиторий: https://github.com/OSwalldt/Help-Desk
- Рабочая ветка: `worklog-tauri-bootstrap`.
- Не менять `main` и резервные ветки без разрешения.
- Backups: `backup/pre-worklog-2026-12-14`, `backup/worklog-before-desktop-2026-12-14`.
- HEAD перед подготовкой релиза 0.1.2: `c9ae8fe2c13073566565a92f67a33a8152143b08`; перед действиями всё равно проверить актуальную ветку.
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

Общая верхняя панель обеих страниц должна сохранять единый порядок справа: Help Desk → WorkLog → Проверить обновления → переключатель темы. Левый край бренда выровнен по основному рабочему блоку: Help Desk form-section, WorkLog worklog-panel. Название переключателя — «Тёмная тема» в светлом режиме и «Светлая тема» в тёмном.

## Хранилища

- Help Desk: WebView localStorage.
- WorkLog desktop: SQLite `worklog.sqlite`, путь через Tauri `app.path().app_data_dir()`.
- WorkLog browser preview: отдельный localStorage `helpdesk_worklog_entries_v1`.
- Хранилища не объединены и не синхронизируются.
- Миграция старых заявок не требуется.
- Не удалять данные, не пересоздавать БД, не менять identifier.

## Сборка и updater

Последний подтверждённый Windows CI run: #36, commit `c9ae8fe2c13073566565a92f67a33a8152143b08`, success:
https://github.com/OSwalldt/Help-Desk/actions/runs/50245376588

Updater client подключён: проверка через 3 секунды после запуска, далее каждые 60 секунд, ручная проверка и согласие до установки.

Единый release workflow — `.github/workflows/desktop-check.yml`:
- Обычный push в `worklog-tauri-bootstrap` создаёт Windows installer artifact.
- Commit message с маркером `[release]` переключает тот же workflow на подписанную сборку и публикацию.
- `scripts/prepare-updater-config.mjs` проверяет совпадение SemVer в `tauri.conf.json`, `package.json`, `Cargo.toml`, создаёт временный release overlay и передаёт версию в следующий шаг.
- `tauri-apps/tauri-action@v1` автоматически создаёт тег версии, GitHub Release, подписанный updater archive и `latest.json`.
- Workflow использует `GITHUB_TOKEN` с permission `contents: write`; дополнительный PAT не нужен.
- Стандартный `windows-latest` runner; не использовать Larger Runners.
- Отдельного tag-triggered `release.yml` больше нет.

**Ключи готовы со стороны владельца:**
- Ключевая пара создана локально через Minisign 2.0.1 в Ed25519-режиме.
- Владелец подтвердил добавление Repository Variable `TAURI_UPDATER_PUBLIC_KEY` и Secrets `TAURI_SIGNING_PRIVATE_KEY`, `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.
- Не запрашивать содержимое ключей или пароль и не пытаться получать их через чат.
- Приватный ключ и пароль должны иметь резервную копию на стороне владельца.

Подписанный релиз `v0.1.1` уже опубликован. WorkDesk `0.1.0` был собран с placeholder public key, поэтому переход с неё на версию с реальным ключом требует ручной установки подписанного EXE. Commit `[release] WorkDesk 0.1.2` предназначен для проверки автоматической публикации по новой схеме.

Не публиковать private key, пароль, токены и пользовательские данные. Не создавать следующий tag, пока предыдущий Actions run не завершился.

## Обязательные правила GitHub

- Все разработки — только в `worklog-tauri-bootstrap`.
- Один логически завершённый набор файлов — один commit и один push.
- Для многфайловых изменений Git Data API: blobs → один tree → один commit → одно обновление branch ref.
- Не делать одиночные file-update операции по очереди: каждый такой commit может инициировать Actions.
- Перед обновлением ref сверить HEAD и использовать expected SHA; force не применять.
- Перед следующим push проверить Actions и дождаться завершения предыдущих запусков.
- Не force push, не переписывать историю, не удалять и не массово отменять Actions без разрешения.
- Не запускать лишние сборки.
- Код и документацию коммитить вместе.
- В финале указывать commit и фактический CI status; compile не выдавать за runtime test.

## Следующие шаги

1. Проверить завершение Actions для commit `[release] WorkDesk 0.1.2`.
2. Подтвердить автоматическое создание тега `v0.1.2`, GitHub Release и наличие installer, updater archive, signatures и `latest.json`.
3. Если на компьютере всё ещё `0.1.0`, сделать резервную копию Help Desk localStorage и WorkLog SQLite, затем вручную установить подписанный EXE поверх текущего приложения.
4. Если установлена подписанная `0.1.1`, проверить поиск и установку `0.1.2` через встроенный Updater.
5. Проверить сохранность обоих хранилищ после установки/обновления.

## Стартовый запрос

«Продолжаем WorkDesk. Прочитай README.md, docs/PROJECT-PASSPORT.md, docs/ARCHITECTURE.md, docs/DEVELOPMENT-STATUS.md, docs/ROADMAP.md, docs/UPDATER.md, docs/AI-HANDOFF.md и README-WINDOWS.md. Проверь актуальный HEAD и CI ветки worklog-tauri-bootstrap. Не меняй main и резервные ветки. Сохраняй два самостоятельных портала и данные. Все связанные изменения выполняй одним commit и одним push через Git Data API. Не запускай лишние Actions и не создавай новый запуск, пока предыдущий не завершился. Обновляй документацию вместе с кодом».

