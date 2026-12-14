# Текущее состояние WorkDesk

Дата: 14.12.2026. Ветка: `worklog-tauri-bootstrap`.

## Проверено пользователем ранее

- Пользователь устанавливал предыдущую desktop-сборку и сообщил, что приложение запускается и основные функции работают как в браузере.
- Прежний путь до переименования: `C:\Users\User\AppData\Local\Help Desk + WorkLog`.
- Это не подтверждает установку текущей версии WorkDesk поверх старой.

## Последнее состояние GitHub до этого документационного коммита

- HEAD: `bb89688f0a52742bf1ce1881b0f30bbc6bbf1598`.
- Commit: `Align Windows install guide with WorkDesk workflow name`.
- Actions run #30: https://github.com/OSwalldt/Help-Desk/actions/runs/49258729153
- Conclusion: **success**. Checkout, Node, Rust, npm install, Tauri build и upload artifact завершились успешно.
- Artifact: `WorkDesk-Windows-Installer`, около 3.81 MB, срок хранения 14 дней (до 28.12.2026 09:58 UTC).
- Сборка подтверждена; установка на пользовательском ПК и сохранность существующих данных ещё не проверены.

## Реализовано в ветке

- Tauri 2 Windows desktop WorkDesk.
- Два самостоятельных портала Help Desk и WorkLog с переключением.
- WorkLog Rust backend + SQLite: начало, переключение, завершение деятельности, сегодняшняя хронология.
- Ограничение одной активной записи.
- Напоминание WorkLog через 15 минут без подтверждения.
- Help Desk WebView localStorage.
- Browser preview WorkLog с отдельным localStorage.
- Windows NSIS CI build.
- Название WorkDesk при сохранении внутренних названий порталов.
- Сохранён identifier `ru.oswalldt.helpdesk-worklog`.
- Клиентский каркас Tauri Updater и ручная проверка.

## Updater: не активирован

Проверка кода запланирована через 3 секунды после старта и затем каждые 60 секунд. Подключены JS/Rust plugins, capability permissions и UI проверки. Реальные обновления не готовы:
- public key — placeholder;
- `createUpdaterArtifacts=false`;
- signing secrets не настроены;
- release workflow и GitHub Release/manifest `latest.json` не созданы.

Не утверждать, что updater работает, пока не выполнен подписанный upgrade-тест.

## Открытые проверки

1. Установить artifact run #30 на Windows, не удаляя прежнюю версию вручную.
2. До установки сделать резервную копию Help Desk localStorage и WorkLog SQLite безопасным способом.
3. Проверить поведение установки поверх прежней версии.
4. Проверить запуск обоих порталов, навигацию, WorkLog и 15-минутное напоминание.
5. Проверить иконку, меню Пуск и desktop shortcut.
6. Проверить сохранность данных после установки и повторного запуска.
7. Отдельно завершить настройку подписанного updater.

## Ограничения

- Help Desk localStorage и WorkLog SQLite не объединены.
- Не менять identifier `ru.oswalldt.helpdesk-worklog`.
- Не удалять хранилища.
- Не менять `main` и backup branches без разрешения.
- Не force push и не переписывать историю.
- Один набор связанных изменений — один commit и один push.
- Успешная компиляция не заменяет тест на реальной Windows-системе.
