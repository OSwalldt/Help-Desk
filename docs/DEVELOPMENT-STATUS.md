# Текущее состояние WorkDesk

Дата: 18.12.2026. Рабочая ветка: `worklog-tauri-bootstrap`.

## Последняя опубликованная версия

- WorkDesk `0.1.3`, GitHub Release: https://github.com/OSwalldt/Help-Desk/releases/tag/v0.1.3.
- Release commit: `e298fc956faaf253aec5939302b2c20d5c58f957`.
- Release workflow run #39: https://github.com/OSwalldt/Help-Desk/actions/runs/50251140951 — **success**.
- Подтверждены assets `latest.json`, `WorkDesk_0.1.3_x64-setup.exe` и `WorkDesk_0.1.3_x64-setup.exe.sig`.
- Предыдущее получение обновления через встроенный Updater пользователь подтверждал; установку именно 0.1.3 отдельно ещё не подтверждал.

## Текущая корректировка интерфейса для 0.1.4

- Исправляется причина расхождения ширины: ранее ограничивался внешний `.worklog-content`, а не сама панель, тогда как Help Desk ограничивал непосредственно `.form-section`. Теперь оба типа панелей получают одинаковую ширину через `--workspace-panel-max-width: 1144px`; внешний WorkLog-контейнер не накладывает второе ограничение.
- Обе основные страницы используют одинаковые отступы `.app-content`; обе панели имеют собственное одинаковое ограничение ширины.
- Шапка разделена на верхнюю строку управления и строку названия портала. Проверка обновлений закреплена слева; `WL/HD` и переключатель темы находятся справа. Название выровнено по левому краю рабочей панели.
- Версии в `tauri.conf.json`, `package.json` и `Cargo.toml` повышены до `0.1.4`; релизный commit запускает одну подписанную публикацию.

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
