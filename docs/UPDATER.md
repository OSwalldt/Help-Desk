# Встроенное обновление WorkDesk

Актуально на 17.12.2026. Рабочая ветка: `worklog-tauri-bootstrap`.

## Что подготовлено в репозитории

- Клиент Tauri Updater: проверка через 3 секунды после запуска, затем раз в 60 секунд; ручная проверка; запрос согласия до установки.
- Rust/JS updater и process plugins, capability permissions.
- Отдельный release workflow `.github/workflows/release.yml`, который запускается только при push SemVer-тега `v*`.
- Workflow использует `tauri-apps/tauri-action@v1`: подписывает сборку, публикует GitHub Release и генерирует `latest.json` с NSIS updater asset.
- Скрипт `scripts/prepare-updater-config.mjs` проверяет совпадение версии в `tauri.conf.json`, `package.json`, `Cargo.toml` и тега. Он создаёт временный release overlay с `createUpdaterArtifacts=true`, публичным ключом и `requireSignedVersion=true`.
- Обычная CI-сборка не использует приватный ключ и не включает updater artifacts.
- Стандартные GitHub-hosted runners для публичных репозиториев бесплатны; workflow использует стандартный `windows-latest`, не Larger Runner.

## Ключи подписи

Ключевая пара создана владельцем локально через официальный Minisign 2.0.1 с Ed25519 (`-G -E`). PowerShell-скрипт `Generate-WorkDesk-UpdaterKeys.ps1` преобразовал оба key-box в Base64-представление, которое ожидает Tauri CLI.

Владелец подтвердил, что добавил значения в **Settings → Secrets and variables → Actions**:

- **Repository Variable:** `TAURI_UPDATER_PUBLIC_KEY` — содержимое `TAURI_UPDATER_PUBLIC_KEY.txt`.
- **Repository Secret:** `TAURI_SIGNING_PRIVATE_KEY` — содержимое `TAURI_SIGNING_PRIVATE_KEY.txt`.
- **Repository Secret:** `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` — пароль, заданный при создании Minisign key pair.

Значения секретов нельзя прочитать через используемый GitHub API. Их фактическая пригодность проверится release workflow во время подписанной сборки. Не просить владельца отправлять ключи или пароль в чат.

Локальные файлы:
- `workdesk.key` — зашифрованный исходный приватный Minisign key.
- `workdesk.key.pub` — исходный публичный Minisign key.
- `TAURI_SIGNING_PRIVATE_KEY.txt` — Base64-ключ для GitHub Secret, приватный.
- `TAURI_UPDATER_PUBLIC_KEY.txt` — Base64 public key для GitHub Variable.

Приватные файлы и пароль должны иметь отдельную надёжную резервную копию. Не прикладывать их к issue, commit, artifact, email или чату. Не терять приватный ключ: уже установленные клиенты доверяют встроенному public key и не смогут просто принять обновления, подписанные другим ключом.

## Первая подписанная версия

Код синхронизируется на версию `0.1.1` в трёх файлах:
- `src-tauri/tauri.conf.json`
- `src-tauri/Cargo.toml`
- `package.json`

Первый тег — `v0.1.1`. Не выпускать текущую установленную версию `0.1.0` повторно.

**Важно о первой установке:** установленная версия WorkDesk `0.1.0` была собрана с placeholder public key `REPLACE_WITH_TAURI_UPDATER_PUBLIC_KEY`. Она не может проверить подпись первого пакета. Поэтому подписанный установщик `0.1.1` пользователь должен будет скачать со страницы GitHub Releases и установить вручную поверх текущей версии. В release build временный overlay встраивает реальный публичный ключ из Repository Variable. После установки `0.1.1` последующие подписанные версии должны проходить через встроенный updater.

## Выпуск обновления

1. Убедиться, что три версии синхронны и совпадают с тегом.
2. Перед созданием тега проверить GitHub Actions и дождаться завершения всех предыдущих запусков.
3. Создать и отправить тег `v0.1.1` на commit с подготовленной версией.
4. Workflow проверит наличие private key и public key, соберёт NSIS installer и подписанный updater archive, затем опубликует GitHub Release и `latest.json`.
5. Проверить успешное завершение Actions и наличие в Release установщика, updater ZIP, подписи и `latest.json`.
6. Пользователь вручную устанавливает `0.1.1` и проверяет запуск и сохранность пользовательских данных.
7. Только после этого подготовить следующую версию и проверить реальное автообновление с `0.1.1`.

Endpoint: `https://github.com/OSwalldt/Help-Desk/releases/latest/download/latest.json`.

Для Windows используется платформа `windows-x86_64`. Обновляется подписанный NSIS updater archive (`.nsis.zip`), а не только обычный EXE installer. `requireSignedVersion=true` связывает подписанный пакет с объявленной версией.

## Сохранность данных и проверка

- Не менять identifier `ru.oswalldt.helpdesk-worklog`.
- Не удалять SQLite `worklog.sqlite` и Help Desk WebView localStorage.
- До ручной установки первого подписанного релиза сделать резервную копию пользовательских данных.
- Проверить установку поверх существующей версии и сохранность обоих хранилищ.
- Проверить обнаружение обновления, отказ от установки, ручную проверку и установку следующей версии.
- Проверить отклонение пакета с неверной подписью.

## Официальные источники

- https://v2.tauri.app/plugin/updater/
- https://v2.tauri.app/reference/cli/
- https://github.com/tauri-apps/tauri-action
- https://docs.github.com/en/actions/concepts/billing-and-usage
