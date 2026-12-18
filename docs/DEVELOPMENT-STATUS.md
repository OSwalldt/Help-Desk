# Текущее состояние WorkDesk

Дата: 18.12.2026. Рабочая ветка: `worklog-tauri-bootstrap`.

## Последняя подтверждённая сборка

- Commit: `c9ae8fe2c13073566565a92f67a33a8152143b08` — `Automate signed WorkDesk releases`.
- GitHub Actions run #36: https://github.com/OSwalldt/Help-Desk/actions/runs/50245376588
- Conclusion: **success**. Windows CI собрал NSIS installer и загрузил Actions artifact.
- Изменения находятся только в рабочей ветке; `main` и резервные ветки не затрагивались.

## Реализовано

- Tauri 2 Windows desktop WorkDesk.
- Два самостоятельных портала Help Desk и WorkLog с переключением.
- WorkLog Rust backend + SQLite: начало, переключение, завершение деятельности, сегодняшняя хронология.
- Ограничение одной активной записи и напоминание WorkLog через 15 минут без подтверждения.
- Help Desk WebView localStorage; WorkLog desktop SQLite; хранилища не объединены.
- Windows NSIS CI build.
- Клиентский Tauri Updater с автоматической и ручной проверкой.
- Единая верхняя панель Help Desk и WorkLog: порядок модулей, проверки обновлений и переключателя темы согласован; заголовки выровнены по левому краю рабочих панелей.
- Единый GitHub Actions workflow для обычных сборок и релизов.

## Автоматизация релизов

- Обычный push в `worklog-tauri-bootstrap` запускает проверочную Windows-сборку и загружает NSIS EXE как Actions artifact.
- Commit с маркером `[release]` запускает подписанную сборку вместо обычного artifact build.
- `tauri-apps/tauri-action@v1` автоматически создаёт тег версии, GitHub Release, подписанный updater archive и `latest.json`.
- Workflow использует `GITHUB_TOKEN` с permission `contents: write`; дополнительный PAT не требуется.
- Скрипт `scripts/prepare-updater-config.mjs` сверяет версии в трёх файлах и формирует временную конфигурацию с public key и `requireSignedVersion=true`.
- Обычная CI-сборка не использует приватный signing key.
- Run #36 подтвердил обычную ветку workflow. Релизная ветка с маркером `[release]` ещё требует проверки отдельным релизным commit.

## Updater и ключи

- Подписанный GitHub Release `v0.1.1` опубликован; ранее проверены наличие EXE, EXE signature и `latest.json`.
- Владелец подтвердил добавление Repository Variable `TAURI_UPDATER_PUBLIC_KEY` и Repository Secrets `TAURI_SIGNING_PRIVATE_KEY`, `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.
- Значения Secrets/Variables недоступны для чтения через используемый GitHub API; фактическая пригодность ключей проверяется подписанной сборкой.
- Текущие три версии проекта повышаются до `0.1.2`.
- WorkDesk `0.1.0` был собран с placeholder public key и не может проверять подписанные обновления. Первый переход с `0.1.0` требует ручной установки подписанной версии поверх приложения.
- Обновление от `0.1.1` через встроенный Updater до `0.1.2` ещё не проверено на реальном Windows-клиенте.

## Следующие проверки

1. Успешно выполнить релизный commit `[release] WorkDesk 0.1.2`.
2. Проверить завершение Actions, автоматический тег `v0.1.2`, GitHub Release и наличие installer, updater archive, signatures и `latest.json`.
3. Установить подписанную версию поверх текущей, если на компьютере всё ещё `0.1.0`; предварительно сохранить Help Desk localStorage и WorkLog SQLite.
4. Если на компьютере уже установлена подписанная `0.1.1`, проверить поиск и установку `0.1.2` встроенным Updater.
5. Проверить сохранность обоих хранилищ после установки/обновления.

## Ограничения

- Не менять identifier `ru.oswalldt.helpdesk-worklog`.
- Не удалять пользовательские хранилища и не объединять их без отдельной задачи.
- Не менять `main` и backup branches без разрешения.
- Не force push и не переписывать историю.
- Один логически завершённый набор изменений — один commit и один push.
- Успешная компиляция не заменяет тест на реальной Windows-системе.
