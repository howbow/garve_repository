/** Читає число з поля: «1 500», «4,5». Порожнє поле дає null, помилкове дає NaN. */
export function readNumber(raw) {
  const text = String(raw ?? '').replace(/\s/g, '').replace(',', '.');
  if (!text) return null;
  return /^\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
}

/**
 * Чи підходить клас техніки під вимоги. Порожня вимога не обмежує.
 * Повертає 'yes', 'no' або 'check', коли прохід задано, але для класу його треба уточнити.
 */
export function match(item, { type, load, height, aisle, fuel, place }) {
  if (type && item.category !== type) return 'no';
  if (fuel && !item.fuels.includes(fuel)) return 'no';
  if (place && !(place === 'both' ? ['indoor', 'outdoor'] : [place]).every((p) => item.places.includes(p))) return 'no';
  if (!item.limits.some(([maxLoad, maxHeight]) => (load ?? 0) <= maxLoad && (height ?? 0) <= maxHeight)) return 'no';
  if (aisle == null) return 'yes';
  if (item.aisle == null) return 'check';
  return aisle >= item.aisle ? 'yes' : 'no';
}
