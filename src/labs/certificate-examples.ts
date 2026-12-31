import certificate from '../../tests/fixtures/certificado.pem?raw';
import root from '../../tests/fixtures/root.pem?raw';
import request from '../../tests/fixtures/solicitud.pem?raw';

export function certificateSample(id: string) {
  if (id === 'csr') return request;
  if (id === 'certificate-chain') return certificate + root;
  return certificate;
}
