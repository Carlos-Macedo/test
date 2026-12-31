import DOMPurify from 'dompurify';
import { marked } from 'marked';
import type { Processor } from '../types';

export const process: Processor = async ({ text }) => {
  if (text.length > 100_000) throw new Error('El Markdown supera 100 000 caracteres.');
  const html = await marked.parse(text, { gfm: true });
  const fragment = DOMPurify.sanitize(html, {
    RETURN_DOM_FRAGMENT: true,
    ALLOWED_TAGS: ['a', 'blockquote', 'br', 'code', 'del', 'em', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'li', 'ol', 'p', 'pre', 'strong', 'table', 'tbody', 'td', 'th', 'thead', 'tr', 'ul'],
    ALLOWED_ATTR: ['href', 'title', 'start'],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
  });
  const preview = document.createElement('div');
  preview.className = 'prose';
  if (fragment) preview.append(fragment);
  const sanitized = preview.innerHTML;
  return { text: sanitized, preview, downloads: [
    { name: 'documento.md', type: 'text/markdown;charset=utf-8', data: text },
    { name: 'documento.html', type: 'text/html;charset=utf-8', data: '<!doctype html><html lang="es"><meta charset="utf-8"><title>Documento Markdown</title>' + sanitized },
  ] };
};
