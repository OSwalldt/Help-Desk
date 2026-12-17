# WorkDesk — Windows

## Получение установщика

После публикации подписанного релиза установщик будет доступен на странице [GitHub Releases](https://github.com/OSwalldt/Help-Desk/releases). Временные CI-сборки также доступны в [GitHub Actions](https://github.com/OSwalldt/Help-Desk/actions): выберите успешный workflow **WorkDesk Windows desktop build** ветки `worklog-tauri-bootstrap`, скачайте artifact `WorkDesk-Windows-Installer`, распакуйте ZIP и запустите EXE.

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

Клиент Tauri Updater и release workflow подготовлены. Ключи подписи созданы и добавлены владельцем в GitHub Repository Variables/Secrets. Первый подписанный релиз WorkDesk `0.1.1` ещё предстоит опубликовать.

**Первый переход с установленной версии `0.1.0` на `0.1.1` нужно будет выполнить вручную:** в версии `0.1.0` в updater-конфигурации был placeholder публичного ключа, поэтому она не сможет проверить подпись нового пакета. В подписанную `0.1.1` будет встроен настоящий публичный ключ. После установки этой версии последующие подписанные релизы должны устанавливаться встроенным механизмом обновления.

Перед первым обновлением сделайте резервную копию Help Desk localStorage и WorkLog SQLite. Не удаляйте старую версию вручную. Сохранность данных после обновления ещё требует фактической проверки. Подробности: [docs/UPDATER.md](docs/UPDATER.md).

## Сборка из исходников

Нужны Windows 10/11, Node.js 22+, Rust stable с MSVC, C++ Build Tools и WebView2 Runtime.

```powershell
npm install
npm run tauri dev
npm run tauri build
```

CI использует стандартный Windows runner, собирает NSIS installer и загружает ZIP artifact на 14 дней.
