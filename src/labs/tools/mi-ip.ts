import type { Processor } from '../types';

export function readPublicIp(trace: string) {
  const address = trace.match(/^ip=([^\r\n]+)$/m)?.[1];
  if (address && /^[\da-f:.]+$/i.test(address)) {
    if (address.includes(':')) {
      try {
        new URL(`http://[${address}]/`);
        return address;
      } catch {
        // An invalid IPv6 address falls through to the error below.
      }
    } else if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(address) && address.split('.').every((part) => Number(part) <= 255)) {
      return address;
    }
  }
  throw new Error('Umasapa no devolvió una dirección IP válida.');
}

export const process: Processor = async () => {
  let response: Response;
  try {
    response = await fetch('/cdn-cgi/trace', {
      cache: 'no-store',
      credentials: 'omit',
      redirect: 'error',
      signal: AbortSignal.timeout(6000),
    });
  } catch {
    throw new Error('No se pudo consultar tu IP. Inténtalo de nuevo.');
  }
  if (!response.ok || !response.headers.get('content-type')?.startsWith('text/plain')) {
    throw new Error('La consulta de IP no está disponible en este servidor.');
  }
  return { text: readPublicIp(await response.text()), downloads: [] };
};
