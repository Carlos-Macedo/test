import { decodeBase64, decodeText, encodeBase64, encodeText } from '../encoding';
import type { Processor } from '../types';

export const process: Processor = ({ text, fields }) => {
  const url = fields.variant === 'Base64URL';
  if (fields.mode === 'Codificar') return { text: encodeBase64(encodeText(text), url) };
  const bytes = decodeBase64(text, url);
  try {
    return { text: decodeText(bytes) };
  } catch {
    throw new Error('El contenido decodificado no es texto UTF-8 válido.');
  }
};
