import { diffArrays } from 'diff';
import type { Processor } from '../types';

export const process: Processor = ({ text, second }) => {
  if (text.length + second.length > 160_000) throw new Error('Límite combinado: 160 000 caracteres.');
  const lines = (source: string) => source ? source.split(/\r?\n/) : [];
  const leftLines = lines(text);
  const rightLines = lines(second);
  if (leftLines.length + rightLines.length > 4000) throw new Error('Límite combinado: 4000 líneas.');
  const changes = diffArrays(leftLines, rightLines, { timeout: 150 });
  if (!changes) throw new Error('La comparación superó el tiempo límite.');
  const preview = document.createElement('table');
  preview.createCaption().textContent = 'Comparación línea por línea';
  const header = preview.createTHead().insertRow();
  for (const label of ['Original', 'Revisado']) {
    const cell = document.createElement('th');
    cell.scope = 'col';
    cell.textContent = label;
    header.append(cell);
  }
  const body = preview.createTBody();
  const output: string[] = [];
  for (let index = 0; index < changes.length; index++) {
    const change = changes[index];
    const next = changes[index + 1];
    const pair = Boolean(change.removed && next?.added);
    const left = change.added ? [] : change.value;
    const right = pair ? next.value : change.removed ? [] : change.value;
    for (let line = 0; line < Math.max(left.length, right.length); line++) {
      const row = body.insertRow();
      const leftPrefix = left[line] !== undefined && (change.removed || pair) ? '− ' : '';
      const rightPrefix = right[line] !== undefined && (change.added || pair) ? '+ ' : '';
      row.insertCell().textContent = leftPrefix + (left[line] ?? '');
      row.insertCell().textContent = rightPrefix + (right[line] ?? '');
      row.dataset.change = leftPrefix && rightPrefix ? 'modified' : leftPrefix ? 'removed' : rightPrefix ? 'added' : '';
    }
    if (change.removed || change.added) output.push(...change.value.map((line) => `${change.removed ? '-' : '+'} ${line}`));
    if (pair) {
      output.push(...next.value.map((line) => `+ ${line}`));
      index++;
    }
  }
  return { text: output.join('\n') || 'Sin diferencias.', preview };
};
