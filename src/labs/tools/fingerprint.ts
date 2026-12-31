import { oneBlock, readCert } from '../certificates';
import { compareHex, digest } from '../encoding';
import type { Processor } from '../types';

export const process: Processor = async ({ text, file, fields }) => {
  const block = oneBlock(text, file);
  readCert(block);
  const hash = await digest(fields.algorithm, block.bytes);
  const preview = document.createElement('p');
  preview.textContent = compareHex(hash, fields.compare);
  const separated = hash.match(/../g)!.join(':');
  return { text: `${hash}\n${separated}`, preview };
};
