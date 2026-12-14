# Архитектура Help Desk + WorkLog

Дата актуализации: 14.12.2026  
Рабочая ветка: `worklog-tauri-bootstrap`

## 1. Общая схема

Одно приложение Tauri 2 содержит два отдельных frontend-модуля:
- `index.html` — Help Desk.
- `worklog.html` — WorkLog.
- `reminder.html` — отдельное окно напоминания WorkLog.

Vite собирает frontend в `dist/`. Tauri открывает собранные страницы в WebView. В desktop-сборке страницы работают локально внутри приложения; браузерный режим WorkLog сохранён для preview и использует отдельное локальное хранилище браузера.

## 2. Стек и ключевые файлы

| Файл | Назначение |
|---|---|
| `package.json` | npm scripts и зависимости Vite/Tauri |
| `vite.config.js` | multipage сборка страниц |
| `index.html` | страница Help Desk |
| `worklog.html` | страница WorkLog |
| `reminder.html` | содержимое окна напоминания |
| `js/app.js` и другие `js/*` | логика Help Desk |
| `js/worklog.js` | интерфейс, переключение backend/browser режима WorkLog |
| `js/reminder.js` | действия окна напоминания |
| `css/*` | стили модулей |
| `src-tauri/tauri.conf.json` | настройки приложения, окна и сборки |
| `src-tauri/src/main.rs` | Rust backend, SQLite, команды и планировщик |
| `src-tauri/capabilities/default.json` | разрешения WebView окон |
| `.github/workflows/desktop-check.yml` | CI сборка Windows installer |

Перед изменениями сверять список с фактическим деревом репозитория.

## 3. Навигация

Help Desk и WorkLog — самостоятельные HTML-страницы. Навигация реализована обычными ссылками между `index.html` и `worklog.html`. Не объединять их в одну страницу и не удалять переключатель без прямого решения пользователя.

## 4. Хранение данных — текущее разделённое состояние

### Help Desk
- Использует существующую логику `localStorage` внутри WebView.
- Хранение заявок и счётчиков остаётся на устройстве.
- Код хранения находится в Help Desk JS-модуле (в том числе `js/storage.js`).
- Данные старого браузерного профиля автоматически не переносятся в desktop WebView.

### WorkLog
- Desktop: Rust backend через Tauri commands, SQLite.
- Имя файла БД: `worklog.sqlite`.
- Путь строится через Tauri `app.path().app_data_dir()`; не зашит вручную в код.
- Таблица `time_entries` содержит идентификатор, источник, ticket_id (пока не используется для связи), категорию, описание, начало/конец и служебные временные отметки.
- SQLite trigger запрещает наличие более одной активной записи.
- База работает с `journal_mode=WAL`.

### WorkLog в браузере
- Использует `localStorage` с ключом `helpdesk_worklog_entries_v1`.
- Не синхронизируется с desktop SQLite.

### Важно
Help Desk localStorage и WorkLog SQLite **не объединены**. Не описывать их как общую БД. Перенос Help Desk на общий backend требует отдельного проектирования миграции и сохранения старых данных.

## 5. Rust backend WorkLog

В `src-tauri/src/main.rs` реализованы команды:
- `get_active_activity`
- `start_activity`
- `finish_activity`
- `acknowledge_activity`
- `update_active_description`
- `get_today_entries`
- `open_main_window`

Запуск новой записи закрывает предыдущую активную запись в транзакции. Напоминание проверяется фоновым потоком с коротким интервалом; если активная запись не подтверждалась 15 минут, создаётся отдельное окно `reminder`.

Окно напоминания настроено always-on-top, non-minimizable, non-closable; обработчик блокирует CloseRequested. Не менять эти свойства без проверки на реальной Windows-сборке.

## 6. Сборка

- Vite: `npm run build`.
- Tauri dev: `npm run tauri dev`.
- Tauri release build: `npm run tauri build`.
- CI: `.github/workflows/desktop-check.yml`, Windows latest, Node 22, Rust stable MSVC.
- Текущий bundle target: NSIS.
- Текущий артефакт Actions — ZIP с NSIS installer, срок хранения 14 дней.

## 7. Идентификатор и данные приложения

В `src-tauri/tauri.conf.json`:
- productName: `Help Desk + WorkLog`
- version: `0.1.0`
- identifier: `ru.oswalldt.helpdesk-worklog`

Не менять identifier: он участвует в системной идентичности приложения и расположении app-data. Обновление должно ставиться поверх существующей установки и сохранять пользовательские данные.

## 8. Автообновление

Пока не реализовано. Предпочтительная архитектура — официальный Tauri v2 updater plugin, HTTPS endpoint на GitHub Releases, подписанные NSIS updater artifacts и явное подтверждение пользователя. Детальный план, секреты и тесты описаны в [UPDATER.md](UPDATER.md).
