import { fuelNames, placeNames } from './classes.js';
import { placesOf } from './match.js';

const num = (value) => String(value).replace('.', ',');
const unknown = 'уточнюється';

export const specsOf = (m) => [
  ['Вантажопідйомність', `${m.load.toLocaleString('uk-UA')} кг`],
  ['Висота підйому', m.height == null ? unknown : `до ${num(m.height)} м`],
  ['Ширина проходу', m.aisle == null ? unknown : `від ${num(m.aisle)} м`],
  ['Пальне або живлення', m.fuels.map((f) => fuelNames[f].toLowerCase().replace('lpg', 'LPG')).join(' або ')],
  ['Де працює', ['indoor', 'outdoor'].filter((p) => m.fuels.some((f) => placesOf(m, f).includes(p))).map((p) => placeNames[p]).join(' та ')],
];
