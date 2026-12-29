// Надсилання заявки для всіх форм із data-lead.
for (const form of document.querySelectorAll('form[data-lead]')) {
  const status = form.querySelector('.status');
  const button = form.querySelector('button[type=submit]');
  const label = button.textContent;
  const show = (kind, text) => {
    status.dataset.kind = kind;
    status.textContent = text;
    status.focus();
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    button.disabled = true;
    button.textContent = 'Надсилаємо…';
    try {
      const res = await fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) });
      const data = await res.json();
      // Успіх показуємо лише тоді, коли сервер підтвердив, що CRM прийняла заявку.
      if (res.ok && data.ok === true) {
        form.reset();
        show('ok', data.message);
      } else {
        show('error', data.message);
      }
    } catch {
      show('error', "Заявку не надіслано. Перевірте з'єднання і спробуйте ще раз, введені дані збережено у формі.");
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  });
}
