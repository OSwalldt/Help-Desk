# Встроенное обновление WorkDesk

Актуально на 14.12.2026. Рабочая ветка: `worklog-tauri-bootstrap`.

## Что подготовлено в репозитории

- Клиент Tauri Updater: проверка через 3 секунды после запуска, затем раз в 60 секунд; ручная проверка; запрос согласия до установки.
- Rust/JS updater и process plugins, capability permissions.
- Отдельный release workflow `.github/workflows/release.yml`, который запускается только при push SemVer-тега `v*`.
- Workflow использует `tauri-apps/tauri-action@v1`: подписывает сборку, публикует GitHub Release и генерирует `latest.json` с NSIS updater asset.
- Скрипт `scripts/prepare-updater-config.mjs` проверяет совпадение версии в `tauri.conf.json`, `package.json`, `Cargo.toml` и тега. Он создаёт временный release overlay с `createUpdaterArtifacts=true`, публичным ключом и `requireSignedVersion=true`.
- Обычная CI-сборка не использует приватный ключ и не включает updater artifacts.

**Автообновление пока не активировано:** необходимо создать ключевую пару и добавить ключи в настройки GitHub. Не запускать release tag до этого.

## Настройка ключей без локального проекта

Не прикладывать приватный ключ к issue, commit, artifact или чату. Репозиторий публичный, поэтому нельзя передавать приватный ключ через GitHub Actions artifact.

1. Откройте страницу создания Codespace для рабочей ветки:  
   https://github.com/codespaces/new?repo=OSwalldt%2FHelp-Desk&ref=worklog-tauri-bootstrap
2. Создайте Codespace и дождитесь открытия VS Code в браузере.
3. В терминале Codespaces выполните:

   ```bash
   npm install
   mkdir -p "$HOME/.tauri"
   npm run tauri signer generate -- --ci --password "" --write-keys "$HOME/.tauri/workdesk.key"
   ```

4. Команда выведет публичный ключ в терминал. Скопируйте его отдельно. Приватный ключ находится в `$HOME/.tauri/workdesk.key`; откройте файл в редакторе Codespaces и скопируйте всё содержимое. Не публикуйте его и не вставляйте в чат.
5. В репозитории откройте **Settings → Secrets and variables → Actions**:
   - В **Variables** создайте `TAURI_UPDATER_PUBLIC_KEY` и вставьте публичный ключ.
   - В **Secrets** создайте `TAURI_SIGNING_PRIVATE_KEY` и вставьте содержимое приватного ключа.
   - `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` не требуется для ключа, созданного указанной командой с пустым паролем. Если выберете пароль, сохраните его в одноимённом Secret.
6. Убедитесь, что приватный ключ сохранён в надёжном личном хранилище. Он нужен для всех будущих выпусков. Не удаляйте Codespace, пока не проверили, что ключ сохранён в Secret и в отдельной резервной копии. После этого Codespace можно удалить.

Codespaces может запросить подтверждение условий использования или тарификации GitHub. Не продолжайте, если GitHub показывает неожиданные платные расходы.

## Выпуск обновления

Релиз не создаётся обычным push в ветку. После настройки ключей:

1. Изменить версию приложения одновременно в:
   - `src-tauri/tauri.conf.json`
   - `src-tauri/Cargo.toml`
   - `package.json`
2. Создать и отправить тег, точно соответствующий версии, например `v0.1.1`.
3. Workflow проверит версию, соберёт NSIS installer и подписанный updater archive, затем опубликует GitHub Release и `latest.json`.
4. Проверить успешное завершение Actions и наличие в Release установщика, updater ZIP, подписи и `latest.json`.

Пока ключи не добавлены, release workflow завершится с понятной ошибкой до сборки. Не создавать тег текущей версии `v0.1.0`: он не является обновлением для уже установленной `0.1.0`.

## Формат и безопасность

- Endpoint: `https://github.com/OSwalldt/Help-Desk/releases/latest/download/latest.json`.
- Для Windows используется ключ платформы `windows-x86_64`.
- Обновляется подписанный NSIS updater archive (`.nsis.zip`), а не только обычный EXE installer.
- Публичный ключ хранится в release overlay и в конфигурации updater при сборке; приватный ключ доступен только через GitHub Actions Secret.
- `requireSignedVersion=true` связывает подписанный пакет с объявленной версией.
- Workflow запускается только по SemVer-тегу; он не создаёт релиз при обычном push.
- Не заменять и не терять приватный ключ. При компрометации потребуется отдельная процедура смены ключа; уже установленные клиенты доверяют текущему public key.

## Сохранность данных

- Не менять identifier `ru.oswalldt.helpdesk-worklog`.
- Не удалять SQLite `worklog.sqlite` и Help Desk WebView localStorage.
- До первого обновления сделать резервную копию пользовательских данных.
- Проверить установку поверх существующей версии и сохранность обоих хранилищ.

## Текущие ограничения и проверки

- [x] Клиентская проверка и запрос подтверждения реализованы.
- [x] Release workflow подготовлен, запускается только по тегу.
- [x] Проверка SemVer и синхронности трёх версий реализована.
- [ ] Создать signing key pair и настроить GitHub Variable/Secrets.
- [ ] Выпустить первый подписанный релиз с версией выше установленной.
- [ ] Проверить обнаружение обновления с GitHub Releases.
- [ ] Проверить отказ от установки и ручную проверку.
- [ ] Проверить установку и сохранность Help Desk localStorage и WorkLog SQLite.
- [ ] Проверить отклонение пакета с неверной подписью.

## Официальные источники

- https://v2.tauri.app/plugin/updater/
- https://v2.tauri.app/reference/cli/
- https://github.com/tauri-apps/tauri-action
