// Порівняння моделей: до трьох, список зберігається в браузері відвідувача.
const KEY = 'garve-compare';
const MAX = 3;
const read = () => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(list) ? list.filter((s) => typeof s === 'string').slice(0, MAX) : [];
  } catch { return []; }
};
let chosen = read();

export const setCompare = (list) => {
  chosen = list.slice(0, MAX);
  try { localStorage.setItem(KEY, JSON.stringify(chosen)); } catch { /* сховище вимкнено: вибір діє лише на цій сторінці */ }
  draw();
};

const bar = document.querySelector('#compare-bar');
const draw = (full = false) => {
  for (const b of document.querySelectorAll('[data-compare]')) {
    const on = chosen.includes(b.dataset.compare);
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? 'У порівнянні' : 'Порівняти';
  }
  if (!bar) return;
  bar.hidden = !chosen.length;
  bar.querySelector('p').textContent = full ? `Можна порівняти до ${MAX} моделей. Приберіть одну з вибраних.`
    : chosen.length === 1 ? 'Вибрано 1 модель. Додайте ще одну.' : `Вибрано моделей: ${chosen.length}`;
  bar.querySelector('a').href = `/compare/?m=${chosen.join(',')}`;
  bar.querySelector('a').hidden = chosen.length < 2;
};

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-compare]');
  if (!b) return;
  const slug = b.dataset.compare;
  if (chosen.includes(slug)) setCompare(chosen.filter((s) => s !== slug));
  else if (chosen.length < MAX) setCompare([...chosen, slug]);
  else draw(true);
});
bar?.querySelector('button').addEventListener('click', () => setCompare([]));
addEventListener('pageshow', () => { chosen = read(); draw(); });
draw();
