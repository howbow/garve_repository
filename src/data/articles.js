// Статті лежать у src/pages/articles/*.md. Порядок задає поле order.
const files = import.meta.glob('../pages/articles/*.md', { eager: true });
export const articles = Object.values(files).map(({ frontmatter, url }) => ({ ...frontmatter, url: `${url}/` })).sort((a, b) => a.order - b.order);
