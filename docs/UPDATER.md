# Встроенное обновление WorkDesk

## Текущая схема публикации

Единый workflow: `.github/workflows/desktop-check.yml`.

- Обычный push в `worklog-tauri-bootstrap` запускает проверочную Windows-сборку и загружает NSIS EXE как Actions artifact.
- Commit, сообщение которого содержит маркер `[release]`, запускает подписанную сборку и публикацию GitHub Release вместо обычного artifact build.
- Для релизного commit workflow сам создаёт тег `v<version>`, GitHub Release, Windows NSIS installer, его подпись и `latest.json` через `tauri-apps/tauri-action@v1`.
- Отдельный tag-triggered workflow удалён, чтобы публикация управлялась одним последовательным запуском.
- Workflow использует стандартный `windows-latest` runner и `GITHUB_TOKEN` с `contents: write`; дополнительный PAT не требуется.

## Подготовка релизной сборки

`scripts/prepare-updater-config.mjs`:
- проверяет наличие `TAURI_UPDATER_PUBLIC_KEY`;
- сверяет версии в `src-tauri/tauri.conf.json`, `package.json`, `src-tauri/Cargo.toml`;
- проверяет SemVer;
- создаёт временный `src-tauri/tauri.release.conf.json` с `createUpdaterArtifacts=true`, публичным ключом и `requireSignedVersion=true`;
- передаёт версию в следующий шаг workflow.

Обычная сборка не читает приватные ключи и не включает updater artifacts.

## Настроенные ключи

Владелец подтвердил добавление в **Settings → Secrets and variables → Actions**:

- Repository Variable: `TAURI_UPDATER_PUBLIC_KEY`.
- Repository Secret: `TAURI_SIGNING_PRIVATE_KEY`.
- Repository Secret: `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.

Ключевая пара создана локально через Minisign 2.0.1. Значения секретов не запрашивать и не публиковать. Приватный ключ и пароль необходимо хранить в отдельной резервной копии. Корректность пары подтверждается только успешной подписанной сборкой.

## Как выпустить новую версию

1. Увеличить версию одинаково в `src-tauri/tauri.conf.json`, `package.json` и `src-tauri/Cargo.toml`.
2. Обновить относящуюся к релизу документацию.
3. Убедиться, что предыдущие GitHub Actions завершились.
4. Создать один commit с маркером `[release]` в сообщении и отправить его в `worklog-tauri-bootstrap`.
5. Дождаться одного workflow run. Он соберёт, подпишет и опубликует релиз с тегом, соответствующим версии приложения.
6. Проверить Actions, Release assets и содержимое `latest.json`.

Если commit не содержит `[release]`, публикуется только проверочный installer artifact.

## Первый переход на подписанную версию

Подписанные GitHub Releases `v0.1.1`, `v0.1.2`, `v0.1.3`, `v0.1.4` и `v0.1.5` опубликованы. Релиз `v0.1.5` подтверждён GitHub Release assets и успешным workflow #41; пользовательскую установку именно этой версии отдельно не подтверждали. WorkDesk 0.1.0 был собран с placeholder public key `REPLACE_WITH_TAURI_UPDATER_PUBLIC_KEY`; он не сможет проверить подписанные обновления. Поэтому переход с 0.1.0 на версию с реальным public key требует ручной установки подписанного EXE поверх текущего приложения. Не удалять приложение перед установкой. Пользователь подтвердил успешное получение и установку обновления через встроенный Updater.

До ручной установки сделать резервную копию Help Desk WebView localStorage и WorkLog SQLite. После установки проверить оба портала и сохранность данных. Только затем проверять последующее автообновление.

Endpoint updater: `https://github.com/OSwalldt/Help-Desk/releases/latest/download/latest.json`.

## Проверки и ограничения

- Успешная CI-сборка не подтверждает реальную установку или runtime auto-update.
- Проверенные assets релизов v0.1.2, v0.1.3, v0.1.4 и v0.1.5: Windows installer `.exe`, подпись `.exe.sig` и `latest.json`. Для следующего релиза ожидаются те же типы assets. Не считать наличие отдельного updater ZIP обязательным для этой настроенной публикации.
- Проверять обновление с предыдущей подписанной версии, отказ пользователя от установки и сохранность данных.
- Не менять identifier `ru.oswalldt.helpdesk-worklog`.
- Help Desk localStorage и WorkLog SQLite остаются отдельными хранилищами.

Официальные источники:
- https://v2.tauri.app/plugin/updater/
- https://github.com/tauri-apps/tauri-action
- https://v2.tauri.app/distribute/pipelines/github/
