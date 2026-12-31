import { AuthorityKeyIdentifierExtension, BasicConstraintsExtension, SubjectKeyIdentifierExtension } from '@peculiar/x509';
import { readCert, validity, verifySignature, type PublicBlock } from '../certificates';
import { digest } from '../encoding';

interface Relationship {
  issuer: number;
  status: Awaited<ReturnType<typeof verifySignature>>;
}

interface CertificateNode {
  index: number;
  cert: ReturnType<typeof readCert>;
  block: PublicBlock;
  fingerprint: string;
  name: string;
  role: string;
  temporal: ReturnType<typeof validity>;
  self?: Awaited<ReturnType<typeof verifySignature>>;
  ski?: string;
  aki?: string;
  candidates: Relationship[];
  parent?: Relationship;
  possibleCycle: boolean;
  crossSigned: boolean;
}

export type { CertificateNode };

export async function inspectChain(blocks: PublicBlock[], now = Date.now()) {
  const entries = await Promise.all(blocks.map(async (block) => ({
    fingerprint: await digest('SHA-256', block.bytes),
    cert: readCert(block),
    block,
  })));
  const unique = [...new Map(entries.map((entry) => [entry.fingerprint, entry])).values()];
  const identities = await Promise.all(unique.map(async (entry) => ({
    ...entry,
    key: await digest('SHA-256', new Uint8Array(entry.cert.publicKey.rawData)),
    ski: entry.cert.getExtension(SubjectKeyIdentifierExtension)?.keyId,
    aki: entry.cert.getExtension(AuthorityKeyIdentifierExtension)?.keyId,
  })));

  const nodes: CertificateNode[] = await Promise.all(identities.map(async ({ cert, block, fingerprint, key, ski, aki }, index) => {
    const candidates = await Promise.all(identities.flatMap(({ cert: issuer, ski: issuerKey }, position) => {
      if (position === index || issuer.subject !== cert.issuer || (aki && issuerKey && aki !== issuerKey)) return [];
      return verifySignature(() => cert.verify({ publicKey: issuer.publicKey, signatureOnly: true }, crypto))
        .then<Relationship>((status) => ({ issuer: position, status }));
    }));
    const self = cert.subject === cert.issuer
      ? await verifySignature(() => cert.verify({ publicKey: cert.publicKey, signatureOnly: true }, crypto))
      : undefined;
    const ca = cert.getExtension(BasicConstraintsExtension)?.ca;
    return {
      index, cert, block, fingerprint, ski, aki, candidates, self,
      name: cert.subjectName.getField('CN')[0] || 'Certificado sin nombre común',
      role: ca ? self === 'Firma verificada' ? 'Raíz autofirmada' : 'CA intermedia o emisora' : 'Certificado final',
      temporal: validity(cert, now),
      possibleCycle: false,
      crossSigned: Boolean(ca && identities.some((other) => other.key === key &&
        other.cert.subject === cert.subject && other.cert.issuer !== cert.issuer)),
    };
  }));

  function reaches(from: number, target: number, seen: Set<number>): boolean {
    if (from === target) return true;
    if (seen.has(from)) return false;
    seen.add(from);
    return nodes[from].candidates.some(({ issuer }) => reaches(issuer, target, seen));
  }

  for (const node of nodes) {
    node.possibleCycle = node.candidates.some(({ issuer }) => reaches(issuer, node.index, new Set()));
    // Keep the existing verified-first choice. Other relationships stay visible
    // and cycles are displayed as references, so the hierarchy stays finite.
    if (node.self === 'Firma verificada' || node.possibleCycle) continue;
    const verified = node.candidates.filter(({ status }) => status === 'Firma verificada');
    const preferred = verified.length ? verified : node.candidates;
    if (preferred.length === 1) node.parent = preferred[0];
  }

  return { nodes, loaded: blocks.length, duplicates: blocks.length - nodes.length };
}

export type Chain = Awaited<ReturnType<typeof inspectChain>>;

export function issuerNote(node: CertificateNode) {
  if (node.self === 'Firma verificada' || node.candidates.length) return '';
  return node.self ? 'Emisor sin confirmar' : 'Emisor faltante';
}

export const trustNote = 'Confianza de la cadena: sin evaluar. Revocación: no consultada.';

export function chainReport({ nodes, loaded, duplicates }: Chain) {
  const reports = nodes.map((node) => {
    const { cert, index, role, temporal, ski, aki, candidates, self } = node;
    return [
      `#${index + 1} ${role}: ${cert.subject}`, `Issuer: ${cert.issuer}`,
      `Vigencia: ${cert.notBefore.toISOString()} – ${cert.notAfter.toISOString()} · ${temporal}`,
      `SKI: ${ski ?? 'ausente'} · AKI: ${aki ?? 'ausente'}`,
      ...candidates.map(({ issuer, status }) => `Emisor candidato #${issuer + 1}: ${status}`),
      issuerNote(node), self ? `Autofirma: ${self}` : '',
      node.possibleCycle ? 'Posible ciclo entre emisores candidatos.' : '',
      node.crossSigned ? 'Posible certificación cruzada: mismo sujeto y clave, distinto emisor.' : '',
    ].filter(Boolean).join('\n');
  });
  return [`Certificados cargados: ${loaded} · Únicos: ${nodes.length} · Duplicados: ${duplicates}`, ...reports, trustNote].join('\n\n');
}
