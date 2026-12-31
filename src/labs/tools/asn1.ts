import { Integer, ObjectIdentifier, type BaseBlock } from 'asn1js';
import { asnTree, children, oneBlock } from '../certificates';
import { hex } from '../encoding';
import type { Processor } from '../types';

function render(block: BaseBlock): HTMLElement {
  const details = document.createElement('details');
  const summary = document.createElement('summary');
  const { tagClass, tagNumber } = block.idBlock;
  const type = (block.constructor as typeof BaseBlock).NAME;
  const raw = block.valueBeforeDecodeView;
  summary.textContent = `${type} · clase ${tagClass}, etiqueta ${tagNumber} · ${raw.length} bytes`;
  details.append(summary);
  const elements = children(block);
  if (elements.length) {
    const list = document.createElement('ul');
    for (const element of elements) {
      const item = document.createElement('li');
      item.append(render(element));
      list.append(item);
    }
    details.append(list);
  } else {
    const value = document.createElement('p');
    const decoded = (block.valueBlock as { value?: unknown; valueDec?: number }).value;
    const label = block instanceof ObjectIdentifier ? block.valueBlock.toString()
      : block instanceof Integer && raw.length <= 10 ? block.toBigInt().toString()
      : typeof decoded === 'string' || typeof decoded === 'boolean' ? String(decoded).slice(0, 256)
      : '';
    value.textContent = [label, hex(raw.slice(0, 128)) + (raw.length > 128 ? '…' : '')].filter(Boolean).join(' · ');
    details.append(value);
  }
  return details;
}

export const process: Processor = ({ text, file }) => {
  const block = oneBlock(text, file);
  const tree = asnTree(block.bytes);
  const preview = render(tree) as HTMLDetailsElement;
  preview.open = true;
  return { text: `${block.bytes.length} bytes\n${hex(block.bytes)}`, preview };
};
