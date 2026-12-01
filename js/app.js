import { initClipboard } from './clipboard.js';
import { initForm, initFormEditListener } from './form.js';
import { renderHistory } from './history.js';

function refresh() {
  renderHistory(item => {
    document.dispatchEvent(new CustomEvent('helpdesk:edit-item', { detail: item }));
  });
}

initClipboard(id => document.getElementById(id).value.trim());
initForm(refresh);
initFormEditListener();
refresh();
