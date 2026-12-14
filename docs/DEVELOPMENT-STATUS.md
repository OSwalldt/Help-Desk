# Текущее состояние разработки

Дата: 14.12.2026. Ветка: `worklog-tauri-bootstrap`.

## Проверено пользователем

- Windows installer установлен и запущен.
- Пользователь сообщил, что основные функции работают как в браузере.
- Путь установки: `C:\Users\User\AppData\Local\Help Desk + WorkLog`.

## Реализовано до updater

- Tauri 2 Windows desktop app.
- Два самостоятельных портала и навигация.
- WorkLog start/switch/finish, сегодняшняя хронология и SQLite.
- Напоминание WorkLog каждые 15 минут.
- Help Desk с существующим WebView localStorage.
- CI Windows NSIS build.

## Последнее состояние

- CI run `49256172588` для commit `15fe9b0` завершился ошибкой компиляции: отсутствовала зависимость `serde_json`; зависимость добавлена в рабочую ветку.
- Новая сборка после исправления и переименования ещё не подтверждена успешным CI; не устанавливать её до появления успешного artifact.

- Название desktop-приложения: WorkDesk.
- Внутренние порталы по-прежнему называются Help Desk и WorkLog.
- Идентификатор приложения сохранён: `ru.oswalldt.helpdesk-worklog`.
- Для Windows-иконки добавлен генератор `scripts/prepare-icon.mjs`; он создаёт `src-tauri/icons/icon.ico` перед командами Tauri.
- В Cargo добавлена отсутствовавшая зависимость `serde_json`, из-за которой сборка commit `15fe9b0` завершилась ошибкой.

## Добавлено текущим изменением (ещё не прошло CI)

- Tauri updater/process dependencies, Rust plugin initialization, capability permissions.
- Проверка при запуске через 3 секунды, далее каждые 60 секунд.
- Ручная кнопка проверки в обоих порталах.
- Диалог с текущей/новой версией и release notes; установка только после согласия.
- Отказ от той же версии запоминается, но ручная проверка может предложить её снова.

## Блокеры реального обновления

- В конфигурации пока placeholder публичного ключа.
- `createUpdaterArtifacts=false`.
- GitHub Actions Secrets не настроены.
- GitHub Release и manifest `latest.json` не опубликованы.
- Поэтому updater ещё не готов к доставке реальных обновлений.

## Следующие действия

1. Дождаться CI и исправить ошибки сборки.
2. Пользователь устанавливает тестовую сборку поверх предыдущей и проверяет запуск.
3. Создать ключ Tauri signer локально по [UPDATER.md](UPDATER.md); передать только публичный ключ.
4. Владелец добавляет приватный ключ/пароль в GitHub Actions Secrets самостоятельно.
5. Включить updater artifacts и настроить Release pipeline.
6. Проверить реальный upgrade и сохранность данных.

## Важные ограничения

- Help Desk localStorage и WorkLog SQLite не объединены.
- Не менять identifier `ru.oswalldt.helpdesk-worklog`.
- Не удалять SQLite/localStorage.
- Не менять main и backup branches без разрешения.
- Обновлять справочники в том же commit, что и код.
