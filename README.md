# WorkDesk — Help Desk и WorkLog

**WorkDesk — набор инструментов для регистрации клиентских обращений и учёта рабочей деятельности.** Репозиторий содержит браузерную версию Help Desk и отдельное Windows desktop-приложение WorkDesk с двумя порталами: Help Desk и WorkLog.

## Доступные версии

<details>
<summary><strong>Браузерная версия Help Desk</strong> — открыть без установки</summary>

[Открыть Help Desk](https://oswalldt.github.io/Help-Desk/)

Браузерная версия опубликована через GitHub Pages из ветки `main`.

Возможности:
- Регистрация обращения: организация, имя клиента, телефон и описание проблемы.
- История заявок в трёх колонках: «В работе», «Ожидание», «Выполнено».
- Перевод заявки в ожидание с указанием причины и возможность отменить ожидание.
- Автоматическая нумерация обращений по номеру телефона.
- Фиксация даты и времени создания и завершения заявки.
- Расчёт продолжительности обработки для завершённых заявок.
- Копирование отдельных полей, новой или сохранённой заявки целиком.
- Редактирование и удаление отдельных записей, очистка всей истории с подтверждением.
- Светлая и тёмная темы интерфейса.

Установка не требуется. Заявки и счётчики хранятся локально в `localStorage` браузера. Данные не синхронизируются между устройствами или разными браузерами. Очистка данных сайта может привести к потере истории.

</details>

<details>
<summary><strong>WorkDesk для Windows</strong> — Help Desk + WorkLog</summary>

<badge>Актуальная версия 0.1.6</badge>

WorkDesk — desktop-приложение на Tauri 2. Внутри него доступны два самостоятельных портала с переключением между ними.

**Help Desk**
- Регистрация обращений и ведение истории заявок.
- Статусы «В работе», «Ожидание», «Выполнено».
- Нумерация обращений, копирование и редактирование карточек.

**WorkLog**
- Учёт фактической рабочей деятельности.
- Одна активная запись одновременно; запуск следующей закрывает предыдущую.
- Категории: эффективная работа, внутренняя рабочая деятельность, ожидание и простой.
- Описание деятельности, завершение записи и хронология за текущий день.
- Напоминание подтвердить деятельность через 15 минут.
- Действия из напоминания: продолжить, дополнить описание, переключиться или завершить деятельность.

**Установка**

[Скачать WorkDesk 0.1.6 для Windows (NSIS)](https://github.com/OSwalldt/Help-Desk/releases/download/v0.1.6/WorkDesk_0.1.6_x64-setup.exe)

[Открыть страницу релиза и подпись установщика](https://github.com/OSwalldt/Help-Desk/releases/tag/v0.1.6)

В релизе опубликованы установщик `.exe`, подпись `.exe.sig` и манифест `latest.json`. Отдельный ZIP updater-пакет текущая схема не создаёт. Готовому установщику не нужны Node.js или Rust.

Встроенный Tauri Updater проверяет наличие обновлений после запуска, затем каждые 60 секунд и вручную. Перед установкой запрашивается подтверждение.

**Хранилища desktop-приложения**
- Заявки Help Desk хранятся в WebView `localStorage`.
- WorkLog desktop хранит записи в SQLite `worklog.sqlite` внутри Tauri app-data directory.
- Эти хранилища независимы и автоматически не синхронизируются.

Резервируйте данные перед установкой и обновлением. Не удаляйте старую версию вручную и не очищайте данные приложения. Сохранность данных после всех вариантов обновления требует отдельной проверки.

</details>

## Сравнение

| | Браузерный Help Desk | WorkDesk для Windows |
|---|---|---|
| Установка | Не требуется | NSIS installer |
| Help Desk | Да | Да |
| WorkLog | Нет | Да |
| Хранение заявок | Browser localStorage | WebView localStorage |
| Хранение WorkLog | — | SQLite |
| Обновление | Публикация через GitHub Pages | Tauri Updater и GitHub Releases |

Это два варианта использования проекта, а не единая синхронизируемая система. Данные браузерной версии не переносятся автоматически в desktop-приложение.

## Технологии

**Браузерная версия:** HTML, CSS, JavaScript ES modules, GitHub Pages.

**WorkDesk desktop:** HTML, CSS, JavaScript ES modules, Vite, Tauri 2, Rust, SQLite, GitHub Actions.

## Разработка и документация

Браузерная версия и её опубликованный сайт находятся в ветке `main`. Разработка desktop-приложения WorkDesk ведётся отдельно в `worklog-tauri-bootstrap`.

Документы desktop-проекта:
- [Паспорт проекта](https://github.com/OSwalldt/Help-Desk/blob/worklog-tauri-bootstrap/docs/PROJECT-PASSPORT.md)
- [Архитектура](https://github.com/OSwalldt/Help-Desk/blob/worklog-tauri-bootstrap/docs/ARCHITECTURE.md)
- [Текущее состояние](https://github.com/OSwalldt/Help-Desk/blob/worklog-tauri-bootstrap/docs/DEVELOPMENT-STATUS.md)
- [План развития](https://github.com/OSwalldt/Help-Desk/blob/worklog-tauri-bootstrap/docs/ROADMAP.md)
- [Встроенное обновление](https://github.com/OSwalldt/Help-Desk/blob/worklog-tauri-bootstrap/docs/UPDATER.md)
- [Передача проекта](https://github.com/OSwalldt/Help-Desk/blob/worklog-tauri-bootstrap/docs/AI-HANDOFF.md)
- [Руководство по установке Windows](https://github.com/OSwalldt/Help-Desk/blob/worklog-tauri-bootstrap/README-WINDOWS.md)

### Локальная проверка браузерной версии

Проект использует JavaScript ES Modules, поэтому не следует открывать `index.html` напрямую через `file://`. Для проверки запустите любой локальный HTTP-сервер из корня проекта.

### Сборка WorkDesk desktop

Для desktop-разработки нужны Windows 10/11, Node.js 22, Rust stable с MSVC, C++ Build Tools и WebView2 Runtime.

```powershell
npm install
npm run tauri dev
npm run tauri build
```

## Статус последнего desktop-релиза

- WorkDesk `0.1.6` опубликован в GitHub Releases.
- [GitHub Actions №42](https://github.com/OSwalldt/Help-Desk/actions/runs/50269593331) завершился успешно.
- Проверены наличие установщика, подписи и `latest.json`.
- Пользователь ранее подтвердил успешное получение обновления через встроенный механизм; установка именно версии 0.1.6 на рабочем компьютере отдельно не подтверждена.
- Проверка сохранности данных при обновлении, установленной иконки и отдельных окон остаётся в плане.

## Правила проекта

- Новую desktop-разработку вести в `worklog-tauri-bootstrap`.
- Не менять Tauri identifier `ru.oswalldt.helpdesk-worklog` без анализа последствий.
- Не удалять пользовательские данные и не объединять хранилища без плана миграции.
- Перед публикацией проверять GitHub Actions и релизные assets.
- Успешная сборка не заменяет проверку установленного приложения на Windows.
