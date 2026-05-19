export function slugify(text: string): string {
  if (!text) return '';

  return text
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

export function extractIdFromSlug(slug: string): number | null {
  if (!slug) return null;

  const parts = slug.split('-');
  const lastPart = parts[parts.length - 1];

  const id = parseInt(lastPart, 10);
  return isNaN(id) ? null : id;
}

export function generateProductSlug(name: string, id: number): string {
  const slug = slugify(name);
  return `${slug}-${id}`;
}

export function getSlugFromUrl(url: string): string {
  if (!url) return '';
  const parts = url.split('/');
  const lastPart = parts[parts.length - 1];
  return lastPart || '';
}

export function isValidSlug(slug: string): boolean {
  return /^[a-z0-9]+(-[a-z0-9]+)*-\d+$/.test(slug);
}