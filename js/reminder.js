import { invoke } from '@tauri-apps/api/core';

const $ = id => document.getElementById(id);
let activeEntry = null;

function showError(message) {
  $('reminderError').textContent = message;
  $('reminderError').hidden = !message;
}

async function loadActive() {
  try {
    activeEntry = await invoke('get_active_activity');
    if (!activeEntry) {
      $('reminderCategory').textContent = 'Активная запись не найдена';
      $('reminderDescription').value = '';
      return;
    }
    $('reminderCategory').textContent = activeEntry.category;
    $('reminderDescription').value = activeEntry.description || '';
  } catch (error) {
    showError(String(error));
  }
}

$('continueButton').addEventListener('click', async () => {
  try {
    await invoke('acknowledge_activity');
  } catch (error) {
    showError(String(error));
  }
});

$('saveButton').addEventListener('click', async () => {
  try {
    await invoke('update_active_description', {
      description: $('reminderDescription').value
    });
    await invoke('acknowledge_activity');
  } catch (error) {
    showError(String(error));
  }
});

$('switchButton').addEventListener('click', async () => {
  try {
    await invoke('open_main_window');
  } catch (error) {
    showError(String(error));
  }
});

$('finishButton').addEventListener('click', async () => {
  try {
    await invoke('finish_activity');
  } catch (error) {
    showError(String(error));
  }
});

loadActive();