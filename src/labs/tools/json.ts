import { decodeText, encodeText } from '../encoding';
import { formatJson } from '../json';
import type { Processor } from '../types';

export const process: Processor = ({ text, file, fields }) => {
  const source = file ? decodeText(file) : text;
  const { result, duplicates } = formatJson(source, fields.mode === 'Minificar' ? 0 : Number(fields.indent));
  const preview = document.createElement('p');
  preview.textContent = `Entrada: ${encodeText(source).length} bytes. Resultado: ${encodeText(result).length} bytes.`;
  if (duplicates.length) preview.textContent += ` Claves duplicadas conservadas: ${duplicates.slice(0, 10).join(', ')}.`;
  return {
    text: fields.mode === 'Validar' ? 'JSON válido.' : result,
    preview,
    downloads: [{ name: 'resultado.json', type: 'application/json', data: result }],
  };
};
