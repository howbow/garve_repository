import test from 'node:test';
import assert from 'node:assert/strict';
import { classes, fuelNames } from '../src/data/classes.js';
import { categories } from '../src/data/categories.js';
import { models } from '../src/data/models.js';
import { match, readNumber } from '../src/data/match.js';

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
    assert.match(m.source, /^https:\/\//, m.title);
  }
});

test('високі стелажі й вузький прохід дають лише річтраки', () => {
  const found = models.filter((m) => match(m, { load: 1500, height: 10, aisle: 2.8 }).fits);
  assert.ok(found.some((m) => m.title === 'Jungheinrich ETV 216'));
  assert.ok(found.every((m) => m.category === 'reach-trucks'));
});

test('невідоме значення не відкидає модель, а потребує уточнення', () => {
  const q20 = models.find((m) => m.model === 'ETV Q20');
  assert.deepEqual(match(q20, { aisle: 2.8 }), { fits: true, check: ['aisle'] });
  assert.deepEqual(match(q20, { height: 9 }), { fits: true, check: [] });
});

test('межі включні', () => {
  assert.ok(find({ aisle: 2.72, load: 1400, height: 10.7 }).includes('Jungheinrich ETV 214'));
  assert.ok(!find({ aisle: 2.71 }).includes('Jungheinrich ETV 214'));
  assert.ok(!find({ load: 1401 }).includes('Jungheinrich ETV 214'));
});

test('дизель не пропонується для приміщення, газова версія тієї ж машини пропонується', () => {
  assert.ok(find({ place: 'indoor' }).includes('Linde H30 D/T'));
  assert.ok(find({ fuel: 'lpg', place: 'both' }).includes('Linde H30 D/T'));
  assert.deepEqual(find({ fuel: 'diesel', place: 'indoor' }), []);
});

test('фільтр марки', () => assert.ok(find({ brand: 'STILL' }).every((t) => t.startsWith('STILL'))));

test('числа з комою та пробілом', () => {
  assert.equal(readNumber('4,5'), 4.5);
  assert.equal(readNumber('1 500'), 1500);
  assert.equal(readNumber(' '), null);
  assert.ok(Number.isNaN(readNumber('-2')));
  assert.ok(Number.isNaN(readNumber('багато')));
});
