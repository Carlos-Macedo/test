import { getCollection, type CollectionEntry } from 'astro:content';

export async function publishedArticles() {
  return (await getCollection('blog', ({ data }) => !data.draft))
    .sort((a, b) => b.data.published.getTime() - a.data.published.getTime() || a.data.order - b.data.order);
}

export function articleUrl({ id }: CollectionEntry<'blog'>) {
  return `/blog/${id}/`;
}

export function articleDate(date: Date) {
  return new Intl.DateTimeFormat('es-PE', { dateStyle: 'long', timeZone: 'UTC' }).format(date);
}

export function readingMinutes(markdown = '') {
  const words = markdown.replace(/https?:\/\/\S+/g, '').match(/[\p{L}\p{N}]+/gu);
  return Math.max(1, Math.ceil((words?.length ?? 0) / 220));
}
