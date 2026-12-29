import { fuelNames, placeNames } from './classes.js';
import { models } from './models.js';
import { placesOf } from './match.js';

const num = (value) => String(value).replace('.', ',');
const meters = (mm) => (mm / 1000).toLocaleString('uk-UA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const unknown = 'уточнюється';
const mm = (value) => (value == null ? unknown : `${value.toLocaleString('uk-UA')} мм`);
const lifts = (m) => m.category !== 'pallet-trucks';

/** Найвища точка машини з опущеними вилами: щогла або захисний дах. */
const tallest = ({ mast, guard }) => (mast == null && guard == null ? null : Math.max(mast ?? 0, guard ?? 0));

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

const range = (values, show) => {
  const [a, b] = [show(Math.min(...values)), show(Math.max(...values))];
  return a === b ? a : `${a}–${b}`;
};
const ahOf = (list) => list.filter((m) => !m.battery.lithium).flatMap((m) => m.battery.capacity.match(/\d+/g).map(Number));

/** Габарити, шини й АКБ виду техніки за моделями каталогу. */
export const summaryOf = (slug) => {
  const list = models.filter((m) => m.category === slug);
  const powered = list.filter((m) => m.battery);
  const volts = [...new Set(powered.map((m) => m.battery.volts))].sort((a, b) => a - b);
  return {
    size: `${range(list.map((m) => m.size.length), meters)} × ${range(list.map((m) => m.size.width), meters)}\u00a0м`,
    batteries: volts.map((v) => {
      const same = powered.filter((m) => m.battery.volts === v);
      return { volts: v, capacity: `${range(ahOf(same), String)}\u00a0А·год`, load: `${range(same.map((m) => m.load), (kg) => num(Math.round(kg / 100) / 10))} т` };
    }),
  };
};
