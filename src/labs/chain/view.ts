import { algorithm, extensionLines, publicKeyInfo, version } from '../certificates';
import { issuerNote, trustNote, type CertificateNode, type Chain } from './model';

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = '') {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
}

function rows(items: [string, string][]) {
  const list = element('dl', 'chain-fields');
  for (const [label, value] of items) {
    list.append(element('dt', '', label), element('dd', '', value));
  }
  return list;
}

const date = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeZone: 'UTC' });

function signature(text: string) {
  const badge = element('span', 'chain-signature', text);
  badge.dataset.state = text === 'Firma verificada' ? 'valid' : 'review';
  return badge;
}

export function chainView({ nodes, loaded, duplicates }: Chain) {
  const root = element('section', 'chain-view');
  const title = element('h2', '', 'Cadena de certificación');
  title.id = 'chain-title';
  root.setAttribute('aria-labelledby', title.id);
  const summary = element('dl', 'chain-summary');
  const metrics = [
    { label: 'Certificados cargados', value: loaded },
    ...['Vigente por fecha', 'Vencido', 'Aún no vigente'].map((temporal, index) => ({
      label: ['Vigentes por fecha', 'Vencidos', 'Aún no vigentes'][index],
      value: nodes.filter((node) => node.temporal === temporal).length,
    })),
  ];
  for (const { label, value } of metrics) {
    const stat = element('div', 'chain-stat');
    stat.append(element('dt', 'meta', label), element('dd', '', String(value)));
    summary.append(stat);
  }
  root.append(title, summary);
  if (duplicates) root.append(element('p', 'meta', `El diagrama muestra ${nodes.length} certificados únicos. Duplicados detectados: ${duplicates}.`));
  if (nodes.some((node) => node.possibleCycle)) root.append(element('p', 'chain-notice', 'Hay posibles ciclos entre emisores candidatos. Revisa las referencias de cada tarjeta.'));
  if (nodes.some((node) => node.crossSigned)) root.append(element('p', 'chain-notice', 'Posible certificación cruzada: hay certificados de CA con el mismo sujeto y clave pública, emitidos por autoridades distintas.'));
  root.append(element('p', 'meta', trustNote));

  const layout = element('div', 'chain-layout');
  const tree = element('ul', 'chain-tree');
  tree.setAttribute('aria-label', 'Certificados y conexiones');
  const panel = element('section', 'chain-detail');
  panel.setAttribute('aria-label', 'Detalles del certificado seleccionado');
  const buttons = new Map<number, HTMLButtonElement>();
  const descendants = new Map<number, CertificateNode[]>();
  for (const node of nodes) {
    if (!node.parent) continue;
    const siblings = descendants.get(node.parent.issuer) ?? [];
    siblings.push(node);
    descendants.set(node.parent.issuer, siblings);
  }

  function select(node: CertificateNode, moveFocus = false) {
    for (const [index, button] of buttons) button.setAttribute('aria-pressed', String(index === node.index));
    const title = element('h3', '', node.name);
    title.tabIndex = -1;
    panel.replaceChildren(element('p', 'meta', `Certificado ${node.index + 1} de ${nodes.length}`), title, rows([
      ['Tipo', node.role],
      ['Estado temporal', node.temporal],
      ['Vigente desde (UTC)', node.cert.notBefore.toISOString()],
      ['Vence (UTC)', node.cert.notAfter.toISOString()],
      ['Autofirma', node.self ?? 'No corresponde'],
    ]));
    const relationships = element('ul', 'chain-relations');
    relationships.setAttribute('aria-label', 'Emisores candidatos');
    for (const relationship of node.candidates) {
      const item = element('li');
      const issuer = nodes[relationship.issuer];
      const button = element('button', 'chain-reference', `#${issuer.index + 1} ${issuer.name}`);
      button.type = 'button';
      button.addEventListener('click', () => select(issuer, true));
      item.append(button, signature(relationship.status));
      relationships.append(item);
    }
    if (relationships.childElementCount) panel.append(relationships);
    else if (issuerNote(node)) panel.append(element('p', 'chain-notice', issuerNote(node)));
    const technical = element('details', 'chain-technical');
    technical.append(element('summary', '', 'Detalles técnicos'));
    technical.addEventListener('toggle', async () => {
      if (!technical.open || technical.childElementCount > 1) return;
      const details = rows([
        ['Subject (DN)', node.cert.subject], ['Issuer (DN)', node.cert.issuer],
        ['Número de serie', node.cert.serialNumber], ['Versión', String(version(node.block))],
        ['Algoritmo de firma', algorithm(node.cert.signatureAlgorithm)],
        ['SKI', node.ski ?? 'Ausente'], ['AKI', node.aki ?? 'Ausente'], ['SHA-256', node.fingerprint],
      ]);
      const extensions = element('details');
      extensions.append(element('summary', '', 'Extensiones y OID'));
      // Include each OID even when the extension has a friendly label.
      const extensionReport = node.cert.extensions.map((extension) => {
        try {
          return `${extension.type}\n${extensionLines([extension])}`;
        } catch {
          return `${extension.type}\nNo se pudo interpretar el valor.`;
        }
      }).join('\n\n');
      extensions.append(element('pre', '', extensionReport || 'Sin extensiones.'));
      technical.append(details, extensions);
      const key = await publicKeyInfo(node.cert.publicKey);
      details.append(element('dt', '', 'Clave pública'), element('dd', '', key));
    });
    panel.append(technical);
    if (moveFocus) title.focus();
  }

  function branch(node: CertificateNode): HTMLLIElement {
    const item = element('li', 'chain-branch');
    if (node.parent) {
      const connection = element('div', 'chain-connection');
      connection.append(signature(node.parent.status));
      item.append(connection);
    }
    const card = element('button', 'chain-node');
    card.type = 'button';
    card.setAttribute('aria-pressed', 'false');
    card.append(element('span', 'chain-node-type', `#${node.index + 1} · ${node.role}`),
      element('strong', '', node.name), element('span', 'meta', `Vence ${date.format(node.cert.notAfter)} (UTC)`));
    const temporal = element('span', 'chain-temporal', node.temporal);
    temporal.dataset.state = node.temporal === 'Vigente por fecha' ? 'valid' : 'review';
    card.append(temporal);
    if (issuerNote(node)) card.append(element('span', 'chain-notice', issuerNote(node)));
    if (node.candidates.length > 1) card.append(element('span', 'meta', `${node.candidates.length} emisores candidatos`));
    if (node.possibleCycle) card.append(element('span', 'chain-notice', 'Posible ciclo'));
    buttons.set(node.index, card);
    card.addEventListener('click', () => select(node, true));
    item.append(card);

    const alternatives = node.candidates.filter(({ issuer }) => issuer !== node.parent?.issuer);
    if (alternatives.length) {
      const list = element('ul', 'chain-relations');
      list.setAttribute('aria-label', `Otras conexiones de ${node.name}`);
      for (const { issuer, status } of alternatives) {
        const relation = element('li');
        const reference = element('button', 'chain-reference', `Emisor #${issuer + 1} · ${nodes[issuer].name}`);
        reference.type = 'button';
        reference.addEventListener('click', () => select(nodes[issuer], true));
        relation.append(reference, signature(status));
        list.append(relation);
      }
      item.append(list);
    }
    const children = descendants.get(node.index);
    if (children) {
      const list = element('ul', 'chain-children');
      list.append(...children.map(branch));
      item.append(list);
    }
    return item;
  }

  const roots = nodes.filter(({ parent }) => !parent).sort((a, b) =>
    Number(b.role === 'Raíz autofirmada') - Number(a.role === 'Raíz autofirmada'));
  tree.append(...roots.map(branch));
  layout.append(tree, panel);
  root.append(layout);
  select(roots[0]);
  return root;
}
