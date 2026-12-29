import { categories } from '../src/data/categories.js';
import { fuelChoices } from '../src/data/fuels.js';
import { CrmNotConfigured } from './crm.js';

const text = (form, key, max) => {
  const value = form.get(key);
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
};

const number = (form, key, max) => {
  const raw = text(form, key, 20).replace(',', '.');
  if (!raw) return null;
  const value = Number(raw);
  return value >= 0 && value <= max ? value : undefined;
};

/** Перевіряє форму. Повертає { lead } або { error }. */
export function parseLead(form) {
  if (text(form, 'website', 1)) return { error: 'Заявку не надіслано. Оновіть сторінку і спробуйте ще раз.' };

  const lead = {
    name: text(form, 'name', 100),
    phone: text(form, 'phone', 30),
    email: text(form, 'email', 200),
    category: text(form, 'category', 50),
    fuel: text(form, 'fuel', 50),
    load: number(form, 'load', 100000),
    height: number(form, 'height', 50),
    aisle: number(form, 'aisle', 50),
    comment: text(form, 'comment', 2000),
  };
  const digits = lead.phone.replace(/\D/g, '').length;

  if (!lead.name) return { error: "Вкажіть ім'я." };
  if (digits < 9 || digits > 15 || /[^\d\s()+.-]/.test(lead.phone)) return { error: 'Перевірте номер телефону.' };
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) return { error: 'Перевірте адресу пошти.' };
  if (lead.category && !categories.some((c) => c.slug === lead.category)) return { error: 'Оберіть вид техніки зі списку.' };
  if (lead.fuel && !fuelChoices.some(([value]) => value === lead.fuel)) return { error: 'Оберіть пальне або живлення зі списку.' };
  if (lead.load === undefined) return { error: 'Перевірте вагу вантажу.' };
  if (lead.height === undefined) return { error: 'Перевірте висоту підйому.' };
  if (lead.aisle === undefined) return { error: 'Перевірте ширину проходу.' };
  if (form.get('consent') !== 'yes') return { error: 'Потрібна згода на обробку даних.' };
  return { lead };
}

/** Обробляє запит. send передається окремо, щоб перевіряти логіку без справжньої CRM. */
export async function handleLead(request, env, send) {
  const wantsJson = request.headers.get('Accept')?.includes('application/json');
  const reply = (status, message) =>
    wantsJson
      ? Response.json({ ok: status === 200, message }, { status })
      : new Response(message, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

  let form;
  try {
    form = await request.formData();
  } catch {
    return reply(400, 'Заявку не надіслано: не вдалося прочитати форму.');
  }

  const { lead, error } = parseLead(form);
  if (error) return reply(400, error);

  try {
    await send(lead, env);
  } catch (e) {
    if (e instanceof CrmNotConfigured) return reply(503, 'Заявку не надіслано: приймання заявок на сайті ще не підключено.');
    console.error('CRM:', e?.message);
    return reply(502, 'Заявку не надіслано через збій на нашому боці. Спробуйте ще раз трохи пізніше.');
  }
  return reply(200, "Заявку отримано. Ми зв'яжемося з вами за вказаним номером.");
}
