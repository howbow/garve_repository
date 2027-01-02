// Яке фото показувати для моделі: власне, іншої моделі тієї ж серії або жодного.
import { models } from './models.js';
import { credits } from './photos.js';

const files = import.meta.glob('../photos/*.{jpg,jpeg,png,webp}', { eager: true, import: 'default' });
const photos = Object.fromEntries(Object.entries(files).map(([path, file]) => [path.split('/').pop().replace(/\.\w+$/, ''), file]));
for (const slug of [...Object.keys(photos), ...Object.keys(credits)]) {
  if (!models.some((m) => m.slug === slug)) throw new Error(`Фото ${slug} не відповідає жодній моделі каталогу`);
}

export const pictureOf = (item) => {
  const relative = models.find((m) => m.brand === item.brand && m.series === item.series && photos[m.slug] && credits[m.slug]?.series);
  const slug = photos[item.slug] ? item.slug : relative?.slug;
  return { slug, photo: photos[slug], credit: credits[slug] };
};

/** 0: власне фото, 1: фото серії, 2: малюнок. За цим числом каталог ставить моделі з фото вгору. */
export const photoRank = (item) => {
  const { slug, credit } = pictureOf(item);
  return slug === item.slug && !credit?.note ? 0 : slug ? 1 : 2;
};
