# WorkDesk

Windows desktop-приложение на Tauri 2 с двумя самостоятельными порталами: **Help Desk** (заявки) и **WorkLog** (учёт фактической деятельности и подготовка ЕО). Порталы остаются отдельными страницами с переключением.

- Репозиторий: https://github.com/OSwalldt/Help-Desk
- Рабочая ветка: `worklog-tauri-bootstrap`
- `main` и резервные ветки не менять без согласования.
- Tauri identifier: `ru.oswalldt.helpdesk-worklog` — не менять без анализа данных.

## Состояние на 17.12.2026

- Windows NSIS installer собирается через GitHub Actions.
- Help Desk хранит данные в WebView localStorage; WorkLog desktop — в SQLite. Хранилища не объединены.
- Клиентский Tauri Updater реализован: автоматическая проверка при запуске и периодическая проверка, а также ручная проверка.
- Release pipeline настроен: подписанные обновления публикуются по SemVer-тегу `v*`.
- Ключевая пара Tauri updater создана владельцем локально; владелец подтвердил добавление `TAURI_UPDATER_PUBLIC_KEY` в Repository Variables и `TAURI_SIGNING_PRIVATE_KEY` / `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` в Repository Secrets.
- Код подготовлен к версии `0.1.1`. Первый подписанный GitHub Release ещё не опубликован.
- Установленная версия `0.1.0` была собрана с placeholder public key. Первый переход на подписанную `0.1.1` потребует ручной установки нового установщика; последующие версии смогут обновляться встроенным механизмом после успешной проверки.

## Начало работы

Прочитать [паспорт](docs/PROJECT-PASSPORT.md), [архитектуру](docs/ARCHITECTURE.md), [состояние](docs/DEVELOPMENT-STATUS.md), [план](docs/ROADMAP.md), [инструкцию updater](docs/UPDATER.md), [передачу проекта](docs/AI-HANDOFF.md) и [инструкцию Windows](README-WINDOWS.md). Перед действиями проверить актуальный HEAD и CI.

## Правила

- Все новые разработки — в `worklog-tauri-bootstrap`.
- Сохранять Help Desk и WorkLog как отдельные порталы.
- Не удалять пользовательские данные и не менять identifier.
- Один логически завершённый набор изменений — один commit и один push.
- Код и связанную документацию обновлять вместе; не создавать отдельный commit на каждый файл.
- Не запускать лишние Actions, не переписывать историю и не менять защищённые ветки без разрешения.
