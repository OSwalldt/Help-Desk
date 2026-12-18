# Текущее состояние WorkDesk

Дата: 18.12.2026. Рабочая ветка: `worklog-tauri-bootstrap`.

## Последняя опубликованная версия

- WorkDesk `0.1.5`, GitHub Release: https://github.com/OSwalldt/Help-Desk/releases/tag/v0.1.5.
- Release commit: `1406c567723c17f3d2ca5de07932de72fc8e5ef6`.
- Release workflow run #41: https://github.com/OSwalldt/Help-Desk/actions/runs/50266564960 — **success**.
- Подтверждены assets `latest.json`, `WorkDesk_0.1.5_x64-setup.exe` и `WorkDesk_0.1.5_x64-setup.exe.sig`.

## Возврат шапки к прежней высоте для 0.1.6

- Причина увеличения высоты: `.app-header-inner` был переведён на `flex-direction: column`. В результате верхняя строка с кнопками (38 px), вертикальный промежуток (10 px) и отдельная строка бренда с логотипом (42 px) располагались друг под другом. Вместе с вертикальными отступами шапка занимала около 116 px вместо прежних 76 px.
- Исправление: обе группы — панель управления и название портала — занимают одну и ту же строку Grid. Внутренний контейнер имеет `min-height: 48px`, а `.app-header` — `min-height: 76px` и вертикальные отступы по 14 px. Никакой второй строки и дополнительного вертикального gap нет.
- Кнопка проверки обновлений остаётся у левого края; переключатель HD/WL и тема — у правого. Название Help Desk/WorkLog размещается на той же горизонтали, у начала основной панели.
- Общая ширина основных панелей не меняется: `--workspace-panel-max-width: 1144px`.
- Версии в `tauri.conf.json`, `package.json` и `Cargo.toml` повышены до `0.1.6`. После успешной сборки и публикации потребуется визуальная проверка пользователем в Windows-клиенте.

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
