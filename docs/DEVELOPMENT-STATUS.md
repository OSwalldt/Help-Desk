# Текущее состояние WorkDesk

Дата: 18.12.2026. Рабочая ветка: `worklog-tauri-bootstrap`.

## Последняя опубликованная версия

- WorkDesk `0.1.2`, GitHub Release: https://github.com/OSwalldt/Help-Desk/releases/tag/v0.1.2.
- Release commit: `b96ac6f89dd452d3c58866fd8dfa60e93b4f1a2c`.
- Release workflow run #37: https://github.com/OSwalldt/Help-Desk/actions/runs/50246792552 — **success**.
- Тег `v0.1.2`, Windows installer, подпись и `latest.json` опубликованы.
- Пользователь подтвердил, что встроенное обновление обнаружилось и успешно установило обновление.

## Изменения интерфейса в подготовленном релизе 0.1.3

- UI commit: `ff1ad07412eb7ead552ebae7a3319cacffd6d70d` — `Align workspace widths and simplify module navigation`.
- GitHub Actions run #38: https://github.com/OSwalldt/Help-Desk/actions/runs/50249645509 — **success**.
- «Новая заявка» в Help Desk и «Текущая деятельность» WorkLog используют одинаковый предел ширины `1144px`.
- В Help Desk показывается только ссылка `WL`; в WorkLog — только `HD`.
- Проверка обновлений перенесена в левую группу шапки рядом с названием приложения.
- Ссылка на другой раздел и переключатель темы находятся справа.
- Версии в `tauri.conf.json`, `package.json` и `Cargo.toml` повышены до `0.1.3`; релизный commit запускает подписанную публикацию.

## Архитектура и данные

- Tauri 2 Windows desktop WorkDesk.
- Два самостоятельных портала Help Desk и WorkLog с переключением.
- WorkLog Rust backend + SQLite: начало, переключение, завершение деятельности, сегодняшняя хронология.
- Ограничение одной активной записи и напоминание WorkLog через 15 минут без подтверждения.
- Help Desk WebView localStorage; WorkLog desktop SQLite; хранилища не объединены.
- Клиентский Tauri Updater с автоматической и ручной проверкой; пользователь подтвердил успешное обновление через механизм приложения.

## Автоматизация релизов

- Единый workflow: `.github/workflows/desktop-check.yml`.
- Обычные push создают проверочную Windows-сборку.
- Commit с маркером `[release]` запускает подписанную сборку через `tauri-apps/tauri-action@v1`.
- Workflow использует `GITHUB_TOKEN` с permission `contents: write`; дополнительный PAT не нужен.
- Скрипт `scripts/prepare-updater-config.mjs` сверяет версии и формирует временную конфигурацию с public key и `requireSignedVersion=true`.
- Repository Variable и Secrets updater настроены владельцем.

## Ограничения

- Не менять identifier `ru.oswalldt.helpdesk-worklog`.
- Не удалять пользовательские хранилища и не объединять их без отдельной задачи.
- Не менять `main` и backup branches без разрешения.
- Не force push и не переписывать историю.
- Один логически завершённый набор изменений — один commit и один push.
- Успешная компиляция не заменяет проверку расположения элементов на реальном Windows-клиенте.
