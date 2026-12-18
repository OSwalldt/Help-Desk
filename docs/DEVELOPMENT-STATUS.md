# Текущее состояние WorkDesk

Дата: 18.12.2026. Рабочая ветка: `worklog-tauri-bootstrap`.

## Последняя опубликованная версия

- WorkDesk `0.1.2`, GitHub Release: https://github.com/OSwalldt/Help-Desk/releases/tag/v0.1.2.
- Release commit: `b96ac6f89dd452d3c58866fd8dfa60e93b4f1a2c` — `[release] WorkDesk 0.1.2`.
- GitHub Actions run #37: https://github.com/OSwalldt/Help-Desk/actions/runs/50246792552 — **success**.
- Тег `v0.1.2`, Windows installer, подпись установщика и `latest.json` опубликованы.
- Пользователь подтвердил, что встроенное обновление обнаружилось и успешно установило обновление.

## Реализовано

- Tauri 2 Windows desktop WorkDesk.
- Два самостоятельных портала Help Desk и WorkLog с переключением.
- WorkLog Rust backend + SQLite: начало, переключение, завершение деятельности, сегодняшняя хронология.
- Ограничение одной активной записи и напоминание WorkLog через 15 минут без подтверждения.
- Help Desk WebView localStorage; WorkLog desktop SQLite; хранилища не объединены.
- Windows NSIS CI build и подписанная публикация.
- Клиентский Tauri Updater с автоматической и ручной проверкой; успешное обновление подтверждено пользователем.
- Единый workflow: обычные push создают проверочную сборку, commit с маркером `[release]` публикует подписанный релиз.
- Общая шапка двух порталов с короткой ссылкой на соседний раздел.

## Текущая задача: единая ширина и шапка

- «Новая заявка» в Help Desk использует `max-width: 1144px`.
- «Текущая деятельность» WorkLog также ограничена `max-width: 1144px`; ширина `app-header-inner` — та же.
- На странице Help Desk показывается только ссылка `WL`; на странице WorkLog — только `HD`.
- Кнопка «Проверить обновления» находится в левой группе шапки рядом с брендом.
- Переключатель темы и ссылка на другой раздел остаются в правой группе.
- Изменения HTML/CSS и документация обновляются одним commit.

## Автоматизация релизов

- Единый workflow: `.github/workflows/desktop-check.yml`.
- Commit с маркером `[release]` запускает подписанную сборку через `tauri-apps/tauri-action@v1`.
- Workflow использует `GITHUB_TOKEN` с permission `contents: write`; дополнительный PAT не нужен.
- Скрипт `scripts/prepare-updater-config.mjs` сверяет версии в трёх файлах и формирует временную конфигурацию с public key и `requireSignedVersion=true`.
- Владелец подтвердил добавление Repository Variable `TAURI_UPDATER_PUBLIC_KEY` и Repository Secrets `TAURI_SIGNING_PRIVATE_KEY`, `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`.

## Ограничения

- Не менять identifier `ru.oswalldt.helpdesk-worklog`.
- Не удалять пользовательские хранилища и не объединять их без отдельной задачи.
- Не менять `main` и backup branches без разрешения.
- Не force push и не переписывать историю.
- Один логически завершённый набор изменений — один commit и один push.
- Успешная компиляция не заменяет тест на реальной Windows-системе.
