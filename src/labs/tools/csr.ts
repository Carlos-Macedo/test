import { algorithm, extensionLines, oneBlock, publicKeyInfo, readCsr, verifySignature } from '../certificates';
import type { Processor } from '../types';

export const process: Processor = async ({ text, file }) => {
  const csr = readCsr(oneBlock(text, file));
  return { text: [
    `Subject: ${csr.subject}`,
    `Algoritmo de firma: ${algorithm(csr.signatureAlgorithm)}`,
    `Clave pública: ${await publicKeyInfo(csr.publicKey)}`,
    csr.publicKey.toString('pem'),
    `Autofirma: ${await verifySignature(() => csr.verify(crypto))}`,
    `Extensiones solicitadas\n${extensionLines(csr.extensions) || 'Sin extensiones.'}`,
  ].join('\n\n') };
};
