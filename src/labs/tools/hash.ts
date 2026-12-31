import { compareHex, digest, encodeText } from '../encoding';
import type { Processor } from '../types';

export const process: Processor = async ({ text, file, fields }) => {
  const hash = await digest(fields.algorithm, file ?? encodeText(text));
  const preview = document.createElement('p');
  preview.textContent = compareHex(hash, fields.compare);
  return { text: hash, preview };
};
