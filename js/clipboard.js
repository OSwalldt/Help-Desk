export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (_) {
    const helper = document.createElement('textarea');
    helper.value = text;
    document.body.appendChild(helper);
    helper.select();
    document.execCommand('copy');
    helper.remove();
  }
}

export function initClipboard(getValue) {
  document.querySelectorAll('[data-copy]').forEach(button => {
    button.addEventListener('click', () => copyText(getValue(button.dataset.copy)));
  });

  document.getElementById('copyAll').addEventListener('click', () => {
    copyText(formatItem({
      organization: getValue('organization'),
      clientName: getValue('clientName'),
      lastDigits: getValue('lastDigits'),
      problem: getValue('problem')
    }));
  });
}

function formatItem(item) {
  return [
    'Организация: ' + (item.organization || ''),
    'Имя: ' + (item.clientName || ''),
    'Номер: ' + (item.lastDigits || ''),
    'Суть проблемы: ' + (item.problem || '')
  ].join('\\n');
}
