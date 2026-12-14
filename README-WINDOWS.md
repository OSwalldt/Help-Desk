# WorkDesk — Windows

## Получение установщика

Откройте [GitHub Actions](https://github.com/OSwalldt/Help-Desk/actions), выберите успешный workflow **WorkDesk Windows desktop build** ветки `worklog-tauri-bootstrap`, скачайте artifact `WorkDesk-Windows-Installer`, распакуйте ZIP и запустите EXE.

Последняя подтверждённая сборка на 14.12.2026: [run #30](https://github.com/OSwalldt/Help-Desk/actions/runs/49258729153), commit `bb89688`. Artifact хранится 14 дней с момента сборки. Готовому установщику не нужны Node.js, Rust или инструменты разработки.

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

## Данные и updater

Help Desk localStorage и WorkLog SQLite не объединены. Не менять identifier `ru.oswalldt.helpdesk-worklog`, не удалять хранилища и не менять схему БД без плана миграции.

Клиентская проверка обновлений добавлена (через 3 секунды после запуска, затем раз в 60 секунд, плюс ручная проверка), но реальные обновления не активированы: public key — placeholder, `createUpdaterArtifacts=false`, signing secrets, release workflow и manifest не настроены. См. [docs/UPDATER.md](docs/UPDATER.md).

## Сборка из исходников

Нужны Windows 10/11, Node.js 22+, Rust stable с MSVC, C++ Build Tools и WebView2 Runtime.

```powershell
npm install
npm run tauri dev
npm run tauri build
```

CI использует Windows runner, собирает NSIS installer и загружает ZIP artifact на 14 дней.
