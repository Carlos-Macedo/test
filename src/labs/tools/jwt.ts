import { decodeBase64, decodeText } from '../encoding';
import { formatJson } from '../json';
import type { Processor } from '../types';

export const process: Processor = ({ text }) => {
  const parts = text.trim().split('.');
  if (parts.length !== 3 || !parts[0] || !parts[1] || parts.some((part) => !/^[\w-]*$/.test(part))) {
    throw new Error('Introduce un JWT compacto de tres segmentos Base64URL.');
  }
  const [header, payload] = parts.slice(0, 2).map((part) => decodeText(decodeBase64(part, true)));
  const claims = JSON.parse(payload);
  const metadata = JSON.parse(header);
  if (!claims || !metadata || typeof claims !== 'object' || typeof metadata !== 'object' ||
      Array.isArray(claims) || Array.isArray(metadata)) throw new Error('Header y payload deben ser objetos JSON.');
  decodeBase64(parts[2], true);
  const dates = ['iat', 'exp', 'nbf'].flatMap((key) => {
    if (!Object.hasOwn(claims, key)) return [];
    const date = new Date(typeof claims[key] === 'number' ? claims[key] * 1000 : NaN);
    return [`${key}: ${Number.isFinite(date.getTime()) ? date.toISOString() : 'Fecha inválida'}`];
  });
  const expiration = typeof claims.exp === 'number' && Number.isFinite(new Date(claims.exp * 1000).getTime())
    ? (claims.exp * 1000 <= Date.now() ? 'Vencido según exp.' : 'Aún vigente según exp.')
    : 'Vencimiento indeterminado.';
  const activation = typeof claims.nbf === 'number' && claims.nbf * 1000 > Date.now() ? 'Aún no activo según nbf.\n' : '';
  return { text: `Header\n${formatJson(header, 2).result}\n\nPayload\n${formatJson(payload, 2).result}\n\nSignature\n${parts[2] || '(vacía)'}\n\n${[...dates, expiration].join('\n')}\n${activation}Firma sin verificar.` };
};
