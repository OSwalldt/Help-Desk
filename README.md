# WorkDesk

Windows desktop-приложение на Tauri 2 с двумя самостоятельными порталами: **Help Desk** (заявки) и **WorkLog** (учёт фактической деятельности и подготовка ЕО). Порталы остаются отдельными страницами с переключением.

- Репозиторий: https://github.com/OSwalldt/Help-Desk
- Рабочая ветка: `worklog-tauri-bootstrap`
- `main` и резервные ветки не менять без согласования.
- Tauri identifier: `ru.oswalldt.helpdesk-worklog` — не менять без анализа данных.

## Состояние на 18.12.2026

- Актуальная опубликованная версия WorkDesk — `0.1.2`; GitHub Release: https://github.com/OSwalldt/Help-Desk/releases/tag/v0.1.2.
- Windows NSIS installer собирается через GitHub Actions.
- Help Desk хранит данные в WebView localStorage; WorkLog desktop — в SQLite. Хранилища не объединены.
- Tauri Updater проверяет обновления автоматически и вручную; пользователь подтвердил успешное получение и установку обновления через встроенный механизм.
- Единый workflow: обычные push создают проверочный installer artifact; commit с маркером `[release]` выполняет подписанную сборку и автоматически создаёт тег, GitHub Release и `latest.json`.
- Ключи updater хранятся в GitHub Actions Variables/Secrets; приватный ключ и пароль не передавать в репозиторий.
- Ширина рабочей карточки Help Desk «Новая заявка» и блока WorkLog «Текущая деятельность» выровнена по `1144px`.
- В шапке показывается только короткая ссылка на соседний раздел (`WL` или `HD`); проверка обновлений находится слева, остальные управляющие кнопки — справа.

## Начало работы

Прочитать [паспорт](docs/PROJECT-PASSPORT.md), [архитектуру](docs/ARCHITECTURE.md), [состояние](docs/DEVELOPMENT-STATUS.md), [план](docs/ROADMAP.md), [инструкцию updater](docs/UPDATER.md), [передачу проекта](docs/AI-HANDOFF.md) и [инструкцию Windows](README-WINDOWS.md). Перед действиями проверить актуальный HEAD и CI.

## Правила

- Все новые разработки — в `worklog-tauri-bootstrap`.
- Сохранять Help Desk и WorkLog как отдельные порталы.
- Не удалять пользовательские данные и не менять identifier.
- Один логически завершённый набор изменений — один commit и один push.
- Код и связанную документацию обновлять вместе; не создавать отдельный commit на каждый файл.
- Не запускать лишние Actions, не переписывать историю и не менять защищённые ветки без разрешения.
