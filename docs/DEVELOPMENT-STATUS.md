# Текущее состояние WorkDesk

Дата: 14.12.2026. Ветка: `worklog-tauri-bootstrap`.

## Проверено пользователем ранее

- Пользователь устанавливал предыдущую desktop-сборку и сообщил, что приложение запускается и основные функции работают как в браузере.
- Прежний путь до переименования: `C:\Users\User\AppData\Local\Help Desk + WorkLog`.
- Это не подтверждает установку текущей версии WorkDesk поверх старой.

## Последняя подтверждённая сборка до настройки updater

- Commit: `bb89688f0a52742bf1ce1881b0f30bbc6bbf1598`.
- Actions run #30: https://github.com/OSwalldt/Help-Desk/actions/runs/49258729153
- Conclusion: **success**. Windows NSIS installer собран и загружен как artifact `WorkDesk-Windows-Installer`.
- Это подтверждает CI-сборку, не runtime-тест.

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
- Клиентский Tauri Updater с автоматической и ручной проверкой.

## Updater: pipeline подготовлен, доставка ожидает ключи

- Добавлен release workflow по SemVer-тегам `v*`; обычные push не создают релизы.
- Release workflow создаёт временный конфиг подписи, проверяет совпадение версий и публикует GitHub Release с updater manifest через Tauri Action.
- Обычная CI-сборка остаётся без updater artifacts и без приватных ключей.
- Реальная доставка ещё не активирована: GitHub Variable `TAURI_UPDATER_PUBLIC_KEY` и Secret `TAURI_SIGNING_PRIVATE_KEY` должен добавить владелец; после этого нужен первый релиз версии выше установленной.
- Не утверждать, что автообновление уже проверено на Windows, пока не выполнен подписанный upgrade-тест.

## Открытые проверки

1. Создать signing key pair и добавить GitHub Variable/Secrets по docs/UPDATER.md.
2. Выпустить первый подписанный релиз версии выше установленной.
3. Установить и проверить updater, не удаляя прежнюю версию вручную.
4. До установки сделать резервную копию Help Desk localStorage и WorkLog SQLite.
5. Проверить оба портала, навигацию, WorkLog и 15-минутное напоминание.
6. Проверить сохранность данных после обновления.

## Ограничения

- Help Desk localStorage и WorkLog SQLite не объединены.
- Не менять identifier `ru.oswalldt.helpdesk-worklog`.
- Не удалять хранилища.
- Не менять `main` и backup branches без разрешения.
- Не force push и не переписывать историю.
- Один набор связанных изменений — один commit и один push.
- Успешная компиляция не заменяет тест на реальной Windows-системе.
