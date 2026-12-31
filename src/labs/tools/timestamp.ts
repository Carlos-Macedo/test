import { parseIso, zoneFormatter } from '../time';
import type { Processor } from '../types';

export const process: Processor = ({ text, fields }) => {
  let date: Date;
  if (fields.mode === 'Fecha a timestamp') date = parseIso(text);
  else if (fields.mode === 'Timestamp actual') date = new Date();
  else {
    if (!/^-?\d+(?:\.\d+)?$/.test(text.trim())) throw new Error('Introduce un timestamp numérico.');
    const millis = Number(text) * (fields.unit === 'Segundos' ? 1000 : 1);
    if (!Number.isFinite(millis) || Math.abs(millis) > 8.64e15) throw new Error('Timestamp fuera de rango.');
    date = new Date(Math.round(millis));
  }
  const local = zoneFormatter(fields.zone).format(date);
  return { text: `UTC: ${date.toISOString()}\n${fields.zone}: ${local}\nSegundos: ${date.getTime() / 1000}\nMilisegundos: ${date.getTime()}` };
};
