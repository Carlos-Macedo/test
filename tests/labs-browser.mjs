import assert from 'node:assert/strict';
import { X509Certificate } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const origin = process.env.LABS_ORIGIN ?? 'http://127.0.0.1:4324';
const labs = '/tecnologia/labs/';
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const fixtures = new URL('./fixtures/', import.meta.url);
const certificate = await readFile(new URL('certificado.pem', fixtures), 'utf8');
const root = await readFile(new URL('root.pem', fixtures), 'utf8');
const csr = await readFile(new URL('solicitud.pem', fixtures), 'utf8');

try {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  const unexpected = [];
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === origin && !url.search && route.request().method() === 'GET' &&
        (url.pathname.startsWith('/_astro/') || url.pathname.startsWith(labs) || url.pathname === '/favicon.png')) return route.continue();
    unexpected.push(url.href);
    return route.abort();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(10_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));
  await page.goto(origin + labs);
  const cards = page.locator('.lab-tile');
  assert.equal(await cards.count(), 22);
  await page.getByRole('searchbox').fill('subredes');
  assert.equal(await page.locator('.lab-tile:visible').count(), 1);
  await page.getByRole('searchbox').fill('');
  await page.getByLabel('Categoría').selectOption('Certificados digitales');
  assert.equal(await page.locator('.lab-tile:visible').count(), 6);
  await page.getByRole('button', { name: 'Modo claro' }).click();
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'light');

  async function open(id) {
    assert.equal((await page.goto(origin + labs + id + '/')).status(), 200);
    await page.locator('[data-action=run]').waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390, id);
  }

  async function run(pattern, action = 'Procesar') {
    await (action === 'Procesar' ? page.locator('[data-action=run]') : page.getByRole('button', { name: action, exact: true })).click();
    await page.locator('#lab-status, #lab-error').filter({ hasText: /Resultado listo|.+/ }).first().waitFor();
    await page.waitForFunction(() => document.querySelector('#lab-status').textContent !== 'Procesando…');
    assert.equal(await page.locator('#lab-error').isVisible(), false, page.url() + ' ' + await page.locator('#lab-error').textContent());
    if (pattern) assert.match(await page.locator('#lab-output').inputValue(), pattern);
  }

  const examples = {
    json: /9007199254740993/,
    hash: /ba7816bf/,
    base64: /wqFIb2xh/,
    timestamp: /2026-01-01T00:00:00/,
    uuid: /[\da-f]{8}-[\da-f]{4}-4/,
    qr: null,
    jwt: /ejemplo.*Firma sin verificar/s,
    cron: /0 9 \* \* 1-5/,
    regex: /2 coincidencias/,
    diff: /- En revisión.*\+ Revisado/s,
    'json-yaml': /sitio: Umasapa/,
    'csv-json': /"ciudad": "Lima"/,
    markdown: /<table>/,
    colores: /Contraste:/,
    subnet: /192\.0\.2\.31/,
  };
  for (const [id, pattern] of Object.entries(examples)) {
    await open(id);
    await run(pattern, 'Cargar ejemplo');
    if (id === 'qr') {
      assert.ok(await page.getByRole('img', { name: 'Vista previa del código QR' }).isVisible());
      const downloaded = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Descargar qr.svg' }).click();
      assert.equal((await downloaded).suggestedFilename(), 'qr.svg');
    }
  }

  for (const [id, input, pattern] of [
    ['x509', certificate, /labs\.example\.test.*2\.5\.29|labs\.example\.test.*Certificate Policies/s],
    ['csr', csr, /Firma verificada.*labs\.example\.test/s],
    ['asn1', certificate, /bytes\n30/],
    ['pem-der', csr, /BEGIN CERTIFICATE REQUEST/],
    ['fingerprint', certificate, /^[a-f0-9]{64}\n/],
    ['certificate-chain', certificate + root, /Emisor candidato #2: Firma verificada/],
  ]) {
    await open(id);
    await page.getByLabel('Entrada', { exact: true }).fill(input);
    await run(pattern);
  }

  await open('certificate-chain');
  const fixture = (name) => readFile(new URL(`chain/${name}.pem`, fixtures), 'utf8');
  const [chainLeaf, intermediate, rootA, rootB, crossA, crossB] = await Promise.all(
    ['leaf', 'intermediate', 'root-A', 'root-B', 'A-by-B', 'B-by-A'].map(fixture),
  );
  // A fixed instant makes validity assertions independent of the host clock.
  const issued = new X509Certificate(chainLeaf).validFromDate.getTime();
  await page.clock.setFixedTime(issued + 86400_000);
  const graph = page.getByRole('region', { name: 'Cadena de certificación' });

  async function inspect(pem, report) {
    await page.getByLabel('Entrada', { exact: true }).fill(pem);
    await run(report);
    await graph.waitFor();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
  }

  await inspect(chainLeaf + intermediate + rootA + chainLeaf, /Duplicados: 1/);
  assert.equal(await graph.locator('.chain-node').count(), 3);
  assert.deepEqual(await graph.locator('.chain-summary dd').allTextContents(), ['4', '3', '0', '0']);
  assert.deepEqual(await graph.locator('.chain-node strong').allTextContents(), ['Autoridad A', 'Autoridad intermedia', 'lab.example.test']);
  assert.equal(await graph.locator('.chain-connection').filter({ hasText: 'Firma verificada' }).count(), 2);
  assert.match(await graph.innerText(), /Raíz autofirmada/);
  assert.match(await graph.innerText(), /Confianza de la cadena: sin evaluar. Revocación: no consultada./);
  assert.equal(await page.locator('.chain-text').getAttribute('open'), null);
  await page.getByText('Ver informe en texto').click();
  assert.equal(await page.getByLabel('Resultado', { exact: true }).isVisible(), true);
  await page.getByText('Ver informe en texto').click();
  await graph.getByRole('button', { name: /lab.example.test/ }).focus();
  await page.keyboard.press('Enter');
  const technical = graph.locator('.chain-technical');
  assert.equal(await technical.getAttribute('open'), null);
  await technical.getByText('Detalles técnicos').click();
  await technical.getByText('Número de serie', { exact: true }).waitFor();

  await inspect(chainLeaf, /Emisor faltante/);
  assert.match(await graph.innerText(), /Emisor faltante/);
  await page.clock.setFixedTime(issued - 86400_000);
  await inspect(chainLeaf, /Aún no vigente/);
  assert.deepEqual(await graph.locator('.chain-summary dd').allTextContents(), ['1', '0', '0', '1']);
  await page.clock.setFixedTime(new X509Certificate(chainLeaf).validToDate.getTime() + 1000);
  await inspect(chainLeaf, /Vencido/);
  assert.deepEqual(await graph.locator('.chain-summary dd').allTextContents(), ['1', '0', '1', '0']);

  await inspect(chainLeaf + intermediate + rootA + rootB + crossA, /certificación cruzada/);
  await graph.getByText('2 emisores candidatos', { exact: true }).waitFor();
  assert.equal(await graph.locator('.chain-node').count(), 5);
  assert.equal(await graph.locator('.chain-relations').filter({ hasText: 'Firma verificada' }).count() >= 1, true);

  await inspect(crossA + crossB, /Posible ciclo/);
  assert.equal(await graph.locator('.chain-node').count(), 2);
  assert.equal(await graph.locator('.chain-connection').count(), 0);
  await graph.getByText('Posible ciclo', { exact: true }).first().waitFor();

  const damaged = Buffer.from(chainLeaf.replace(/-----[^-]+-----|\s/g, ''), 'base64');
  damaged[damaged.length - 1] ^= 1;
  const invalid = '-----BEGIN CERTIFICATE-----\n' + damaged.toString('base64') + '\n-----END CERTIFICATE-----\n';
  await inspect(invalid + intermediate, /Firma inválida/);
  await graph.locator('.chain-connection').getByText('Firma inválida', { exact: true }).waitFor();
  await page.clock.setFixedTime(Date.now());

  await open('x509');
  await run(/labs\.example\.test/, 'Cargar ejemplo');
  await page.getByRole('button', { name: 'Limpiar' }).click();
  await page.getByLabel('Archivo local').setInputFiles({
    name: 'certificado.der', mimeType: 'application/octet-stream',
    buffer: Buffer.from(certificate.replace(/-----[^-]+-----|\s/g, ''), 'base64'),
  });
  await run(/Versión: 3/);
  await page.getByRole('button', { name: 'Limpiar' }).click();
  await page.getByLabel('Entrada', { exact: true }).fill('-----BEGIN PRIVATE KEY-----\nAAAA\n-----END PRIVATE KEY-----');
  await page.locator('[data-action=run]').click();
  await page.getByRole('alert').filter({ hasText: 'Solo se aceptan bloques PEM' }).waitFor();

  await open('markdown');
  await page.getByLabel('Entrada', { exact: true }).fill('![foto](https://example.test/photo) <script>alert(1)</script><iframe src="https://example.test/"></iframe>');
  await page.waitForFunction(() => document.querySelector('#lab-status').textContent === 'Resultado listo.');
  assert.equal(await page.locator('#lab-preview img, #lab-preview script, #lab-preview iframe').count(), 0);
  await open('regex');
  await page.getByLabel('Patrón JavaScript').fill('(a+)+$');
  await page.getByLabel('Entrada', { exact: true }).fill('a'.repeat(30) + '!');
  await page.locator('[data-action=run]').click();
  await page.getByRole('alert').filter({ hasText: 'tiempo límite' }).waitFor();

  await open('base64');
  await page.getByLabel('Entrada', { exact: true }).fill('hola');
  await run(/^aG9sYQ==$/);
  await page.getByLabel('Operación').selectOption('Decodificar');
  assert.equal(await page.locator('[data-action=run]').textContent(), 'Decodificar Base64');
  await page.getByLabel('Entrada', { exact: true }).fill('aG9sYQ==');
  await run(/^hola$/);
  await page.getByLabel('Entrada', { exact: true }).fill('aG9sYQ=');
  await page.locator('[data-action=run]').click();
  await page.getByRole('alert').filter({ hasText: 'Base64 inválido' }).waitFor();

  await open('subnet');
  await page.getByLabel('Entrada', { exact: true }).fill('192.0.2.0/24');
  await run(/Hosts utilizables: 254/);

  await open('colores');
  await page.getByLabel('HEX, RGB o HSL').fill('#000000');
  await page.getByLabel('Color de contraste').fill('#ffffff');
  await run(/21\.00:1/);

  await open('x509');
  await run(/labs\.example\.test/, 'Cargar ejemplo');
  const reference = new X509Certificate(certificate);
  const report = await page.getByLabel('Resultado').inputValue();
  assert.ok(report.includes(reference.subject));
  assert.ok(report.includes(reference.issuer));
  assert.ok(report.includes(`Serial number: ${reference.serialNumber.toLowerCase()}`));
  assert.ok(report.includes(reference.validFromDate.toISOString()));
  assert.ok(report.includes(reference.validToDate.toISOString()));
  assert.ok(report.includes(reference.fingerprint256.replaceAll(':', '').toLowerCase()));

  let ipRequests = 0;
  await page.route('**/cdn-cgi/trace', async (route) => {
    ipRequests++;
    await route.fulfill({ status: 200, contentType: 'text/plain', body: 'h=umasapa.pe\nip=2001:db8::42\n' });
  });
  await page.goto(origin + labs + 'mi-ip/');
  const consult = page.getByRole('button', { name: 'Consultar mi IP' });
  await consult.waitFor();
  assert.equal(ipRequests, 0);
  await consult.click();
  await page.getByText('Resultado listo.').waitFor();
  assert.equal(await page.getByLabel('Resultado').inputValue(), '2001:db8::42');
  assert.equal(ipRequests, 1);
  await page.unroute('**/cdn-cgi/trace');

  await open('json');
  await page.getByLabel('Archivo local').setInputFiles({
    name: 'grande.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ text: 'x'.repeat(900_000) })),
  });
  await run(/"text"/);
  await page.getByRole('button', { name: 'Cargar ejemplo' }).click();
  await page.locator('.lab-highlight .hljs-attr').first().waitFor();
  assert.equal(await page.locator('.lab-line-numbers').first().textContent(), '1\n');
  await page.getByLabel('Entrada', { exact: true }).fill('{\n  "a": 1\n}');
  await page.locator('.lab-highlight .hljs-number').first().waitFor();
  assert.equal(await page.locator('.lab-line-numbers').first().textContent(), '1\n2\n3\n');
  requests.length = 0;
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Limpiar' }).click();
  await page.getByLabel('Entrada', { exact: true }).fill('{"k":1,"k":2}');
  await page.locator('[data-action=run]').focus();
  await page.keyboard.press('Enter');
  await page.getByText(/Claves duplicadas conservadas/).waitFor();
  assert.deepEqual(requests, []);
  assert.equal(await page.evaluate(() => localStorage.length), 1);
  assert.equal(await page.evaluate(() => sessionStorage.length), 0);
  assert.deepEqual(await context.cookies(), []);
  assert.deepEqual(unexpected, []);
  assert.deepEqual(errors, []);
  console.log('22 herramientas verificadas en Docker. También pasaron el filtro, móvil, tema claro, teclado, modo sin conexión y privacidad.');
} finally {
  await browser.close();
}
