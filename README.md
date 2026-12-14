# Help Desk + WorkLog

Единое Windows desktop-приложение с двумя самостоятельными порталами: **Help Desk** для заявок и **WorkLog** для учёта фактической деятельности.

- Репозиторий: https://github.com/OSwalldt/Help-Desk
- Рабочая ветка: `worklog-tauri-bootstrap`
- Основная ветка: `main` (не менять без согласования)
- Технологии: HTML, CSS, JavaScript, Vite, Tauri 2, Rust, SQLite

## Текущее состояние

- Desktop-приложение собирается для Windows через GitHub Actions.
- Help Desk и WorkLog остаются отдельными страницами с переключением.
- Help Desk хранит данные в WebView localStorage, WorkLog — в SQLite.
- Пользователь подтвердил, что установленная desktop-версия запускается и основные функции работают.
- Добавлен клиентский каркас Tauri Updater: проверка при запуске и затем каждую минуту, ручная проверка и запрос согласия. Подпись и публикация релизов ещё требуют настройки.

## С чего начать

1. Прочитать [паспорт проекта](docs/PROJECT-PASSPORT.md).
2. Прочитать [архитектуру](docs/ARCHITECTURE.md).
3. Проверить [текущее состояние](docs/DEVELOPMENT-STATUS.md).
4. Изучить [инструкцию передачи другой ИИ](docs/AI-HANDOFF.md).
5. Перед изменениями проверить фактический HEAD GitHub.

## Документация

- [Паспорт](docs/PROJECT-PASSPORT.md)
- [Архитектура](docs/ARCHITECTURE.md)
- [Текущее состояние](docs/DEVELOPMENT-STATUS.md)
- [План развития](docs/ROADMAP.md)
- [Автообновление](docs/UPDATER.md)
- [Передача другой ИИ](docs/AI-HANDOFF.md)
- [Windows](README-WINDOWS.md)
