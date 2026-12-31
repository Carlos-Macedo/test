import 'reflect-metadata';
import { fromBER, BaseBlock } from 'asn1js';
import { Pkcs10CertificateRequest, X509Certificate, type PublicKey } from '@peculiar/x509';
import { decodeBase64, decodeText, hex } from './encoding';

export const limits = { maxDepth: 32, maxNodes: 5000, maxContentLength: 1024 * 1024, parseEmbedded: false, requireFullInput: true };
const parseOptions = { berOptions: limits };
type PublicLabel = 'CERTIFICATE' | 'CERTIFICATE REQUEST' | 'NEW CERTIFICATE REQUEST';
export interface PublicBlock { bytes: Uint8Array<ArrayBuffer>; label?: PublicLabel }

export function readBlocks(text: string, files: Uint8Array<ArrayBuffer>[] = []) {
  const blocks: PublicBlock[] = [];
  function readPem(source: string) {
    const pattern = /-----BEGIN (CERTIFICATE|CERTIFICATE REQUEST|NEW CERTIFICATE REQUEST)-----\s*([\sA-Za-z0-9+/=]+?)\s*-----END \1-----/g;
    const matches = [...source.matchAll(pattern)];
    if (!matches.length || source.replace(pattern, '').trim()) throw new Error('Solo se aceptan bloques PEM de certificados públicos y CSR.');
    for (const match of matches) blocks.push({ label: match[1] as PublicLabel, bytes: decodeBase64(match[2].replace(/\s+/g, '')) });
  }
  if (text.trim()) readPem(text.trim());
  for (const file of files) {
    const prefix = new TextDecoder().decode(file.subarray(0, 128));
    if (prefix.trimStart().startsWith('-----')) readPem(decodeText(file));
    else blocks.push({ bytes: file });
  }
  if (!blocks.length || blocks.length > 32) throw new Error('Introduce de 1 a 32 objetos públicos.');
  return blocks;
}

export function children(block: BaseBlock): BaseBlock[] {
  const value = block.valueBlock as { value?: unknown };
  return Array.isArray(value.value) ? value.value.filter((child): child is BaseBlock => child instanceof BaseBlock) : [];
}

export function asnTree(bytes: Uint8Array<ArrayBuffer>, strict = false) {
  const result = fromBER(bytes, { ...limits, encodingRules: strict ? 'DER' : 'BER' });
  if (result.offset !== bytes.length || result.offset < 1) throw new Error('Estructura ASN.1 inválida o fuera de los límites.');
  const shape = children(result.result).map((block) => block.idBlock.tagClass === 1 ? block.idBlock.tagNumber : -1);
  if (shape[0] === 2 && (
    (shape[1] === 16 && (shape.length === 2 || shape[2] === 4 || shape[2] === 16)) ||
    shape[1] === 4 || (shape.length >= 9 && shape.slice(0, 9).every((tag) => tag === 2))
  )) throw new Error('El archivo tiene una estructura de clave privada o contenedor de credenciales.');
  if (shape.length === 2 && shape[0] === 16 && shape[1] === 4) {
    throw new Error('Este contenedor binario podría contener una clave privada cifrada.');
  }
  return result.result;
}

export function oneBlock(text: string, file?: Uint8Array<ArrayBuffer>) {
  const blocks = readBlocks(file ? '' : text, file ? [file] : []);
  if (blocks.length !== 1) throw new Error('Introduce un solo objeto.');
  return blocks[0];
}

export function readCert(block: PublicBlock) {
  if (block.label && block.label !== 'CERTIFICATE') throw new Error('Se requiere un certificado X.509.');
  asnTree(block.bytes, true);
  return new X509Certificate(block.bytes, parseOptions);
}

export function readCsr(block: PublicBlock) {
  if (block.label === 'CERTIFICATE') throw new Error('Se requiere una solicitud CSR PKCS #10.');
  asnTree(block.bytes, true);
  return new Pkcs10CertificateRequest(block.bytes, parseOptions);
}

export function version(block: PublicBlock) {
  const [tbs] = children(asnTree(block.bytes, true));
  const [first] = children(tbs);
  const [value] = first.idBlock.tagClass === 3 && first.idBlock.tagNumber === 0 ? children(first) : [];
  return value ? Number((value.valueBlock as { valueDec?: number }).valueDec) + 1 : 1;
}

export function algorithm(value: Algorithm & { hash?: Algorithm; namedCurve?: string; modulusLength?: number }) {
  return [value.name, value.hash?.name, value.namedCurve, value.modulusLength ? `${value.modulusLength} bits` : ''].filter(Boolean).join(' · ');
}

export async function publicKeyInfo(key: PublicKey) {
  try {
    const { algorithm: details } = await key.export(crypto);
    const curve = (details as EcKeyAlgorithm).namedCurve;
    const size = curve?.match(/^P-(\d+)$/)?.[1];
    return [algorithm(details), size ? `${size} bits` : details.name === 'Ed25519' ? '256 bits' : ''].filter(Boolean).join(' · ');
  } catch {
    return `${algorithm(key.algorithm)} · Tamaño no disponible en este navegador`;
  }
}

export function extensionLines(extensions: X509Certificate['extensions']) {
  const labels: Record<string, string> = {
    '2.5.29.15': 'Key Usage', '2.5.29.37': 'Extended Key Usage', '2.5.29.19': 'Basic Constraints',
    '2.5.29.17': 'Subject Alternative Name', '2.5.29.35': 'Authority Key Identifier',
    '2.5.29.14': 'Subject Key Identifier', '2.5.29.32': 'Certificate Policies',
  };
  return extensions.map((item) => {
    const details = labels[item.type] ? item.toString('text').trim() : hex(new Uint8Array(item.value).slice(0, 256));
    return `${labels[item.type] ?? item.type}${item.critical ? ' (crítica)' : ''}\n${details}`;
  }).join('\n\n');
}

export function validity(cert: X509Certificate, now = Date.now()) {
  return now < cert.notBefore.getTime() ? 'Aún no vigente' : now > cert.notAfter.getTime() ? 'Vencido' : 'Vigente por fecha';
}

export async function verifySignature(verify: () => Promise<boolean>) {
  try {
    return await verify() ? 'Firma verificada' : 'Firma inválida';
  } catch {
    return 'Firma no verificable en este navegador';
  }
}
