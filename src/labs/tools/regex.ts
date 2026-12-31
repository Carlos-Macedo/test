import type { Processor } from '../types';

interface Match { index: number; length: number; value: string; captures: (string | undefined)[]; groups?: Record<string, string> }

export const process: Processor = async ({ text, fields }) => {
  if (fields.pattern.length > 4000 || text.length > 200_000) throw new Error('Límite: patrón de 4000 caracteres y texto de 200 000.');
  const worker = new Worker(new URL('../regex.worker.ts', import.meta.url), { type: 'module' });
  const matches = await new Promise<{ results: Match[]; truncated: boolean }>((resolve, reject) => {
    const timeout = setTimeout(() => {
      worker.terminate();
      reject(new Error('La expresión superó el tiempo límite.'));
    }, 1000);
    function finish() { clearTimeout(timeout); worker.terminate(); }
    worker.onmessage = ({ data }) => {
      finish();
      if (data.error) reject(new Error(data.error));
      else resolve(data);
    };
    worker.onerror = () => { finish(); reject(new Error('El analizador de expresiones no está disponible.')); };
    worker.postMessage({ text, pattern: fields.pattern, flags: fields.flags });
  });
  const preview = document.createElement('pre');
  preview.setAttribute('aria-label', 'Coincidencias resaltadas');
  let offset = 0;
  for (const match of matches.results) {
    preview.append(text.slice(offset, match.index));
    const mark = document.createElement('mark');
    mark.textContent = text.slice(match.index, match.index + match.length) || '⟨vacío⟩';
    preview.append(mark);
    offset = match.index + match.length;
  }
  preview.append(text.slice(offset));
  const details = matches.results.map(({ index, value, captures, groups }) =>
    `Posición ${index}: ${JSON.stringify(value)} · Grupos: ${JSON.stringify(groups ?? captures)}`);
  return {
    text: `${matches.results.length} coincidencias${matches.truncated ? ' (vista limitada a 500)' : ''}\n${details.join('\n')}`,
    preview,
  };
};
