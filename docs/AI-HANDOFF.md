# Передача проекта WorkDesk другой ИИ

Обязательная точка входа для нового чата. Документация помогает сориентироваться, но перед действиями актуальный GitHub HEAD и код — источник истины.

## Репозиторий и правила

- Репозиторий: https://github.com/OSwalldt/Help-Desk
- Рабочая ветка: `worklog-tauri-bootstrap`.
- Не менять `main` и резервные ветки без разрешения.
- Backups: `backup/pre-worklog-2026-12-14`, `backup/worklog-before-desktop-2026-12-14`.
- HEAD после подготовки updater pipeline: `5568d6a8e55448638eb2a185ff903690148fd6c1` (если последующие commits отсутствуют; перед работой перепроверить).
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

Предыдущий подтверждённый Windows NSIS build: Actions run #30, commit `bb89688f0a52742bf1ce1881b0f30bbc6bbf1598`, success. Это CI build, не runtime-test.

Updater client skeleton подключён: проверка через 3 секунды после запуска, далее каждые 60 секунд, ручная проверка, согласие до установки.

В commit `5568d6a8e55448638eb2a185ff903690148fd6c1` подготовлен release pipeline:
- `.github/workflows/release.yml` запускается только при push tag `v*`.
- `tauri-apps/tauri-action@v1` собирает/подписывает NSIS updater, публикует GitHub Release и updater manifest.
- `scripts/prepare-updater-config.mjs` проверяет совпадение SemVer между tag, `tauri.conf.json`, `package.json`, `Cargo.toml`, затем генерирует временный `src-tauri/tauri.release.conf.json` с updater artifacts, public key и `requireSignedVersion=true`.
- Обычный desktop-check не требует signing key и не создаёт updater artifacts.
- Никакой private key не должен попадать в public repository, logs или Actions artifacts.

**Реальная доставка пока не активирована:** владелец должен создать ключ в Codespaces и добавить GitHub Actions Variable `TAURI_UPDATER_PUBLIC_KEY` и Secret `TAURI_SIGNING_PRIVATE_KEY`. Инструкция в `docs/UPDATER.md`. Парольный Secret опционален. Не запускать release tag до настройки ключей. Не выпускать текущую версию `v0.1.0` как обновление для установленной `0.1.0`; сначала синхронно поднять версии в трёх файлах.

Приватный ключ хранить в надёжной резервной копии. Потеря ключа означает, что клиенты, доверяющие текущему public key, не смогут получить обновления с новым ключом без отдельной процедуры смены доверия.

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

1. Владелец создаёт ключевую пару через Codespaces по docs/UPDATER.md, добавляет Variable и Secret, сохраняет private key в резервную копию.
2. Перед первым релизом обновить версию синхронно в `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `package.json`.
3. Создать tag, совпадающий с новой версией; проверить release workflow и наличие подписанных assets/manifest.
4. Проверить автообновление на Windows и сохранность Help Desk localStorage / WorkLog SQLite.
5. Не просить пользователя повторно тестировать desktop app как первый шаг: пользователь уже проверял WorkDesk ранее.

## Стартовый запрос

«Продолжаем WorkDesk. Прочитай README.md, docs/PROJECT-PASSPORT.md, docs/ARCHITECTURE.md, docs/DEVELOPMENT-STATUS.md, docs/ROADMAP.md, docs/UPDATER.md, docs/AI-HANDOFF.md и README-WINDOWS.md. Проверь актуальный HEAD и CI ветки worklog-tauri-bootstrap. Не меняй main и резервные ветки. Сохраняй два самостоятельных портала и данные. Все связанные изменения выполняй одним commit и одним push через Git Data API. Не запускай лишние Actions. Обновляй документацию вместе с кодом».
