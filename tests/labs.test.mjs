import assert from 'node:assert/strict';
import test from 'node:test';
import { decodeBase64, decodeText, digest, encodeBase64, encodeText } from '../src/labs/encoding.ts';
import { formatJson } from '../src/labs/json.ts';
import { parseIso, zoneFormatter } from '../src/labs/time.ts';
import { subnet } from '../src/labs/tools/subnet.ts';
import { createUuids } from '../src/labs/tools/uuid.ts';

test('JSON conserva los números y reporta claves duplicadas equivalentes', () => {
  const input = '{"a":900719925474099312345,"\\u0061":1e-310,"s":"a b"}';
  const result = formatJson(input, 2);
  assert.match(result.result, /900719925474099312345/);
  assert.match(result.result, /1e-310/);
  assert.deepEqual(result.duplicates, ['a']);
  assert.equal(result.unsafeNumber, true);
  assert.equal(formatJson(result.result, 0).result, input);
  assert.throws(() => formatJson('', 2));
  assert.throws(() => formatJson('['.repeat(129) + ']'.repeat(129), 0));
});

test('Base64 y Base64URL conservan Unicode y validan el relleno', () => {
  for (const url of [false, true]) {
    for (const text of ['', '¡Hola Perú! 🦙', 'ñ'.repeat(400_000)]) {
      assert.equal(decodeText(decodeBase64(encodeBase64(encodeText(text), url), url)), text);
    }
  }
  assert.throws(() => decodeBase64('Zg='));
  assert.throws(() => decodeBase64('Zh=='));
  assert.throws(() => decodeBase64('abc$'));
});

test('SHA coincide con vectores conocidos', async () => {
  const input = encodeText('abc');
  assert.equal(await digest('SHA-256', input), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  assert.equal(await digest('SHA-384', input), 'cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed8086072ba1e7cc2358baeca134c825a7');
  assert.equal(await digest('SHA-512', input), 'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f');
});

test('Fechas ISO y zonas horarias', () => {
  assert.equal(parseIso('2024-02-29T19:00:00-05:00').toISOString(), '2024-03-01T00:00:00.000Z');
  assert.throws(() => parseIso('2025-02-29T00:00Z'));
  assert.throws(() => parseIso('2025-02-28T24:00Z'));
  assert.throws(() => parseIso('2025-02-28T12:00'));
  assert.match(zoneFormatter('America/Lima').format(new Date(0)), /GMT-5/);
  assert.throws(() => zoneFormatter('Peru/Lima'));
});

test('CIDR normal, /0, /31 y /32', () => {
  assert.deepEqual(subnet('192.0.2.25/27'), {
    network: '192.0.2.0', mask: '255.255.255.224', broadcast: '192.0.2.31',
    first: '192.0.2.1', last: '192.0.2.30', total: 32, hosts: 30,
  });
  assert.equal(subnet('1.2.3.4/0').total, 2 ** 32);
  assert.equal(subnet('192.0.2.3/31').hosts, 2);
  assert.equal(subnet('192.0.2.3/32').first, '192.0.2.3');
  assert.throws(() => subnet('256.0.0.1/32'));
  assert.throws(() => subnet('1.0.0.1/33'));
});

test('UUID v4, variantes, límites y mayúsculas', () => {
  const values = createUuids(500, true);
  assert.equal(new Set(values).size, 500);
  assert.ok(values.every((value) => /^[0-9A-F]{8}-[0-9A-F]{4}-4[0-9A-F]{3}-[89AB][0-9A-F]{3}-[0-9A-F]{12}$/.test(value)));
  assert.throws(() => createUuids(0, false));
  assert.throws(() => createUuids(501, false));
});

test('Mi IP solo acepta el campo ip con una IPv4 o IPv6 válida', async () => {
  const { readPublicIp } = await import('../src/labs/tools/mi-ip.ts');
  assert.equal(readPublicIp('h=umasapa.pe\nip=192.0.2.1\nts=1\n'), '192.0.2.1');
  assert.equal(readPublicIp('ip=2001:db8::42\r\n'), '2001:db8::42');
  assert.throws(() => readPublicIp('ip=256.0.0.1'));
  assert.throws(() => readPublicIp('ip=::::'));
  assert.throws(() => readPublicIp('<html>404</html>'));
});
