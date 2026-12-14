# Встроенное обновление WorkDesk

Актуально на 14.12.2026.

## Текущее состояние

Клиентский каркас updater подключён и проходит Windows CI (run #30, commit `bb89688`). Реальная доставка обновлений **не активирована**.

В коде:
- JS dependencies `@tauri-apps/plugin-updater`, `@tauri-apps/plugin-process`.
- Rust plugins `tauri-plugin-updater`, `tauri-plugin-process`.
- Capability permissions updater и restart.
- `js/updater.js`: проверка через 3 секунды после запуска, затем каждые 60 секунд.
- Ручная проверка в обоих порталах.
- Диалог с информацией о версии/release notes и запросом согласия.

Не настроено:
- действительный public key (сейчас placeholder);
- private signing key и GitHub Actions Secrets;
- updater artifacts (`createUpdaterArtifacts=false`);
- release workflow;
- опубликованный GitHub Release и manifest `latest.json`.

Следовательно, приложение пока не может получать и устанавливать реальные опубликованные обновления.

## Планируемое поведение

- Проверять после запуска и затем каждые 60 секунд, не блокируя открытие порталов.
- Показывать текущую/новую версии и release notes.
- Получать согласие до загрузки и установки.
- Не повторять навязчиво предложение отклонённой версии; ручная проверка доступна.
- Сетевые ошибки не должны мешать работе.
- Использовать Tauri Updater с обязательной проверкой подписи.

## Создание ключа владельцем

В PowerShell из корня проекта:

```powershell
npm install
npm run tauri signer generate -- -w "$env:USERPROFILE\.tauri\workdesk.key"
```

Сохранить private key и пароль в защищённых местах. **Не отправлять приватный ключ или пароль в чат и не добавлять в Git.** Команда выводит public key; только его можно передать для замены placeholder в `src-tauri/tauri.conf.json`.

## GitHub Actions Secrets

GitHub → Settings → Secrets and variables → Actions:

- `TAURI_SIGNING_PRIVATE_KEY` — содержимое private key.
- `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` — пароль, если задан.

Секреты добавляет владелец самостоятельно.

## Включение release pipeline

После создания ключа:
1. Установить public key в конфигурацию.
2. Включить `bundle.createUpdaterArtifacts: true`.
3. Передать signing secrets в release build job.
4. Создать отдельный release workflow по version tag или ручному запуску.
5. Публиковать installer, updater bundle, signature и `latest.json` в GitHub Release.
6. Не публиковать Release при обычном push в рабочую ветку.

Перед реализацией проверить точный manifest format и platform target по документации версии Tauri plugin в проекте.

## Endpoint

Планируемый endpoint:

`https://github.com/OSwalldt/Help-Desk/releases/latest/download/latest.json`

Manifest должен содержать SemVer, release notes, дату и платформенную запись с URL updater bundle и подписью. Не публиковать manifest до создания и проверки подписанного bundle.

## Сохранность данных

- Не менять identifier `ru.oswalldt.helpdesk-worklog`.
- Не удалять SQLite `worklog.sqlite` и Help Desk WebView localStorage.
- Перед первым upgrade сделать резервную копию.
- Проверить установку поверх существующей версии и сохранность данных.

Прежний путь установки, сообщённый до переименования: `C:\Users\User\AppData\Local\Help Desk + WorkLog`. Это не путь к SQLite и не подтверждение нового пути WorkDesk.

## Проверки

- [x] Текущая интеграция компилируется в Windows CI (run #30).
- [ ] Проверка при запуске и по таймеру подтверждена на Windows.
- [ ] Обнаружение версии с опубликованного manifest.
- [ ] Корректное отображение release notes.
- [ ] Отказ от установки не устанавливает пакет.
- [ ] Ручная проверка работает.
- [ ] Неверная подпись отклоняется.
- [ ] Сетевая ошибка не мешает работе.
- [ ] Новая версия устанавливается и запускается.
- [ ] Данные Help Desk и WorkLog сохраняются.

## Официальная документация

- https://v2.tauri.app/plugin/updater/
- https://v2.tauri.app/reference/cli/
