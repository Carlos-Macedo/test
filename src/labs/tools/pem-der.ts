import { oneBlock, readCert, readCsr } from '../certificates';
import type { Processor } from '../types';

export const process: Processor = ({ text, file }) => {
  const block = oneBlock(text, file);
  let pem: string;
  let name: string;
  if (block.label === 'CERTIFICATE') {
    pem = readCert(block).toString('pem'); name = 'certificado';
  } else if (block.label) {
    pem = readCsr(block).toString('pem'); name = 'solicitud';
  } else {
    try {
      pem = readCert(block).toString('pem'); name = 'certificado';
    } catch {
      pem = readCsr(block).toString('pem'); name = 'solicitud';
    }
  }
  return { text: pem, downloads: [
    { name: `${name}.pem`, type: 'application/x-pem-file', data: pem },
    { name: `${name}.der`, type: 'application/octet-stream', data: block.bytes },
  ] };
};
