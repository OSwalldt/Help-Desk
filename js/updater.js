// Tauri updater: check at launch and then once per minute.
const CHECK_INTERVAL_MS = 60_000;
const DISMISSED_VERSION_KEY = 'helpdesk_updater_dismissed_version_v1';
const isDesktopApp = Boolean(window.__TAURI_INTERNALS__);

let updaterApiReady = null;
let checkInProgress = false;
let updatePromptOpen = false;

if (isDesktopApp) {
  updaterApiReady = Promise.all([
    import('@tauri-apps/plugin-updater'),
    import('@tauri-apps/plugin-process')
  ]).then(([updater, process]) => ({
    check: updater.check,
    relaunch: process.relaunch
  }));
}

async function checkForUpdates({ manual = false, forcePrompt = false } = {}) {
  if (!isDesktopApp || checkInProgress || updatePromptOpen) return;

  checkInProgress = true;
  const button = document.getElementById('checkUpdatesButton');
  if (manual && button) {
    button.disabled = true;
    button.textContent = 'Проверка…';
  }

  let update = null;
  let installed = false;
  try {
    const api = await updaterApiReady;
    update = await api.check();

    if (!update) {
      if (manual) window.alert('Установлена последняя доступная версия.');
      return;
    }

    const dismissedVersion = localStorage.getItem(DISMISSED_VERSION_KEY);
    if (!forcePrompt && dismissedVersion === update.version) return;

    updatePromptOpen = true;
    const notes = update.body?.trim() || 'Описание изменений не опубликовано.';
    const message = [
      `Доступно обновление Help Desk + WorkLog: ${update.version}`,
      `Текущая версия: ${update.currentVersion}`,
      '',
      notes,
      '',
      'Установить обновление сейчас?'
    ].join('\n');

    if (!window.confirm(message)) {
      localStorage.setItem(DISMISSED_VERSION_KEY, update.version);
      return;
    }

    if (button) button.textContent = 'Загрузка обновления…';
    await update.downloadAndInstall();
    installed = true;
    await api.relaunch();
  } catch (error) {
    console.error('Проверка/установка обновления не удалась:', error);
    if (manual || updatePromptOpen) {
      window.alert(`Не удалось выполнить обновление. Приложение продолжит работать в текущей версии.\n\n${String(error)}`);
    }
  } finally {
    if (update && !installed) {
      try { await update.close(); } catch (_) {}
    }
    updatePromptOpen = false;
    checkInProgress = false;
    if (button) {
      button.disabled = false;
      button.textContent = 'Проверить обновления';
    }
  }
}

const updateButton = document.getElementById('checkUpdatesButton');
if (updateButton) {
  if (!isDesktopApp) {
    updateButton.hidden = true;
  } else {
    updateButton.addEventListener('click', () => checkForUpdates({ manual: true, forcePrompt: true }));
  }
}

if (isDesktopApp) {
  window.setTimeout(() => checkForUpdates(), 3000);
  window.setInterval(() => checkForUpdates(), CHECK_INTERVAL_MS);
}
