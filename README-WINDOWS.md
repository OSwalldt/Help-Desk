# WorkDesk — Windows

## Получение установщика

Откройте [GitHub Actions](https://github.com/OSwalldt/Help-Desk/actions), выберите успешный workflow **WorkDesk Windows desktop build** ветки `worklog-tauri-bootstrap`, скачайте artifact `WorkDesk-Windows-Installer`, распакуйте ZIP и запустите EXE.

Готовому установщику не нужны Node.js, Rust или инструменты разработки.

## Прежний путь установки

Пользователь сообщал до переименования приложения путь:

```text
C:\Users\User\AppData\Local\Help Desk + WorkLog
```

Это исторический путь конкретной установки, а не универсальный путь WorkDesk. Поведение нового установщика при установке поверх прежней версии ещё не проверено. **Не удалять старую версию вручную до проверки и резервного копирования данных.**

SQLite находится в Tauri app-data directory, определяемом через `app.path().app_data_dir()`, не рядом с EXE. Help Desk использует WebView localStorage.

## Возможности

- Два самостоятельных портала с переключением.
- WorkLog: начало/переключение/завершение деятельности, сегодняшняя хронология, SQLite.
- Напоминание WorkLog через 15 минут.
- Help Desk: существующая форма и карточки заявок, localStorage.
- Windows NSIS installer.

## Автообновления

Клиентская проверка updater и release pipeline подготовлены, но доставка пока ждёт signing key. После настройки ключей подписанные обновления публикуются автоматически при создании нового SemVer-тега. Подробная инструкция: [docs/UPDATER.md](docs/UPDATER.md).

**Не удаляйте старую версию вручную** и сделайте резервную копию Help Desk localStorage и WorkLog SQLite перед первым обновлением. Сохранность данных после обновления ещё требует проверки.

## Сборка из исходников

Нужны Windows 10/11, Node.js 22+, Rust stable с MSVC, C++ Build Tools и WebView2 Runtime.

```powershell
npm install
npm run tauri dev
npm run tauri build
```

CI использует Windows runner, собирает NSIS installer и загружает ZIP artifact на 14 дней.
