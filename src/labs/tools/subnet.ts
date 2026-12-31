import type { Processor } from '../types';

export function subnet(cidr: string) {
  const match = cidr.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
  if (!match) throw new Error('Usa el formato IPv4/prefijo.');
  const [a, b, c, d, prefix] = match.slice(1).map(Number);
  if (Math.max(a, b, c, d) > 255 || prefix > 32) throw new Error('Dirección o prefijo IPv4 fuera de rango.');
  const format = (address: number) => [24, 16, 8, 0].map((shift) => (address >>> shift) & 255).join('.');
  const address = a * 2 ** 24 + b * 2 ** 16 + c * 256 + d;
  const total = 2 ** (32 - prefix);
  const network = Math.floor(address / total) * total;
  const last = network + total - 1;
  return {
    network: format(network), mask: format(2 ** 32 - total),
    broadcast: prefix < 31 ? format(last) : 'No aplica',
    first: format(prefix < 31 ? network + 1 : network), last: format(prefix < 31 ? last - 1 : last),
    total, hosts: prefix < 31 ? total - 2 : total,
  };
}

export const process: Processor = ({ text }) => {
  const result = subnet(text);
  return { text: `Red: ${result.network}\nMáscara: ${result.mask}\nBroadcast: ${result.broadcast}\nRango utilizable: ${result.first} – ${result.last}\nDirecciones totales: ${result.total}\nHosts utilizables: ${result.hosts}` };
};
