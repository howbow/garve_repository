import test from 'node:test';
import assert from 'node:assert/strict';
import { classes, fuelNames } from '../src/data/classes.js';
import { categories } from '../src/data/categories.js';
import { models } from '../src/data/models.js';
import { machines, offersOf, priceOf, statuses } from '../src/data/machines.js';
import { tyresOf, match, readNumber } from '../src/data/match.js';

const find = (need) => models.filter((m) => match(m, need).fits).map((m) => m.title);

test('без вимог показано всі моделі', () => assert.equal(find({}).length, models.length));

test('дані моделей узгоджені', () => {
  assert.equal(new Set(models.map((m) => m.slug)).size, models.length);
  for (const m of models) {
    assert.ok(classes[m.cls] && categories.some((k) => k.slug === m.category), m.title);
    assert.ok(m.fuels.every((f) => fuelNames[f]), m.title);
    assert.ok(m.load >= 1000 && m.load <= 5000, m.title);
    assert.ok(m.height === null || (m.height > 0 && m.height <= 13), m.title);
    assert.ok(m.aisle === null || (m.aisle > 1.5 && m.aisle < 5), m.title);
    const { length, body, width, mast, guard } = m.size;
    assert.ok(length > 1000 && length < 5000 && width > 500 && width < 2000 && width < length, m.title);
    assert.ok(body === null || (length - body >= 800 && length - body <= 2400), m.title);
    assert.ok([mast, guard].every((h) => h === null || (h > 1400 && h < 5500)), m.title);
    assert.ok(m.tyres || m.model === 'Levio LWE130', m.title);
    assert.equal(Boolean(m.battery), m.fuels.includes('electric'), m.title);
    if (m.battery) assert.ok([24, 48, 80].includes(m.battery.volts) && /^\d.*·год$/.test(m.battery.capacity), m.title);
    assert.match(m.source, /^https:\/\//, m.title);
  }
});

test('високі стелажі й вузький прохід дають лише річтраки', () => {
  const found = models.filter((m) => match(m, { load: 1500, height: 10, aisle: 2.8 }).fits);
  assert.ok(found.some((m) => m.title === 'Jungheinrich ETV 216'));
  assert.ok(found.every((m) => m.category === 'reach-trucks'));
});

test('невідоме значення не відкидає модель, а потребує уточнення', () => {
  const ejc = models.find((m) => m.model === 'EJC 212');
  assert.deepEqual(match(ejc, { aisle: 2.4 }), { fits: true, check: ['aisle'] });
  assert.deepEqual(match(ejc, { height: 4 }), { fits: true, check: [] });
});

test('межі включні', () => {
  assert.ok(find({ aisle: 2.72, load: 1400, height: 10.7 }).includes('Jungheinrich ETV 214'));
  assert.ok(!find({ aisle: 2.71 }).includes('Jungheinrich ETV 214'));
  assert.ok(!find({ load: 1401 }).includes('Jungheinrich ETV 214'));
});

test('дизель не пропонується для приміщення, газ-бензинова версія тієї ж машини пропонується', () => {
  assert.ok(find({ place: 'indoor' }).includes('Linde H30 D/T'));
  assert.ok(find({ fuel: 'gas-petrol', place: 'both' }).includes('Linde H30 D/T'));
  assert.deepEqual(find({ fuel: 'diesel', place: 'indoor' }), []);
});

test('навантажувачі та складська техніка не змішуються', () => {
  const forklifts = models.filter((m) => match(m, { group: 'forklifts' }).fits);
  const warehouse = models.filter((m) => match(m, { group: 'warehouse' }).fits);
  assert.equal(forklifts.length + warehouse.length, models.length);
  assert.ok(forklifts.every((m) => m.category.endsWith('-forklifts')));
  assert.ok(warehouse.every((m) => ['electric-pallet-trucks', 'pallet-trucks', 'stackers', 'reach-trucks'].includes(m.category)));
});

test('складську техніку поділено на електричну й гідравлічну', () => {
  for (const m of models.filter((x) => x.group === 'warehouse')) {
    const { drive } = categories.find((c) => c.slug === m.category);
    assert.equal(drive, m.battery ? 'electric' : 'hydraulic', m.title);
  }
});

test('окремого газового пального немає', () => {
  assert.deepEqual(Object.keys(fuelNames), ['manual', 'electric', 'diesel', 'gas-petrol']);
  assert.ok(models.filter((m) => m.category === 'engine-forklifts').every((m) => m.fuels.includes('gas-petrol')));
});

test('фільтр марки', () => assert.ok(find({ brand: 'STILL' }).every((t) => t.startsWith('STILL'))));

test('числа з комою та пробілом', () => {
  assert.equal(readNumber('4,5'), 4.5);
  assert.equal(readNumber('1 500'), 1500);
  assert.equal(readNumber(' '), null);
  assert.ok(Number.isNaN(readNumber('-2')));
  assert.ok(Number.isNaN(readNumber('багато')));
});

test('висота воріт відсіює машини, що не пройдуть, а невідому висоту просить уточнити', () => {
  const machine = { category: 'reach-trucks', fuels: ['electric'], places: ['indoor'], load: 1400, tyres: 'поліуретанові', battery: { volts: 48 } };
  const low = { ...machine, size: { mast: 2100, guard: 2150 } };
  assert.equal(match(low, { gate: 2.15 }).fits, true);
  assert.equal(match(low, { gate: 2.1 }).fits, false);
  assert.deepEqual(match({ ...machine, size: { mast: null, guard: null } }, { gate: 2.1 }), { fits: true, check: ['gate'] });
  assert.deepEqual(match({ ...machine, category: 'pallet-trucks', size: { mast: null, guard: null } }, { gate: 1.9 }), { fits: true, check: [] });
});

test('напруга АКБ і тип шин', () => {
  const m = { category: 'stackers', fuels: ['electric'], places: ['indoor'], load: 1400, size: {}, battery: { volts: 24 }, tyres: 'гумове ведуче колесо, поліуретанові ролики' };
  assert.equal(match(m, { volts: '24' }).fits, true);
  assert.equal(match(m, { volts: '48' }).fits, false);
  assert.equal(match({ ...m, battery: null }, { volts: '24' }).fits, false);
  assert.equal(match(m, { tyres: 'rubber' }).fits, true);
  assert.equal(match(m, { tyres: 'nylon' }).fits, false);
  assert.equal(match({ ...m, tyres: 'супереластичні (суцільногумові)' }, { tyres: 'rubber' }).fits, false);
});

test('у кожної моделі каталогу розпізнано тип шин', () => {
  for (const m of models.filter((x) => x.tyres)) assert.ok(tyresOf(m).length, m.title);
});

test('кілька марок і видів одночасно, пошук за назвою', () => {
  assert.deepEqual([...new Set(models.filter((m) => match(m, { brand: ['Linde', 'STILL'] }).fits).map((m) => m.brand))].sort(), ['Linde', 'STILL']);
  assert.ok(models.filter((m) => match(m, { type: ['stackers', 'reach-trucks'] }).fits).every((m) => ['stackers', 'reach-trucks'].includes(m.category)));
  assert.deepEqual(find({ q: 'etv214' }), ['Jungheinrich ETV 214']);
  assert.ok(find({ q: 'RX 20' }).includes('STILL RX 20-15'));
  assert.deepEqual(find({ q: 'xyz' }), []);
});

test('рік, мотогодини й ціна шукають серед конкретних машин', () => {
  const [m] = models;
  const offers = [{ year: 2017, hours: 6000, price: 14000 }, { year: 2020, hours: 9000, price: null }];
  assert.equal(match(m, { year: 2015 }).fits, false);
  assert.equal(match(m, { year: 2018 }, offers).fits, true);
  // Умови має виконати одна й та сама машина.
  assert.equal(match(m, { year: 2018, hours: 7000 }, offers).fits, false);
  assert.equal(match(m, { price: 15000 }, [{ price: null }]).fits, false);
});

test('записи машин правильні', () => {
  assert.equal(new Set(machines.map((x) => x.id)).size, machines.length);
  for (const x of machines) {
    assert.ok(models.some((m) => m.slug === x.model) && statuses[x.status], x.id);
    assert.ok(x.price === null || x.price > 0, x.id);
  }
  assert.equal(priceOf([]), 'Ціна за запитом');
  assert.equal(priceOf([{ price: 900 }, { price: null }]), 'від 900\u00a0€');
  assert.deepEqual(offersOf('a', [{ model: 'a', status: 'sold' }]), []);
});
