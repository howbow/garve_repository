export class CrmNotConfigured extends Error {}

/**
 * Єдине місце, де заявка передається до CRM.
 *
 * lead: { name, phone, email, category, fuel, load (кг), height (м), aisle (м), comment }
 * env:  змінні середовища Cloudflare Pages (ключ CRM зберігайте там, а не в коді: репозиторій публічний)
 *
 * Функція має завершитися без помилки, лише якщо CRM підтвердила, що прийняла заявку.
 */
export async function sendLead(lead, env) {
  throw new CrmNotConfigured('CRM ще не підключено');
}
