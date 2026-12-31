export function encodeBase64(bytes: Uint8Array, url = false) {
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  }
  const encoded = btoa(binary);
  return url ? encoded.replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '') : encoded;
}

export function decodeBase64(text: string, url = false) {
  const input = text.trim();
  const pattern = url ? /^[\w-]*={0,2}$/ : /^[A-Za-z0-9+/]*={0,2}$/;
  const normalized = input.replace(/=+$/, '');
  if (!pattern.test(input) || (input.includes('=') && input.length % 4 !== 0)) throw new Error('Base64 inválido.');
  const bytes = Uint8Array.from(atob(normalized.replaceAll('-', '+').replaceAll('_', '/')), (char) => char.charCodeAt(0));
  if (encodeBase64(bytes, url).replace(/=+$/, '') !== normalized) throw new Error('Base64 inválido.');
  return bytes;
}

export const encodeText = (text: string) => new TextEncoder().encode(text);
export const decodeText = (bytes: Uint8Array) => new TextDecoder('utf-8', { fatal: true }).decode(bytes);
export const hex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
export async function digest(algorithm: string, bytes: Uint8Array<ArrayBuffer>) {
  return hex(new Uint8Array(await crypto.subtle.digest(algorithm, bytes)));
}

export function compareHex(calculated: string, expected: string) {
  if (!expected.trim()) return '';
  const normalized = expected.replace(/[:\s]/g, '').toLowerCase();
  if (!/^[\da-f]+$/.test(normalized) || normalized.length !== calculated.length) {
    throw new Error(`Introduce una huella hexadecimal de ${calculated.length} caracteres.`);
  }
  return normalized === calculated ? 'Coincide.' : 'Las huellas son diferentes.';
}
