import Papa from 'papaparse';
import { formatJson } from '../json';
import type { Processor } from '../types';

function table(rows: string[][]) {
  const table = document.createElement('table');
  table.createCaption().textContent = 'Vista previa (hasta 20 filas y 20 columnas)';
  const body = table.createTBody();
  for (const row of rows.slice(0, 20)) {
    const tr = body.insertRow();
    for (const value of row.slice(0, 20)) tr.insertCell().textContent = value;
  }
  return table;
}

export const process: Processor = ({ text, fields }) => {
  const delimiter = fields.delimiter === 'Tabulador' ? '\t' : fields.delimiter === 'Punto y coma' ? ';' : ',';
  const header = fields.headers === 'Sí';
  if (!text.trim()) throw new Error('Introduce datos para convertir.');
  if (fields.mode === 'CSV a JSON') {
    const parsed = Papa.parse<string[]>(text, { delimiter, skipEmptyLines: true });
    if (parsed.errors.length) throw new Error(parsed.errors[0].message);
    const [keys, ...records] = parsed.data;
    if (!keys || keys.length > 500 || parsed.data.length > 20_000) throw new Error('Límite de 20 000 filas y 500 columnas.');
    if (header && (new Set(keys).size !== keys.length || keys.some((key) => !key.trim()))) throw new Error('Los encabezados deben tener nombres únicos y no vacíos.');
    if (records.some((row) => row.length !== keys.length)) throw new Error('Las filas deben tener la misma cantidad de columnas.');
    const data = header ? records.map((row) => Object.fromEntries(keys.map((key, index) => [key, row[index]]))) : parsed.data;
    const result = JSON.stringify(data, null, 2);
    if (result.length > 4 * 1024 * 1024) throw new Error('El resultado supera 4 MiB.');
    return { text: result, preview: table(parsed.data), downloads: [{ name: 'datos.json', type: 'application/json', data: result }] };
  }
  const checked = formatJson(text, 0);
  if (checked.duplicates.length || checked.unsafeNumber) throw new Error('Hay claves duplicadas o números fuera del rango seguro.');
  const source: unknown = JSON.parse(checked.result);
  if (!Array.isArray(source) || !source.length || source.length > 20_000) throw new Error('Introduce un arreglo JSON de hasta 20 000 filas.');
  const scalar = (value: unknown) => value === null || ['string', 'boolean', 'number'].includes(typeof value);
  const arrays = source.every((row) => Array.isArray(row) && row.every(scalar));
  const objects = source.every((row) => row && typeof row === 'object' && !Array.isArray(row) && Object.values(row).every(scalar));
  if (!arrays && !objects) throw new Error('Usa filas uniformes de objetos o arreglos con valores simples.');
  const keys = objects ? [...new Set(source.flatMap((row) => Object.keys(row)))] : [];
  if (keys.length > 500 || (objects && source.length * keys.length > 500_000)) throw new Error('Límite: 500 columnas y 500 000 celdas.');
  const rows = objects ? source.map((row) => keys.map((key) => Object.hasOwn(row, key) ? row[key] : '')) : source;
  if (rows.some((row) => row.length > 500 || row.length !== rows[0].length) ||
      rows.length * rows[0].length > 500_000) throw new Error('Usa filas del mismo tamaño, hasta 500 columnas y 500 000 celdas.');
  const matrix = objects && header ? [keys, ...rows] : rows;
  const result = Papa.unparse(matrix, { delimiter, escapeFormulae: fields.spreadsheet === 'Sí' ? /^[=+\-@\t\r\n＝＋－＠]|^\s+[=+\-@]/ : false });
  if (result.length > 4 * 1024 * 1024) throw new Error('El resultado supera 4 MiB.');
  return { text: result, preview: table(matrix.slice(0, 20).map((row) => row.map(String))), downloads: [{ name: 'datos.csv', type: 'text/csv;charset=utf-8', data: result }] };
};
