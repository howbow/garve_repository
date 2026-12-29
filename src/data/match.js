/** Читає число з поля: «1 500», «4,5». Порожнє поле дає null, помилкове дає NaN. */
export function readNumber(raw) {
  const text = String(raw ?? '').replace(/\s/g, '').replace(',', '.');
  if (!text) return null;
  return /^\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
}

// Дизель працює надворі, газ-бензин також у приміщенні з вентиляцією. Для решти місце визначає клас техніки.
export const placesOf = (item, fuel) =>
  fuel === 'diesel' ? ['outdoor'] : fuel === 'gas-petrol' ? ['indoor', 'outdoor'] : item.places;

/**
 * Чи підходить модель під вимоги. Порожня вимога не обмежує.
 * Повертає { fits, check }: check містить параметри, яких немає в даних моделі ('height', 'aisle').
 */
export function match(item, { group, type, brand, load, height, aisle, fuel, place }) {
  const no = { fits: false, check: [] };
  if (group && item.group !== group) return no;
  if (type && item.category !== type) return no;
  if (brand && item.brand !== brand) return no;
  const fuels = fuel ? item.fuels.filter((f) => f === fuel) : item.fuels;
  const wanted = place === 'both' ? ['indoor', 'outdoor'] : place ? [place] : [];
  if (!fuels.some((f) => wanted.every((p) => placesOf(item, f).includes(p)))) return no;
  if (load != null && load > item.load) return no;
  const check = [];
  if (height != null) {
    if (item.height == null) check.push('height');
    else if (height > item.height) return no;
  }
  if (aisle != null) {
    if (item.aisle == null) check.push('aisle');
    else if (aisle < item.aisle) return no;
  }
  return { fits: true, check };
}
