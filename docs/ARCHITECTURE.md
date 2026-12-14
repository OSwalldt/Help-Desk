# Архитектура WorkDesk

Актуально на 14.12.2026. Рабочая ветка: `worklog-tauri-bootstrap`.

## 1. Общая схема

Одно приложение Tauri 2 содержит два самостоятельных frontend-портала и окно напоминания:
- `index.html` — Help Desk.
- `worklog.html` — WorkLog.
- `reminder.html` — отдельное окно напоминания WorkLog.

Vite собирает frontend в `dist/`; Tauri открывает локальные страницы в WebView. Переключение между порталами сохраняется. Browser preview WorkLog использует отдельное хранилище и не синхронизируется с desktop SQLite.

## 2. Основные файлы

| Файл | Назначение |
|---|---|
| `package.json` | npm scripts и зависимости |
| `vite.config.js` | multipage сборка |
| `index.html`, `worklog.html` | страницы порталов |
| `reminder.html` | окно напоминания |
| `js/*`, `css/*` | frontend и стили |
| `js/updater.js` | клиентская проверка обновлений |
| `src-tauri/tauri.conf.json` | имя, identifier, окна, bundle, updater config |
| `src-tauri/src/main.rs` | Rust backend WorkLog, SQLite, команды, планировщик |
| `src-tauri/build.rs` | fallback генерация ICO на Cargo build |
| `src-tauri/capabilities/default.json` | разрешения окон и updater |
| `scripts/prepare-icon.mjs` | генерация ICO перед npm-командами Tauri |
| `.github/workflows/desktop-check.yml` | Windows CI/NSIS installer |

Сверять список с фактическим деревом перед изменениями.

## 3. Навигация

Help Desk и WorkLog — отдельные HTML-документы, не один SPA-экран. Не объединять и не удалять переключение без решения пользователя.

## 4. Хранение данных

### Help Desk
- Существующая логика хранит данные в WebView `localStorage`.
- Хранилище локальное на устройстве.
- Браузерный профиль и Tauri WebView — разные среды; автоматический перенос не предполагается.
- Миграция старых заявок не требуется.

### WorkLog desktop
- Rust backend через Tauri commands и SQLite.
- Имя БД: `worklog.sqlite`.
- Путь определяется через `app.path().app_data_dir()`, не рядом с EXE.
- `time_entries`: id, source, ticket_id, category, description, started_at_ms, ended_at_ms, last_prompt_ms, created_at_ms.
- SQLite triggers защищают правило одной активной записи.
- Используется `journal_mode=WAL`.

### WorkLog browser preview
- localStorage key: `helpdesk_worklog_entries_v1`.
- Не синхронизируется с desktop SQLite.

**Хранилища не объединены.** Общее хранилище требует отдельного проекта миграции и резервирования.

## 5. Rust backend

В `src-tauri/src/main.rs` зарегистрированы команды:
`get_active_activity`, `start_activity`, `finish_activity`, `acknowledge_activity`, `update_active_description`, `get_today_entries`, `open_main_window`.

Новая запись закрывает предыдущую в транзакции. Фоновый поток проверяет напоминание каждые 10 секунд; при отсутствии подтверждения 15 минут создаётся окно `reminder`.

Окно настроено always-on-top, non-minimizable и non-closable; CloseRequested блокируется. Поведение необходимо проверять на реальной Windows-сборке.

## 6. Сборка и CI

```powershell
npm install
npm run build
npm run tauri dev
npm run tauri build
```

Workflow `.github/workflows/desktop-check.yml`: Windows latest, Node 22, Rust stable/MSVC, NSIS. Artifact `WorkDesk-Windows-Installer` — ZIP с EXE, retention 14 дней. Trigger: push в `worklog-tauri-bootstrap`, workflow_dispatch и pull request в `main`.

Последняя подтверждённая сборка до этого документационного коммита: run #30, commit `bb89688`, conclusion success. Это подтверждает сборку и загрузку artifact, не установку и runtime-тест.

## 7. Идентификатор и установка

Конфигурация: `productName=WorkDesk`, `version=0.1.0`, `identifier=ru.oswalldt.helpdesk-worklog`. NSIS: `installMode=currentUser`, `startMenuFolder=WorkDesk`.

Старый путь, сообщённый пользователем до переименования: `C:\Users\User\AppData\Local\Help Desk + WorkLog`. Новый путь и установка поверх прежней версии не проверены. Не обещать сохранность данных без практической проверки и резервной копии.

В конфигурации нет отдельной подтверждённой настройки desktop shortcut; не утверждать, что ярлык рабочего стола будет создан.

## 8. Иконка

Bundle ссылается на `src-tauri/icons/icon.ico`. ICO генерируется `scripts/prepare-icon.mjs` перед npm-командами Tauri; в `src-tauri/build.rs` есть fallback. Текущая автоматическая иконка минимальная, не оригинальная ImageGen-иконка. CI прошёл, но отображение и качество иконки в установленном приложении отдельно не проверены.

## 9. Updater

Клиентский код и Tauri plugins подключены, но реальная доставка не активирована: public key placeholder, `createUpdaterArtifacts=false`, signing secrets, release workflow и `latest.json` отсутствуют. Проверка запланирована через 3 секунды после запуска и затем раз в 60 секунд; есть ручная проверка. См. [UPDATER.md](UPDATER.md).
