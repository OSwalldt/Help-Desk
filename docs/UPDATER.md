# Встроенное обновление WorkDesk

## Текущий опубликованный релиз

- Версия в текущем release commit: `0.1.18` (публикация ожидает завершения Actions).
- GitHub Release: https://github.com/OSwalldt/Help-Desk/releases/tag/v0.1.18.
- Release workflow публикует тег и assets через `tauri-apps/tauri-action@v1`.
- Assets релиза: `WorkDesk_0.1.18_x64-setup.exe`, `WorkDesk_0.1.18_x64-setup.exe.sig` и `latest.json` (ожидаемые assets).
- Отдельного ZIP updater-пакета в текущей конфигурации нет.

## Схема публикации

Единый workflow: `.github/workflows/desktop-check.yml`.

- Обычный push в `worklog-tauri-bootstrap` запускает проверочную Windows-сборку NSIS и загружает Actions artifact `WorkDesk-Windows-Installer` на 14 дней.
- Commit, сообщение которого содержит маркер `[release]`, запускает подписанную сборку и публикацию GitHub Release вместо обычной artifact build.
- Для релизного commit workflow сам создаёт тег `v<version>`, GitHub Release, Windows NSIS installer, его подпись и `latest.json` через `tauri-apps/tauri-action@v1`.
- Отдельного tag-triggered workflow нет: публикация управляется одним последовательным запуском.
- Workflow использует `windows-latest` и `GITHUB_TOKEN` с `contents: write`; дополнительный PAT не нужен.

## Подготовка релизной сборки

`scripts/prepare-updater-config.mjs`:
- проверяет наличие `TAURI_UPDATER_PUBLIC_KEY`;
- сверяет версии в `src-tauri/tauri.conf.json`, `package.json` и `src-tauri/Cargo.toml`;
- проверяет SemVer;
- создаёт временный `src-tauri/tauri.release.conf.json` с `createUpdaterArtifacts=true`, публичным ключом и `requireSignedVersion=true`;
- передаёт версию в следующий шаг workflow.

В отслеживаемом `src-tauri/tauri.conf.json` намеренно остаётся placeholder публичного ключа, а `createUpdaterArtifacts=false`. Скрипт формирует release overlay на CI перед подписанной сборкой. Обычная проверочная сборка не публикуется как подписанный релиз.

## Настроенные ключи

Владелец подтвердил добавление в **Settings → Secrets and variables → Actions**:

- Repository Variable: `TAURI_UPDATER_PUBLIC_KEY`.
- Repository Secret: `TAURI_SIGNING_PRIVATE_KEY`.
- Repository Secret: `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.

Ключевая пара создана локально через Minisign 2.0.1. Значения секретов не запрашивать и не публиковать. Приватный ключ и пароль необходимо хранить в отдельной резервной копии.

## Клиентская проверка

Клиент находится в `js/updater.js`.

- Проверка выполняется через 3 секунды после запуска.
- Далее проверка повторяется каждые 60 секунд.
- Есть ручная проверка через круглую кнопку со значком обновления в шапке; подсказка и aria-label: «Проверить обновления». При наведении значок покачивается, во время запроса вращается, при загрузке пульсирует.
- Архивация доступна только массово из общей панели истории; отдельной архивации из карточки нет. Восстановление отдельных заявок и всех записей доступно из архива; вложения остаются привязаны к ID заявки.
- Перед загрузкой и установкой показывается запрос подтверждения.
- После `downloadAndInstall()` приложение перезапускается.
- Отклонённая пользователем версия сохраняется как отклонённая; автоматический повторный prompt для той же версии не показывается до ручной проверки.

Endpoint updater: `https://github.com/OSwalldt/Help-Desk/releases/latest/download/latest.json`.

Пользователь ранее подтвердил успешное получение и установку обновления через встроенный механизм. Это не является подтверждением установки WorkDesk 0.1.18 на текущем компьютере или сохранности данных после всех переходов.

## Первый переход с версии 0.1.0

WorkDesk `0.1.0` был собран с placeholder public key `REPLACE_WITH_TAURI_UPDATER_PUBLIC_KEY`; он не может проверить подпись нового пакета. Переход на первую подписанную версию `0.1.1` требуется выполнить вручную, запустив подписанный EXE поверх текущего приложения. Не удалять приложение перед установкой.

После установки подписанной версии последующие релизы предназначены для встроенного обновления. Перед обновлением сделайте резервную копию Help Desk WebView localStorage и WorkLog SQLite из Tauri app-data directory. Сохранность данных после каждого обновления отдельно проверять; успешная сборка или публикация не доказывает сохранность данных.

## Как выпустить новую версию

1. Увеличить версию одинаково в `src-tauri/tauri.conf.json`, `package.json` и `src-tauri/Cargo.toml`.
2. Обновить относящуюся к релизу документацию.
3. Убедиться, что предыдущие GitHub Actions завершились.
4. Создать один commit с маркером `[release]` в сообщении и отправить его в `worklog-tauri-bootstrap`.
5. Дождаться одного workflow run. Он соберёт, подпишет и опубликует релиз с тегом, соответствующим версии приложения.
6. Проверить Actions, Release assets, тег и latest release. Наличие `latest.json` как asset подтверждать отдельно; содержимое манифеста читать отдельно при необходимости.

Если commit не содержит `[release]`, публикуется только проверочный installer artifact.

## Проверки и ограничения

- Успешная CI-сборка подтверждает сборку/публикацию, но не реальную установку, runtime auto-update или сохранность пользовательских данных.
- Для v0.1.17 проверены Windows installer `.exe`, подпись `.exe.sig` и `latest.json`; assets v0.1.18 будут проверены после завершения release workflow.
- Отдельный ZIP updater-архив не является ожидаемым asset в текущей конфигурации `updaterJsonPreferNsis: true`.
- Проверять обновление с предыдущей подписанной версии, отказ пользователя от установки, сохранность данных и обработку неверной подписи.
- Не менять identifier `ru.oswalldt.helpdesk-worklog`.
- Help Desk localStorage и IndexedDB для вложений, а также WorkLog SQLite остаются отдельными хранилищами.
- Счётчик вложений в карточках читает только количество записей по индексу IndexedDB `ticketId`; содержимое файлов не переносится и не включается в данные карточки. Индикатор позиционируется абсолютно в существующем нижнем отступе и не влияет на геометрию карточек.
- Архивация Help Desk не переносит заявки в отдельную БД и не удаляет их из `call_requests_v2`; бинарные вложения хранятся в IndexedDB `workdesk_helpdesk_attachments` и сохраняют связь с карточкой по внутреннему `id`; фильтрация архива по дням использует сохранённое поле `archivedAt`; ручной ввод даты и календарь используют одно поле; значок календаря расположен внутри поля справа.

Официальные источники:
- https://v2.tauri.app/plugin/updater/
- https://github.com/tauri-apps/tauri-action
- https://v2.tauri.app/distribute/pipelines/github/
