# Встроенное обновление Help Desk + WorkLog

Дата: 14.12.2026.

## Желаемое поведение

- Проверка при запуске и затем каждые **60 секунд**.
- Интервал задаётся `CHECK_INTERVAL_MS` в `js/updater.js`; для увеличения, например, до 5 минут использовать `5 * 60_000`.
- Проверка не блокирует открытие порталов.
- При обнаружении новой версии показываются номер версии, текущая версия и release notes.
- До загрузки/установки запрашивается согласие.
- Отказ от конкретной версии запоминается; сервер продолжает опрашиваться каждую минуту, повторное предложение той же версии можно вызвать вручную.
- Сетевые ошибки не мешают работе и не создают повторяющихся уведомлений.
- Установка только через Tauri Updater с обязательной проверкой подписи.

## Что добавлено в код (ожидает CI)

- npm: `@tauri-apps/plugin-updater`, `@tauri-apps/plugin-process`.
- Rust: `tauri-plugin-updater`, `tauri-plugin-process`.
- Разрешения updater и restart в capability.
- `js/updater.js`: проверка через 3 секунды после запуска, затем раз в 60 секунд; ручная кнопка в обоих порталах; подтверждение; установка и перезапуск.

Это клиентский каркас. Реальные обновления не заработают до настройки ключа и первого GitHub Release.

## Настройка ключа владельцем проекта

### 1. Создать пару локально

В PowerShell в корне проекта:

```powershell
npm install
npm run tauri signer generate -- -w "$env:USERPROFILE\.tauri\helpdesk-worklog.key"
```

Задать пароль, если CLI его запросит. Сохранить приватный файл и пароль в защищённых резервных местах. **Не отправлять приватный ключ и пароль в чат и не добавлять в Git.**

Команда выведет публичный ключ. Передать помощнику только публичный ключ для замены `REPLACE_WITH_TAURI_UPDATER_PUBLIC_KEY` в `src-tauri/tauri.conf.json`.

### 2. Добавить GitHub Actions Secrets

В GitHub: Settings → Secrets and variables → Actions → New repository secret.

- `TAURI_SIGNING_PRIVATE_KEY` — содержимое приватного ключа.
- `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` — пароль, если задан.

Секреты добавляет владелец самостоятельно; не передавать их в чат.

### 3. Включить подписанные артефакты и релизы

После добавления публичного ключа и Actions Secrets:
- установить `bundle.createUpdaterArtifacts: true`;
- передать Secrets в CI build job;
- настроить ручной release workflow по version tag;
- публиковать NSIS installer, updater bundle, signature и `latest.json` в GitHub Release.

Обычный push в рабочую ветку не должен публиковать Release.

## Endpoint и manifest

Планируемый URL:

`https://github.com/OSwalldt/Help-Desk/releases/latest/download/latest.json`

Manifest должен содержать SemVer, release notes, дату и `platforms.windows-x86_64.url` с URL updater bundle, а также соответствующую строку подписи из `.sig`.

## Сохранность данных

Сохранять Tauri identifier `ru.oswalldt.helpdesk-worklog`, SQLite `worklog.sqlite` и Help Desk WebView localStorage. Не удалять данные при обновлении. Перед первым тестом обновления сделать резервную копию.

Установка пользователя: `C:\Users\User\AppData\Local\Help Desk + WorkLog`; это не путь к SQLite.

## Проверки

- [ ] CI build проходит.
- [ ] Проверка выполняется при запуске и каждые 60 секунд.
- [ ] Нет обновления — нет отвлекающего уведомления.
- [ ] Обновление обнаруживается и отображает release notes.
- [ ] «Позже» не устанавливает пакет.
- [ ] Ручная проверка работает.
- [ ] Неверная подпись отклоняется.
- [ ] Сетевая ошибка не мешает работе.
- [ ] Новая версия устанавливается и запускается.
- [ ] Help Desk и WorkLog данные сохраняются.

## Официальные источники

- https://v2.tauri.app/plugin/updater/
- https://tauri.app/reference/javascript/updater/
