import { defineConfig } from 'astro/config';

// Статичний сайт: Cloudflare Pages роздає dist/, а functions/ запускає як серверні функції.
// Коли буде відомий домен, додайте сюди site: 'https://…'
export default defineConfig({});
