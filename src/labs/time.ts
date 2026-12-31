export function parseIso(text: string) {
  const match = text.trim().match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/i);
  if (!match) throw new Error('Usa una fecha ISO con zona explícita.');
  const [, year, month, day] = match;
  const calendar = new Date(`${year}-${month}-${day}T00:00:00Z`);
  const date = new Date(text.trim());
  if (!Number.isFinite(date.getTime()) || !Number.isFinite(calendar.getTime()) ||
      calendar.toISOString().slice(0, 10) !== `${year}-${month}-${day}` || Number(match[4]) > 23) {
    throw new Error('Fecha inválida.');
  }
  return date;
}

export function zoneFormatter(zone: string) {
  if (!zone.trim()) throw new Error('Introduce una zona horaria.');
  return new Intl.DateTimeFormat('es-PE', {
    timeZone: zone.trim(), year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit', timeZoneName: 'shortOffset',
  });
}
