import { fuelNames, placeNames } from './classes.js';
import { models } from './models.js';
import { placesOf, tallest } from './match.js';

const num = (value) => String(value).replace('.', ',');
const meters = (mm) => (mm / 1000).toLocaleString('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const unknown = 'уточнюється';
const mm = (value) => (value == null ? unknown : `${value.toLocaleString('uk-UA')} мм`);
const lifts = (m) => !m.category.endsWith('pallet-trucks');

const main = (m) => [
  ['Вантажопідйомність', `${m.load.toLocaleString('uk-UA')} кг`],
  ['Висота підйому', m.height == null ? unknown : `до ${num(m.height)} м`],
  ['Ширина проходу', m.aisle == null ? unknown : `від ${num(m.aisle)} м`],
];
const fuel = (m) => ['Пальне або живлення', m.fuels.map((f) => fuelNames[f].toLowerCase()).join(' або ')];
const power = (m) => {
  if (!m.battery) return [fuel(m)];
  const { volts, capacity, lithium } = m.battery;
  return [
    ['АКБ', `${lithium ? 'літієва, ' : ''}${volts} В, ${capacity}`],
    ['Зарядна станція', `${volts} В, ${lithium ? 'для літієвої АКБ' : `під АКБ ${capacity}`}`],
  ];
};
const place = (m) => ['Де працює', ['indoor', 'outdoor'].filter((p) => m.fuels.some((f) => placesOf(m, f).includes(p))).map((p) => placeNames[p]).join(' та ')];

/** Коротко для картки каталогу. */
export const cardSpecs = (m) => {
  const { length, width } = m.size;
  const height = tallest(m.size);
  return [
    ...main(m),
    [height == null ? 'Габарити Д × Ш' : 'Габарити Д × Ш × В', `${[length, width, height].filter(Boolean).map(meters).join(' × ')}\u00a0м`],
    [m.group === 'forklifts' ? 'Шини' : 'Колеса', m.tyres ?? unknown],
    ...power(m),
  ];
};

/** Усе для сторінки моделі. */
export const specsOf = (m) => [
  ...main(m),
  ...(m.battery ? [fuel(m)] : []),
  ...power(m),
  ['Довжина з вилами', mm(m.size.length)],
  ['Довжина до вил', mm(m.size.body)],
  ['Ширина', mm(m.size.width)],
  ...(lifts(m) ? [['Висота зі складеною щоглою', mm(m.size.mast)]] : []),
  ...(m.size.guard == null ? [] : [['Висота за захисним дахом', mm(m.size.guard)]]),
  [m.group === 'forklifts' ? 'Тип шин' : 'Тип коліс', m.tyres ?? unknown],
  place(m),
];
