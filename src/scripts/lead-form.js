// Надсилання заявки для всіх форм із data-lead. Ті самі правила ще раз перевіряє сервер: server/lead.js.
const problem = (input) => {
  const value = input.value.trim();
  if (input.type === 'checkbox') return input.required && !input.checked ? 'Поставте позначку, без неї заявку не надіслати.' : '';
  if (input.name === 'name') return value ? '' : "Вкажіть ім'я.";
  if (input.name === 'phone') {
    if (!value) return 'Вкажіть номер телефону.';
    const digits = value.replace(/\D/g, '').length;
    return digits < 9 || digits > 15 || /[^\d\s()+.-]/.test(value) ? 'Перевірте номер, напр. +380 44 000 00 00.' : '';
  }
  if (input.name === 'email') return value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? 'Перевірте адресу, напр. name@example.com.' : '';
  if (input.dataset.max && value) {
    const n = Number(value.replace(',', '.'));
    return n >= 0 && n <= Number(input.dataset.max) ? '' : `Введіть число до ${Number(input.dataset.max).toLocaleString('uk-UA')}.`;
  }
  return '';
};
// Помилка стоїть під своїм полем і зникає, щойно її виправлено.
const check = (input) => {
  const text = problem(input);
  const id = `${input.form.id}-${input.name}-error`;
  let note = document.getElementById(id);
  if (!text) {
    note?.remove();
    input.removeAttribute('aria-invalid');
    input.removeAttribute('aria-describedby');
    return true;
  }
  if (!note) {
    note = document.createElement('small');
    note.id = id;
    note.className = 'field-error';
    note.setAttribute('aria-hidden', 'true'); // читач екрана озвучує текст через aria-describedby, а не як частину підпису
    input.closest('label').append(note);
  }
  note.textContent = text;
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', id);
  return false;
};

for (const form of document.querySelectorAll('form[data-lead]')) {
  const status = form.querySelector('.status');
  const button = form.querySelector('button[type=submit]');
  const label = button.textContent;
  const inputs = [...form.querySelectorAll('input:not([type=hidden], [name=website])')];
  form.noValidate = true;
  for (const input of inputs) {
    input.addEventListener('change', () => { if (input.value.trim() || input.type === 'checkbox') check(input); });
    input.addEventListener('input', () => { if (input.getAttribute('aria-invalid')) check(input); });
  }
  const show = (kind, text) => {
    status.dataset.kind = kind;
    status.textContent = text;
    status.focus();
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const wrong = inputs.filter((input) => !check(input));
    if (wrong.length) { status.textContent = ''; wrong[0].focus(); return; }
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
