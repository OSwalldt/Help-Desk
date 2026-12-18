# Передача проекта WorkDesk другой ИИ

Обязательная точка входа для нового чата. Документация помогает сориентироваться, но перед действиями актуальный GitHub HEAD и код — источник истины.

## Репозиторий и правила

- Репозиторий: https://github.com/OSwalldt/Help-Desk
- Рабочая ветка: `worklog-tauri-bootstrap`.
- Не менять `main` и резервные ветки без разрешения.
- Backups: `backup/pre-worklog-2026-12-14`, `backup/worklog-before-desktop-2026-12-14`.
- Базовый HEAD перед подготовкой первого подписанного релиза: `b924a2458e562dbc3fdcdfe563838171183f3bbd`; после version-bump commit получи новый SHA из GitHub.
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

Предыдущий подтверждённый Windows CI run: #33, commit `b924a2458e562dbc3fdcdfe563838171183f3bbd`, success:
https://github.com/OSwalldt/Help-Desk/actions/runs/49269998135

Updater client skeleton подключён: проверка через 3 секунды после запуска, далее каждые 60 секунд, ручная проверка, согласие до установки.

Release pipeline:
- `.github/workflows/release.yml` запускается только при push tag `v*`.
- `tauri-apps/tauri-action@v1` собирает/подписывает NSIS updater, публикует GitHub Release и updater manifest.
- `scripts/prepare-updater-config.mjs` проверяет совпадение SemVer между tag, `tauri.conf.json`, `package.json`, `Cargo.toml`, затем генерирует временный `src-tauri/tauri.release.conf.json` с updater artifacts, public key и `requireSignedVersion=true`.
- Обычный desktop-check не требует signing key и не создаёт updater artifacts.
- Public repository использует стандартный `windows-latest` runner; стандартные hosted runners в публичных репозиториях GitHub указывает как бесплатные. Не переключаться на Larger Runners.

**Ключи готовы со стороны владельца:**
- Ключевая пара создана локально через Minisign 2.0.1 в Ed25519-режиме.
- Владелец подтвердил добавление Repository Variable `TAURI_UPDATER_PUBLIC_KEY` и Secrets `TAURI_SIGNING_PRIVATE_KEY`, `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.
- Не запрашивать содержимое ключей или пароль и не пытаться получать их через чат. Их значения нельзя прочитать через используемый GitHub API.
- Приватный ключ и пароль должны иметь резервную копию на стороне владельца.

Первая целевая версия — `0.1.1`. Установленная `0.1.0` была собрана с placeholder public key, поэтому переход на первую подписанную `0.1.1` потребует ручной установки нового EXE. В `0.1.1` будет встроен реальный public key из GitHub Variable; после установки этой версии следующие подписанные обновления смогут проходить через встроенный Updater.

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

1. Дождаться завершения единственной CI-сборки после version-bump commit.
2. Если CI успешен, создать тег `v0.1.1` на этом commit; дождаться единственного release workflow.
3. Проверить в Release наличие NSIS installer, updater archive, signature и `latest.json`.
4. До установки сделать резервную копию пользовательских данных; вручную установить подписанную `0.1.1` поверх текущей `0.1.0`.
5. После проверки версии `0.1.1` выпустить следующую тестовую версию и проверить автоматическое обновление.
6. Проверить сохранность Help Desk localStorage и WorkLog SQLite.

## Стартовый запрос

«Продолжаем WorkDesk. Прочитай README.md, docs/PROJECT-PASSPORT.md, docs/ARCHITECTURE.md, docs/DEVELOPMENT-STATUS.md, docs/ROADMAP.md, docs/UPDATER.md, docs/AI-HANDOFF.md и README-WINDOWS.md. Проверь актуальный HEAD и CI ветки worklog-tauri-bootstrap. Не меняй main и резервные ветки. Сохраняй два самостоятельных портала и данные. Все связанные изменения выполняй одним commit и одним push через Git Data API. Не запускай лишние Actions и не создавай новый запуск, пока предыдущий не завершился. Обновляй документацию вместе с кодом».


## Автоматизация публикации

Текущий план релизов реализуется единым `.github/workflows/desktop-check.yml`:
- обычный push — Windows installer artifact;
- commit message с `[release]` — signed updater build + автоматический tag и GitHub Release через `tauri-apps/tauri-action@v1`;
- permission `contents: write`, `GITHUB_TOKEN`; PAT не требуется;
- `scripts/prepare-updater-config.mjs` проверяет совпадение SemVer и генерирует release overlay;
- отдельный tag-triggered workflow больше не нужен.

Перед push проверить актуальный HEAD и все Actions. После установки изменений сначала дождаться CI. Следующим отдельным commit можно проверить реальную публикацию, подняв версию до 0.1.2 и добавив `[release]` в сообщение. Не объединять проверку инфраструктуры и релизный bump в один commit: сначала убедиться, что workflow компилируется.
