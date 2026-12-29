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

// Умова може бути одним значенням або списком: достатньо збігу з будь-яким.
const allows = (wanted, value) => !wanted?.length || [wanted].flat().includes(value);
const plain = (text) => text.toLowerCase().replace(/[^\p{L}\d]/gu, '');

/** Пошук за назвою без пробілів і дефісів: «etv214», «RX 20», «linde h30». */
export const named = (item, q) => !q || plain(`${item.brand} ${item.series} ${item.brand} ${item.model}`).includes(plain(q));

/** Чи підходить конкретна машина з machines.js. Чого в ній не вказано, те умову не виконує. */
export const machineFits = (machine, { year, hours, price }) =>
  (year == null || (machine.year != null && machine.year >= year))
  && [[hours, machine.hours], [price, machine.price]].every(([limit, value]) => limit == null || (value != null && value <= limit));

/**
 * Чи підходить модель під вимоги. Порожня вимога не обмежує.
 * Повертає { fits, check }: check містить параметри, яких немає в даних моделі ('height', 'aisle', 'gate', 'tyres').
 */
export function match(item, { group, type, brand, q, load, height, aisle, fuel, place, gate, volts, tyres, year, hours, price }, offers = []) {
  const no = { fits: false, check: [] };
  if (group && item.group !== group) return no;
  if (!allows(type, item.category) || !allows(brand, item.brand) || !named(item, q)) return no;
  // Рік, мотогодини й ціна є лише в конкретних машин: потрібна хоча б одна, що підходить.
  if ((year ?? hours ?? price) != null && !offers.some((m) => machineFits(m, { year, hours, price }))) return no;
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
  if (gate != null && !item.category.endsWith('pallet-trucks')) {
    const top = tallest(item.size);
    if (top == null) check.push('gate');
    else if (top > gate * 1000) return no;
  }
  return { fits: true, check };
}
