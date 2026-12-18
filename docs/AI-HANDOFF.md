# Передача проекта WorkDesk другой ИИ

Обязательная точка входа для нового чата. Документация помогает сориентироваться, но перед действиями актуальный GitHub HEAD и код — источник истины.

## Репозиторий и правила

- Репозиторий: https://github.com/OSwalldt/Help-Desk
- Рабочая ветка: `worklog-tauri-bootstrap`.
- Не менять `main` и резервные ветки без разрешения.
- Backups: `backup/pre-worklog-2026-12-14`, `backup/worklog-before-desktop-2026-12-14`.
- Последний опубликованный релизный commit: `b96ac6f89dd452d3c58866fd8dfa60e93b4f1a2c` (WorkDesk 0.1.2). Последний UI commit: `ff1ad07412eb7ead552ebae7a3319cacffd6d70d`. Перед началом работы получить актуальный HEAD рабочей ветки.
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

Общая верхняя панель обеих страниц: кнопка проверки обновлений находится в левой группе рядом с брендом; справа — короткая ссылка на соседний раздел и переключатель темы. На странице Help Desk ссылка отображается как `WL`, на WorkLog — как `HD`. Левый край бренда выровнен по основному рабочему блоку. Название переключателя — «Тёмная тема» в светлом режиме и «Светлая тема» в тёмном.

Ширина рабочих карточек синхронизирована: Help Desk `form-section` и WorkLog `worklog-content` используют `max-width: 1144px`. Ширину WorkLog не увеличивать независимо от Help Desk; это приводит к визуальному рывку при переключении.

## Хранилища

- Help Desk: WebView localStorage.
- WorkLog desktop: SQLite `worklog.sqlite`, путь через Tauri `app.path().app_data_dir()`.
- WorkLog browser preview: отдельный localStorage `helpdesk_worklog_entries_v1`.
- Хранилища не объединены и не синхронизируются.
- Миграция старых заявок не требуется.
- Не удалять данные, не пересоздавать БД, не менять identifier.

## Сборка и updater

Последний подтверждённый релизный run: #37, commit `b96ac6f89dd452d3c58866fd8dfa60e93b4f1a2c`, success:
https://github.com/OSwalldt/Help-Desk/actions/runs/50246792552

Последний UI run: #38, commit `ff1ad07412eb7ead552ebae7a3319cacffd6d70d`, success:
https://github.com/OSwalldt/Help-Desk/actions/runs/50249645509

Пользователь подтвердил, что встроенное обновление успешно обнаружилось и установилось.

Updater client подключён: проверка через 3 секунды после запуска, далее каждые 60 секунд, ручная проверка и согласие до установки.

Единый release workflow — `.github/workflows/desktop-check.yml`:
- Обычный push в `worklog-tauri-bootstrap` создаёт Windows installer artifact.
- Commit message с маркером `[release]` переключает тот же workflow на подписанную сборку и публикацию.
- `scripts/prepare-updater-config.mjs` проверяет совпадение SemVer в `tauri.conf.json`, `package.json`, `Cargo.toml`, создаёт временный release overlay и передаёт версию в следующий шаг.
- `tauri-apps/tauri-action@v1` автоматически создаёт тег версии, GitHub Release, Windows installer, подпись и `latest.json`.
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

1. Перед изменениями проверить актуальный HEAD и состояние GitHub Actions.
2. Не менять `main` и резервные ветки; не переписывать историю и не применять force push.
3. Связанные изменения отправлять одним commit и одним push; дождаться предыдущих Actions перед следующим push.
4. При публикации релиза проверять автоматический тег, GitHub Release, EXE, EXE signature и `latest.json`.
5. Сохранять пользовательские данные Help Desk localStorage и WorkLog SQLite.

## Стартовый запрос

«Продолжаем WorkDesk. Прочитай README.md, docs/PROJECT-PASSPORT.md, docs/ARCHITECTURE.md, docs/DEVELOPMENT-STATUS.md, docs/ROADMAP.md, docs/UPDATER.md, docs/AI-HANDOFF.md и README-WINDOWS.md. Проверь актуальный HEAD и CI ветки worklog-tauri-bootstrap. Не меняй main и резервные ветки. Сохраняй два самостоятельных портала и данные. Все связанные изменения выполняй одним commit и одним push через Git Data API. Не запускай лишние Actions и не создавай новый запуск, пока предыдущий не завершился. Обновляй документацию вместе с кодом».

