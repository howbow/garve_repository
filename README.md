# garve_repository

Сайт компанії зі складською технікою: Astro на Cloudflare Pages.

## Запуск

- `npm install`
- `npm run dev`: сторінки з миттєвим оновленням, без серверної функції форми
- `npm run preview`: зібраний сайт разом із функцією форми, як на Cloudflare
- `npm test`: перевірка обробки заявок

## Cloudflare Pages

Команда збірки `npm run build`, папка результату `dist`. Версію Node задає `.node-version`.

## Де що міняти

- `src/data/site.js`: назва, контакти, режим `preview`
- `src/data/categories.js`: дві групи (навантажувачі, складська техніка) та види техніки в них
- `src/data/models.js`: моделі каталогу з посиланнями на джерела; `src/data/classes.js`: класи та поради; `src/data/match.js`: правила підбору
- `src/data/machines.js`: конкретні машини з ціною, роком і мотогодинами; поки список порожній, сайт показує «Ціна за запитом»
- `src/components/Catalog.astro`: фільтри й список, спільні для каталогу та сторінок видів техніки (`src/pages/[kind].astro`)
- `src/data/guides.js`: тексти сторінок «Рішення» (`/rishennia/`) і «Комплектація» (`/komplektatsiia/`) та їхніх анонсів на головній
- `src/data/fuels.js`: картки про пальне, АКБ і зарядну станцію в розділі «Що врахувати під час вибору» на головній
- `public/_redirects`: перенаправлення старих адрес
- `src/pages/articles/*.md`: статті
- `src/fonts/montserrat-cyrillic.woff2`: Montserrat із виправленими проміжками «тт», «Гі», «Гї»; створює `scripts/kern-font.py`
- `src/data/sizes.js`: габарити, шини й АКБ кожної моделі; `src/data/specs.js`: які характеристики показує сайт
- `src/images/hero.jpg`: фото першого екрана, [Unsplash](https://unsplash.com/photos/OnbSOhz0oig), підпис автора не потрібен
- `src/photos/`: фото моделей, назва файлу як в адресі моделі; автори й ліцензії фото з Wikimedia Commons у `src/data/photos.js`
- `server/crm.js`: передавання заявок до CRM. Поки CRM не підключено, форма чесно відповідає, що заявку не надіслано
