import { algorithm, extensionLines, oneBlock, publicKeyInfo, readCert, validity, version } from '../certificates';
import { digest } from '../encoding';
import type { Processor } from '../types';

export const process: Processor = async ({ text, file }) => {
  const block = oneBlock(text, file);
  const cert = readCert(block);
  const fingerprint = await digest('SHA-256', block.bytes);
  const lines = [
    `Subject: ${cert.subject}`, `Issuer: ${cert.issuer}`, `Serial number: ${cert.serialNumber}`,
    `Versión: ${version(block)}`, `Not Before: ${cert.notBefore.toISOString()}`, `Not After: ${cert.notAfter.toISOString()}`,
    `Vigencia temporal: ${validity(cert)}`, `Algoritmo de firma: ${algorithm(cert.signatureAlgorithm)}`,
    `Clave pública: ${await publicKeyInfo(cert.publicKey)}`, `SHA-256: ${fingerprint}`,
  ];
  return { text: `${lines.join('\n')}\n\nExtensiones\n${extensionLines(cert.extensions) || 'Sin extensiones.'}\n\nConfianza criptográfica: sin evaluar.` };
};
