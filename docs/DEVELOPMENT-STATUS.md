# Текущее состояние WorkDesk

Дата проверки: 18.12.2026. Рабочая ветка: `worklog-tauri-bootstrap`.

## Последняя опубликованная версия

- WorkDesk `0.1.6`, GitHub Release: https://github.com/OSwalldt/Help-Desk/releases/tag/v0.1.6.
- Release commit: `42c7e3b7d9ba495791a024484adf0d3d0d9488f2`.
- Release workflow run №42: https://github.com/OSwalldt/Help-Desk/actions/runs/50269593331 — **success**.
- Тег `v0.1.6` указывает на release commit.
- Проверены assets: `latest.json`, `WorkDesk_0.1.6_x64-setup.exe`, `WorkDesk_0.1.6_x64-setup.exe.sig`.
- Встроенное обновление пользователь ранее подтвердил на одном из предыдущих переходов; установку версии 0.1.6 на пользовательском компьютере отдельно пока не подтверждали.

## Интерфейс

- Help Desk и WorkLog остаются двумя самостоятельными порталами с переключением.
- Основные панели `Новая заявка` и `Текущая деятельность` используют общий CSS-токен `--workspace-panel-max-width: 1144px`.
- Шапка в коде версии 0.1.6 возвращена к однострочной компоновке: внутренний ряд 48 px, `.app-header` min-height 76 px, вертикальные отступы по 14 px.
- В одной строке размещаются кнопка проверки обновлений слева, бренд портала по линии основной панели и группа HD/WL + переключатель темы справа.
- Двухстрочная компоновка считается регрессией. Визуальный результат версии 0.1.6 на Windows-клиенте ещё ожидает подтверждения пользователя.

## Архитектура и данные

- Tauri 2 Windows desktop WorkDesk.
- Frontend: HTML/CSS/JavaScript ES modules, multipage Vite.
- WorkLog backend: Rust + SQLite, одна активная запись, хронология за текущий день.
- Планировщик проверяет напоминание каждые 10 секунд; окно появляется после 15 минут без подтверждения.
- Help Desk использует WebView `localStorage`; ключ заявок `call_requests_v2`, ключ счётчиков `help_desk_ticket_counters_v1`.
- WorkLog desktop использует SQLite `worklog.sqlite` в Tauri app-data directory.
- WorkLog browser preview использует отдельный `localStorage`, ключ `helpdesk_worklog_entries_v1`.
- Хранилища не объединены и не синхронизируются.

## Автоматизация релизов

- Единый workflow: `.github/workflows/desktop-check.yml`.
- Обычные push создают проверочную Windows NSIS-сборку и загружают Actions artifact на 14 дней.
- Commit с маркером `[release]` запускает подписанную сборку через `tauri-apps/tauri-action@v1`.
- Скрипт `scripts/prepare-updater-config.mjs` сверяет версии и формирует временную конфигурацию с публичным ключом и `requireSignedVersion=true`.
- Repository Variable `TAURI_UPDATER_PUBLIC_KEY` и Secrets `TAURI_SIGNING_PRIVATE_KEY`, `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` настроены владельцем.
- В релизе v0.1.6 подтверждены EXE, подпись и `latest.json`; отдельного ZIP updater-архива нет.

## Известные ограничения и незавершённые проверки

- Не подтверждена полная сохранность обоих хранилищ после установки поверх всех старых вариантов приложения.
- Не подтверждено отображение ICO-иконки в установленной сборке.
- Не подтверждено наличие ярлыка на рабочем столе; отдельной настройки desktop shortcut в текущей конфигурации нет.
- Не проверено отклонение установщика с неверной подписью.
- Пользовательская установка и визуальная проверка WorkDesk 0.1.6 ещё не подтверждены.
- Обычная CI-сборка не является подписанным GitHub Release и не должна выдаваться за релиз.

## Правила

- Не менять identifier `ru.oswalldt.helpdesk-worklog`.
- Не удалять пользовательские хранилища и не объединять их без отдельной задачи.
- Не менять `main` и backup branches без разрешения.
- Не force push и не переписывать историю.
- Один логически завершённый набор изменений — один commit и один push.
- Успешная компиляция не заменяет проверку runtime на Windows.
