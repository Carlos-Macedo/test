import type { Processor } from '../types';

export function createUuids(count: number, upper: boolean) {
  if (!Number.isInteger(count) || count < 1 || count > 500) throw new Error('La cantidad debe ser un entero de 1 a 500.');
  return Array.from({ length: count }, () => {
    const uuid = crypto.randomUUID();
    return upper ? uuid.toUpperCase() : uuid;
  });
}

export const process: Processor = ({ fields }) => {
  const values = createUuids(Number(fields.count), fields.format === 'Mayúsculas');
  const preview = document.createElement('div');
  const select = document.createElement('select');
  select.setAttribute('aria-label', 'UUID individual');
  for (const value of values) select.add(new Option(value, value));
  const button = document.createElement('button');
  const message = document.createElement('span');
  button.type = 'button';
  button.textContent = 'Copiar UUID seleccionado';
  message.setAttribute('role', 'status');
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(select.value);
      message.textContent = ' UUID copiado.';
    } catch {
      message.textContent = ' No se pudo copiar. El resultado completo está disponible arriba.';
    }
  });
  preview.append(select, ' ', button, message);
  return { text: values.join('\n'), preview };
};
