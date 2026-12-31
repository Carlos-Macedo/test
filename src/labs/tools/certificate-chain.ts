import { AuthorityKeyIdentifierExtension, BasicConstraintsExtension, SubjectKeyIdentifierExtension } from '@peculiar/x509';
import { readBlocks, readCert, validity, verifySignature } from '../certificates';
import { digest } from '../encoding';
import type { Processor } from '../types';

export const process: Processor = async ({ text, files }) => {
  const blocks = readBlocks(text, files);
  const entries = await Promise.all(blocks.map(async (block) => [await digest('SHA-256', block.bytes), readCert(block)] as const));
  const certs = [...new Map(entries).values()];
  const nodes = await Promise.all(certs.map(async (cert, index) => {
    const aki = cert.getExtension(AuthorityKeyIdentifierExtension)?.keyId;
    const ski = cert.getExtension(SubjectKeyIdentifierExtension)?.keyId;
    const candidates = await Promise.all(certs.flatMap((parent, position) => {
      if (parent.subject !== cert.issuer || cert === parent) return [];
      const parentKey = parent.getExtension(SubjectKeyIdentifierExtension)?.keyId;
      if (aki && parentKey && aki !== parentKey) return [];
      return verifySignature(() => cert.verify({ publicKey: parent.publicKey, signatureOnly: true }, crypto))
        .then((status) => ({ position, status }));
    }));
    const verified = candidates.filter(({ status }) => status === 'Firma verificada');
    const candidatesForTree = verified.length ? verified : candidates;
    const parent = candidatesForTree.length === 1 ? candidatesForTree[0].position : undefined;
    const self = cert.subject === cert.issuer ? await verifySignature(() => cert.verify({ publicKey: cert.publicKey, signatureOnly: true }, crypto)) : undefined;
    const ca = cert.getExtension(BasicConstraintsExtension)?.ca;
    const role = ca ? self === 'Firma verificada' ? 'Raíz autofirmada' : 'CA intermedia o emisora' : 'Certificado final';
    const relationships = candidates.map(({ position, status }) => `Emisor candidato #${position + 1}: ${status}`).join('\n');
    const text = [
      `#${index + 1} ${role}: ${cert.subject}`, `Issuer: ${cert.issuer}`,
      `Vigencia: ${cert.notBefore.toISOString()} – ${cert.notAfter.toISOString()} · ${validity(cert)}`,
      `SKI: ${ski ?? 'ausente'} · AKI: ${aki ?? 'ausente'}`,
      relationships || 'Sin otro emisor candidato en los archivos cargados.',
      self ? `Autofirma: ${self}` : '',
    ].filter(Boolean).join('\n');
    return { parent, text, label: `#${index + 1} ${role}: ${cert.subject}` };
  }));
  const rendered = new Set<number>();
  function branch(index: number) {
    rendered.add(index);
    const { label, text } = nodes[index];
    const item = document.createElement('li');
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    const body = document.createElement('pre');
    summary.textContent = label;
    body.textContent = text;
    details.open = true;
    details.append(summary, body);
    item.append(details);
    const descendants = document.createElement('ul');
    nodes.forEach((node, position) => {
      if (node.parent === index && !rendered.has(position)) descendants.append(branch(position));
    });
    if (descendants.childElementCount) item.append(descendants);
    return item;
  }
  const preview = document.createElement('ul');
  nodes.forEach(({ parent }, index) => { if (parent === undefined) preview.append(branch(index)); });
  nodes.forEach((_, index) => { if (!rendered.has(index)) preview.append(branch(index)); });
  return { text: nodes.map((node) => node.text).join('\n\n') + '\n\nConfianza de la cadena: sin evaluar.', preview };
};
