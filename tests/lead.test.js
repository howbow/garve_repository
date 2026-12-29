import test from 'node:test';
import assert from 'node:assert/strict';
import { handleLead } from '../server/lead.js';
import { sendLead } from '../server/crm.js';

const valid = { name: 'Тест', phone: '+380 44 000 00 00', email: 'test@example.com', category: 'stackers', fuel: 'electric', load: '1200', height: '3,5', aisle: '2.4', comment: '', consent: 'yes' };

const submit = async (fields, send) => {
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) body.set(k, v);
  const res = await handleLead(new Request('https://site.test/api/lead', { method: 'POST', body, headers: { Accept: 'application/json' } }), {}, send);
  return { status: res.status, ...(await res.json()) };
};

test('без CRM заявка не вважається прийнятою', async () => {
  const r = await submit(valid, sendLead);
  assert.equal(r.status, 503);
  assert.equal(r.ok, false);
});

test('правильна заявка доходить до CRM', async () => {
  let got;
  const r = await submit(valid, async (lead) => { got = lead; });
  assert.equal(r.ok, true);
  assert.deepEqual(got, { name: 'Тест', phone: '+380 44 000 00 00', email: 'test@example.com', category: 'stackers', fuel: 'electric', load: 1200, height: 3.5, aisle: 2.4, comment: '' });
});

test('збій CRM не видається за успіх', async () => {
  const r = await submit(valid, async () => { throw new Error('timeout'); });
  assert.equal(r.status, 502);
  assert.equal(r.ok, false);
});

for (const [name, change] of Object.entries({
  "порожнє ім'я": { name: ' ' },
  'короткий телефон': { phone: '123' },
  'літери в телефоні': { phone: 'abc380440000000' },
  'хибна пошта': { email: 'test@' },
  'невідома категорія': { category: 'x' },
  'невідоме пальне': { fuel: 'coal' },
  'завелика ширина проходу': { aisle: '900' },
  "від'ємна вага": { load: '-5' },
  'немає згоди': { consent: '' },
  'поле-пастка': { website: 'spam' },
})) {
  test(`відхиляє: ${name}`, async () => {
    const r = await submit({ ...valid, ...change }, async () => assert.fail('CRM не мала викликатися'));
    assert.equal(r.status, 400);
  });
}
