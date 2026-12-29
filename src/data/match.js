/** Читає число з поля: «1 500», «4,5». Порожнє поле дає null, помилкове дає NaN. */
export function readNumber(raw) {
  const text = String(raw ?? '').replace(/\s/g, '').replace(',', '.');
  if (!text) return null;
  return /^\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
}

// Дизель працює надворі, газ-бензин також у приміщенні з вентиляцією. Для решти місце визначає клас техніки.
export const placesOf = (item, fuel) =>
  fuel === 'diesel' ? ['outdoor'] : fuel === 'gas-petrol' ? ['indoor', 'outdoor'] : item.places;

/** Найвища точка машини з опущеними вилами, мм: щогла або захисний дах. */
export const tallest = ({ mast, guard }) => (mast == null && guard == null ? null : Math.max(mast ?? 0, guard ?? 0));

export const tyreNames = {
  solid: 'Суцільногумові', air: 'Пневматичні', polyurethane: 'Поліуретанові', rubber: 'Гумові', nylon: 'Нейлонові',
};
const tyreSigns = { solid: /суцільногум|супереластич/, air: /пневмат/, polyurethane: /поліуретан/, rubber: /(?<!суцільно)гумов/, nylon: /нейлон/ };
/** Типи шин або коліс, які модель має чи може мати, за текстом у sizes.js. */
export const tyresOf = (item) => Object.keys(tyreSigns).filter((kind) => tyreSigns[kind].test(item.tyres ?? ''));

/**
 * Чи підходить модель під вимоги. Порожня вимога не обмежує.
 * Повертає { fits, check }: check містить параметри, яких немає в даних моделі ('height', 'aisle', 'gate', 'tyres').
 */
export function match(item, { group, type, brand, load, height, aisle, fuel, place, gate, volts, tyres }) {
  const no = { fits: false, check: [] };
  if (group && item.group !== group) return no;
  if (type && item.category !== type) return no;
  if (brand && item.brand !== brand) return no;
  const fuels = fuel ? item.fuels.filter((f) => f === fuel) : item.fuels;
  const wanted = place === 'both' ? ['indoor', 'outdoor'] : place ? [place] : [];
  if (!fuels.some((f) => wanted.every((p) => placesOf(item, f).includes(p)))) return no;
  if (volts && item.battery?.volts !== Number(volts)) return no;
  if (tyres && item.tyres && !tyresOf(item).includes(tyres)) return no;
  if (load != null && load > item.load) return no;
  const check = tyres && !item.tyres ? ['tyres'] : [];
  if (height != null) {
    if (item.height == null) check.push('height');
    else if (height > item.height) return no;
  }
  if (aisle != null) {
    if (item.aisle == null) check.push('aisle');
    else if (aisle < item.aisle) return no;
  }
  // Ворота: машина зі складеною щоглою має пройти. Візки не мають щогли, тож проходять завжди.
  if (gate != null && item.category !== 'pallet-trucks') {
    const top = tallest(item.size);
    if (top == null) check.push('gate');
    else if (top > gate * 1000) return no;
  }
  return { fits: true, check };
}
