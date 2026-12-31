import { readBlocks } from '../certificates';
import { chainReport, inspectChain } from '../chain/model';
import { chainView } from '../chain/view';
import type { Processor } from '../types';

export const process: Processor = async ({ text, files }) => {
  const chain = await inspectChain(readBlocks(text, files));
  return { text: chainReport(chain), preview: chainView(chain) };
};
