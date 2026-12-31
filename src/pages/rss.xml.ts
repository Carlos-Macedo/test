import type { APIRoute } from 'astro';
import { articleUrl, publishedArticles } from '../content/articles';

const xmlEntities: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };
const escapeXml = (value: string) => value.replace(/[&<>"']/g, (character) => xmlEntities[character]);

export const GET: APIRoute = async ({ site }) => {
  const blogUrl = escapeXml(new URL('/blog/', site).href);
  const feedUrl = escapeXml(new URL('/rss.xml', site).href);
  const articles = await publishedArticles();
  const items = articles.map((article) => {
    const url = escapeXml(new URL(articleUrl(article), site).href);
    return `<item>
      <title>${escapeXml(article.data.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <description>${escapeXml(article.data.description)}</description>
      <pubDate>${article.data.published.toUTCString()}</pubDate>
      <category>${escapeXml(article.data.category)}</category>
    </item>`;
  });

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Blog de Umasapa</title>
    <link>${blogUrl}</link>
    <description>Notas sobre desarrollo de software y tecnología.</description>
    <language>es-PE</language>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml" />
    ${items.join('\n    ')}
  </channel>
</rss>`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
