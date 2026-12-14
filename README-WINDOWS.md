# WorkDesk — Windows desktop

## Установка проверенной сборки

1. Откройте [GitHub Actions](https://github.com/OSwalldt/Help-Desk/actions).
2. Выберите успешный запуск **WorkDesk Windows desktop build** для ветки `worklog-tauri-bootstrap`.
3. Скачайте artifact `WorkDesk-Windows-Installer`, распакуйте ZIP и запустите EXE.

Node.js, Rust и инструменты сборки на пользовательском компьютере не нужны.

## Установка пользователя

Путь установленной пользователем версии, сообщённый 14.12.2026 (до переименования приложения):

```text
C:\Users\User\AppData\Local\Help Desk + WorkLog
```

Новый установщик будет называться WorkDesk. Фактический путь обновления/переустановки после смены productName ещё нужно проверить на Windows; не удалять старую версию вручную до проверки. Это путь установки, не универсальный путь для всех компьютеров. SQLite находится в системном app-data directory Tauri, не рядом с EXE.

## Возможности

- Help Desk и WorkLog как отдельные страницы с переключением.
- WorkLog: начало, переключение и завершение деятельности, хронология за сегодня, SQLite.
- Help Desk: существующая форма и карточки заявок, localStorage.
- Нативное окно WorkLog через 15 минут.
- Windows NSIS installer.
- Клиентский каркас Tauri Updater: проверка при запуске и затем каждые 60 секунд; установка только после подтверждения.

## Данные

Хранилища Help Desk и WorkLog пока не объединены. Обновление не должно удалять localStorage или SQLite. Не менять identifier `ru.oswalldt.helpdesk-worklog`, app-data directory или схему БД без плана миграции.

## Сборка

Требуется Windows 10/11, Node.js 22+, Rust stable с MSVC toolchain, Microsoft C++ Build Tools и WebView2 Runtime.

```powershell
npm install
npm run tauri dev
npm run tauri build
```

## CI и updater

Workflow `.github/workflows/desktop-check.yml` собирает installer и хранит Actions artifact 14 дней. Подписанные updater artifacts и GitHub Releases пока не настроены.

**Важно:** в `tauri.conf.json` публичный ключ пока placeholder, `createUpdaterArtifacts=false`. Поэтому клиентский код уже подключён, но фактическое обновление ещё не активировано. Следовать [docs/UPDATER.md](docs/UPDATER.md).
