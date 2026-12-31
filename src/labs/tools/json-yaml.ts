import { parseDocument, stringify } from 'yaml';
import { formatJson } from '../json';
import type { Processor } from '../types';

export const process: Processor = ({ text, fields }) => {
  const indent = Number(fields.indent);
  if (fields.mode === 'JSON a YAML') {
    const checked = formatJson(text, 0);
    if (checked.duplicates.length || checked.unsafeNumber) throw new Error('Hay claves duplicadas o números fuera del rango seguro.');
    return { text: stringify(JSON.parse(checked.result), { indent }) };
  }
  const document = parseDocument(text, { schema: 'core', customTags: [], intAsBigInt: true, strict: true, uniqueKeys: true });
  if (document.errors.length || document.warnings.length) throw new Error((document.errors[0] ?? document.warnings[0]).message);
  const value = document.toJS({ maxAliasCount: 0, mapAsMap: true });
  const result = JSON.stringify(value, (_, item) => {
    if (typeof item === 'bigint') {
      if (!Number.isSafeInteger(Number(item))) throw new Error('Hay un entero fuera del rango seguro de JSON.');
      return Number(item);
    }
    if (typeof item === 'number' && !Number.isFinite(item)) throw new Error('JSON no admite infinitos ni NaN.');
    if (item instanceof Map) {
      if ([...item.keys()].some((key) => typeof key !== 'string')) throw new Error('JSON requiere claves de texto.');
      return Object.fromEntries(item);
    }
    return item;
  }, indent);
  return { text: result };
};
