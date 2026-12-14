# WorkDesk

Windows desktop-приложение на Tauri 2 с двумя самостоятельными порталами: **Help Desk** (заявки) и **WorkLog** (учёт фактической деятельности и подготовка ЕО). Порталы остаются отдельными страницами с переключением.

- Репозиторий: https://github.com/OSwalldt/Help-Desk
- Рабочая ветка: `worklog-tauri-bootstrap`
- `main` и резервные ветки не менять без согласования.
- Tauri identifier: `ru.oswalldt.helpdesk-worklog` — не менять без анализа данных.

## Состояние на 14.12.2026

- Windows NSIS installer собирается через GitHub Actions.
- Help Desk хранит данные в WebView localStorage; WorkLog desktop — в SQLite. Хранилища не объединены.
- Клиентский Tauri Updater реализован.
- Release pipeline подготовлен: подписанные обновления публикуются только при отправке SemVer-тега `v*`.
- Для активации доставки владелец должен добавить signing key в GitHub Actions Variable/Secrets; инструкция — [docs/UPDATER.md](docs/UPDATER.md).
- Подписанный релиз и обновление на Windows ещё не проверены.

## Начало работы

Прочитать [паспорт](docs/PROJECT-PASSPORT.md), [архитектуру](docs/ARCHITECTURE.md), [состояние](docs/DEVELOPMENT-STATUS.md), [план](docs/ROADMAP.md), [инструкцию updater](docs/UPDATER.md), [передачу проекта](docs/AI-HANDOFF.md) и [инструкцию Windows](README-WINDOWS.md). Перед действиями проверить актуальный HEAD и CI.

## Правила

- Все новые разработки — в `worklog-tauri-bootstrap`.
- Сохранять Help Desk и WorkLog как отдельные порталы.
- Не удалять пользовательские данные и не менять identifier.
- Один логически завершённый набор изменений — один commit и один push.
- Код и связанную документацию обновлять вместе; не создавать отдельный commit на каждый файл.
- Не запускать лишние Actions, не переписывать историю и не менять защищённые ветки без разрешения.
