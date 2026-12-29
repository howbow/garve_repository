// Конкретні машини, що продаються. Порожній список: на сторінках моделей показано «Ціна за запитом».
// Щойно тут з'явиться запис, сайт сам покаже картку машини, ціну в каталозі та фільтри за роком, мотогодинами й ціною.
//
// {
//   id: '1001',                    // номер, за яким покупець питає про машину
//   model: 'still-fm-x-14',        // адреса моделі з каталогу
//   status: 'stock',               // stock: в наявності, transit: в дорозі, order: під замовлення, sold: продано
//   price: 14200, vat: true,       // євро; null: ціна за запитом. vat: чи враховано ПДВ
//   year: 2017, hours: 6715,       // рік випуску й мотогодини
//   mast: 'триплекс',              // щогла саме цієї машини
//   height: 8.6, mastHeight: 3500, freeLift: true, // підйом, м; висота зі складеною щоглою, мм; вільний хід
//   battery: '48 В, 620 А·год, 2019 рік', charger: true,
//   equipment: ['бічний зсув', 'камера на вилах'],
//   condition: 'добрий', warranty: '', // порожнє поле не показується
// }
//
// Фото: src/photos/machines/<id>-1.jpg, <id>-2.jpg і далі.
export const statuses = { stock: 'В наявності', transit: 'В дорозі', order: 'Під замовлення', sold: 'Продано' };
export const machines = [];

/** Машини моделі, які ще можна купити. */
export const offersOf = (slug, list = machines) => list.filter((m) => m.model === slug && m.status !== 'sold');

export const euro = (value) => `${value.toLocaleString('uk-UA')}\u00a0€`;

/** Рядок ціни для картки моделі. */
export const priceOf = (offers) => {
  const prices = offers.map((m) => m.price).filter((p) => p != null);
  if (!prices.length) return 'Ціна за запитом';
  return `${offers.length > 1 ? 'від ' : ''}${euro(Math.min(...prices))}`;
};
