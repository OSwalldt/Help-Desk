# Передача проекта другой ИИ

Обязательная точка входа для нового чата или разработчика.

## Репозиторий и правила

- Репозиторий: https://github.com/OSwalldt/Help-Desk
- Рабочая ветка: `worklog-tauri-bootstrap`.
- Не менять `main` и резервные ветки без разрешения.
- Backup: `backup/pre-worklog-2026-12-14`, `backup/worklog-before-desktop-2026-12-14`.
- Проверить актуальный HEAD перед работой; не полагаться на записанный SHA.
- Пользователь подтвердил работу установленной desktop-версии.
- Путь установки: `C:\Users\User\AppData\Local\Help Desk + WorkLog`.

## Читать перед работой

1. README.md
2. docs/PROJECT-PASSPORT.md
3. docs/ARCHITECTURE.md
4. docs/DEVELOPMENT-STATUS.md
5. docs/ROADMAP.md
6. docs/UPDATER.md
7. README-WINDOWS.md

После чтения проверить актуальный HEAD, последние commits и затрагиваемые исходники.

## Имя и ограничения

- Имя desktop-приложения: WorkDesk.
- Внутренние порталы сохраняют названия Help Desk и WorkLog.
- Tauri identifier остаётся `ru.oswalldt.helpdesk-worklog`.
- Значок генерируется `scripts/prepare-icon.mjs` перед запуском Tauri CLI.

## Цель и ограничения

Одно Windows desktop приложение с двумя отдельными порталами Help Desk и WorkLog. Сохранять навигацию между ними. Не переписывать стабильный Help Desk без необходимости. Не считать localStorage и SQLite общей БД. Не менять Tauri identifier `ru.oswalldt.helpdesk-worklog`. Не удалять данные. Не публиковать приватные ключи, пароли и токены.

## Состояние updater

- Ветка содержит клиентский каркас Tauri Updater.
- `js/updater.js`: проверка через 3 секунды после запуска и далее каждые 60 секунд (`CHECK_INTERVAL_MS = 60_000`).
- Ручная кнопка проверки есть в обоих порталах.
- Пользователь подтверждает установку; отказ от версии запоминается, сервер продолжает опрашиваться.
- Rust plugins и capability permissions добавлены.
- Реальное обновление пока НЕ готово: публичный ключ placeholder, `createUpdaterArtifacts=false`, GitHub Actions Secrets и GitHub Releases не настроены.
- Следующий шаг: CI, затем локальная генерация ключа пользователем. В чат передать только public key; private key и пароль добавить в GitHub Actions Secrets самостоятельно.
- Инструкции: docs/UPDATER.md.

## Правила разработки

- Русский язык, конкретные действия, честный статус.
- Продолжать в существующей тестовой ветке.
- Не делать несвязанные commits.
- Существенные изменения кода и соответствующую документацию коммитить вместе.
- Не запускать стабильный release на каждый push.
- Не менять main и backup branches без разрешения.

## Следующий шаг

1. Проверить CI текущего commit.
2. Если успешно — установить тестовую сборку поверх предыдущей.
3. Создать Tauri signer key pair локально по docs/UPDATER.md.
4. Передать только public key.
5. Добавить private key/password в GitHub Actions Secrets самостоятельно.
6. Включить updater artifacts, добавить release workflow, опубликовать test prerelease и проверить upgrade.

## Стартовый запрос другой ИИ

«Продолжаем WorkDesk. Прочитай README.md, docs/PROJECT-PASSPORT.md, docs/ARCHITECTURE.md, docs/DEVELOPMENT-STATUS.md, docs/ROADMAP.md, docs/UPDATER.md, docs/AI-HANDOFF.md и README-WINDOWS.md. Проверь актуальный HEAD и CI ветки worklog-tauri-bootstrap. Не меняй main и резервные ветки. Продолжай с DEVELOPMENT-STATUS.md и обновляй документацию вместе с существенными изменениями кода».
