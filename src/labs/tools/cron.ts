import { CronExpressionParser } from 'cron-parser';
import { zoneFormatter } from '../time';
import type { Processor } from '../types';

export const process: Processor = ({ fields }) => {
  const values = [fields.minute, fields.hour, fields.day, fields.month, fields.weekday].map((field) => field.trim());
  if (values.some((field) => !/^[\d*,/-]{1,40}$/.test(field))) throw new Error('Completa los cinco campos cron con valores numéricos, rangos o *.');
  const expression = values.join(' ');
  const formatter = zoneFormatter(fields.zone);
  const cron = CronExpressionParser.parse(expression, { tz: fields.zone.trim() });
  const next = cron.take(5).map((date) => formatter.format(date.toDate()));
  if (!next.length) throw new Error('La expresión no tiene próximas ejecuciones calculables.');
  const preview = document.createElement('div');
  const summary = document.createElement('p');
  summary.textContent = ['Minuto', 'Hora', 'Día del mes', 'Mes', 'Día de la semana']
    .map((label, index) => `${label}: ${values[index] === '*' ? 'cualquiera' : values[index]}`).join(' · ');
  const heading = document.createElement('p');
  heading.textContent = `Próximas ejecuciones en ${fields.zone}`;
  const list = document.createElement('ol');
  for (const date of next) {
    const entry = document.createElement('li');
    entry.textContent = date;
    list.append(entry);
  }
  preview.append(summary, heading, list);
  return { text: expression, preview };
};
