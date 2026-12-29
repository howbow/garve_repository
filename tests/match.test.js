import test from 'node:test';
import assert from 'node:assert/strict';
import { classes, fuelNames } from '../src/data/classes.js';
import { categories } from '../src/data/categories.js';
import { match, readNumber } from '../src/data/match.js';

const find = (need, result = 'yes') => classes.filter((c) => match(c, need) === result).map((c) => c.slug);

test('без вимог показано всі класи', () => assert.equal(find({}).length, classes.length));

test('дані класів узгоджені', () => {
  assert.equal(new Set(classes.map((c) => c.slug)).size, classes.length);
  for (const c of classes) {
    assert.ok(categories.some((k) => k.slug === c.category), c.slug);
    assert.ok(c.fuels.every((f) => fuelNames[f]), c.slug);
  }
});

test('високі стелажі й вузький прохід: річтрак, багатоходовий треба уточнити', () => {
  assert.deepEqual(find({ load: 1200, height: 9, aisle: 2.8 }), ['reach-truck']);
  assert.deepEqual(find({ load: 1200, height: 9, aisle: 2.8 }, 'check'), ['multi-directional-reach-truck']);
});

test('вага й висота перевіряються разом', () => {
  assert.ok(find({ load: 1000, height: 1 }).includes('manual-stacker'));
  assert.ok(!find({ load: 1000, height: 1.6 }).includes('manual-stacker'));
  assert.ok(!find({ load: 2500, height: 10 }).includes('reach-truck'));
});

test('межа проходу включна', () => {
  assert.ok(find({ aisle: 2.7 }).includes('reach-truck'));
  assert.ok(!find({ aisle: 2.6 }).includes('reach-truck'));
});

test('робота всередині й надворі', () => {
  assert.deepEqual(find({ place: 'both' }), ['electric-forklift-4-wheel', 'lpg-forklift']);
  assert.ok(find({ place: 'outdoor', fuel: 'diesel' }).includes('diesel-forklift'));
});

test('неможливі вимоги нічого не дають', () => assert.deepEqual(find({ load: 9000 }), []));

test('числа з комою та пробілом', () => {
  assert.equal(readNumber('4,5'), 4.5);
  assert.equal(readNumber('1 500'), 1500);
  assert.equal(readNumber(' '), null);
  assert.ok(Number.isNaN(readNumber('-2')));
  assert.ok(Number.isNaN(readNumber('багато')));
});
