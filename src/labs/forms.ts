import type { ToolId } from './catalog';
import type { Field } from './types';

interface Form {
  fields?: Field[];
  example?: string;
  exampleSecond?: string;
  second?: string;
  input?: false;
  file?: string;
  note?: string;
  live?: boolean;
  action?: string;
  privacy?: string;
}

const select = (name: string, label: string, ...options: string[]): Field => ({ name, label, options });
const field = (name: string, label: string, value = '', type: Field['type'] = 'text'): Field => ({ name, label, value, type });
const zone = field('zone', 'Zona horaria IANA', 'America/Lima');
const indent = select('indent', 'Indentación', '2', '4', '8');
const sha = select('algorithm', 'Algoritmo', 'SHA-256', 'SHA-384', 'SHA-512');
const publicCert = '.pem,.crt,.cer,.der,.txt';
const csr = '.pem,.csr,.req,.der,.txt';
const publicInput = { file: publicCert + ',.csr,.req', note: 'Usa certificados públicos o solicitudes CSR. Tamaño máximo de archivo: 1 MiB.' };

export const forms: Record<ToolId, Form> = {
  json: { example: '{"sitio":"Umasapa","identificador":9007199254740993,"temas":["Astro","TypeScript"]}', file: '.json,application/json', fields: [select('mode', 'Operación', 'Formatear', 'Validar', 'Minificar'), indent] },
  timestamp: { example: '1767225600', fields: [select('mode', 'Operación', 'Timestamp a fecha', 'Fecha a timestamp', 'Timestamp actual'), select('unit', 'Unidad', 'Segundos', 'Milisegundos'), zone], note: 'Introduce una fecha ISO con Z o un desplazamiento explícito (por ejemplo, 2026-01-01T09:00:00-05:00). La zona seleccionada se usa para mostrar el resultado.' },
  base64: { example: '¡Hola, Perú! 🌎', fields: [select('mode', 'Operación', 'Codificar', 'Decodificar'), select('variant', 'Formato', 'Base64', 'Base64URL')], note: 'Base64 es codificación, no cifrado.' },
  hash: { example: 'abc', file: '*', fields: [sha, field('compare', 'Hash hexadecimal para comparar')], note: 'Un hash no es cifrado reversible. SHA por sí solo no es adecuado para almacenar contraseñas.' },
  uuid: { input: false, fields: [field('count', 'Cantidad (1–500)', '1', 'number'), select('format', 'Formato', 'Minúsculas', 'Mayúsculas')] },
  qr: { example: 'https://umasapa.pe/', fields: [field('size', 'Tamaño en píxeles (128–2048)', '400', 'number'), field('dark', 'Color de los módulos', '#10131e', 'color'), field('light', 'Color de fondo', '#ffffff', 'color'), select('level', 'Corrección de errores', 'M', 'L', 'Q', 'H')] },
  jwt: { example: 'eyJhbGciOiJub25lIn0.eyJzdWIiOiJlamVtcGxvIiwiZXhwIjoxODkzNDU2MDAwfQ.', note: 'Decodificar un JWT no verifica su firma. Introduce únicamente tokens que tengas autorización para inspeccionar.' },
  cron: { input: false, fields: [field('minute', 'Minuto', '0'), field('hour', 'Hora', '9'), field('day', 'Día del mes', '*'), field('month', 'Mes', '*'), field('weekday', 'Día de la semana', '1-5'), zone], note: 'Usa * para cualquier valor, listas con comas, rangos con guion y pasos con /. El día 0 o 7 es domingo.' },
  regex: { example: 'Perú 2026\nLima 2027', fields: [field('pattern', 'Patrón JavaScript', '(\\p{L}+) (\\d+)'), field('flags', 'Flags', 'gu')], note: 'Sin g se muestra la primera coincidencia. El procesamiento se interrumpe si supera un segundo. El resumen muestra hasta 500 coincidencias y 32 capturas por coincidencia.' },
  diff: { example: 'Primera línea\nEn revisión\nPublicado', second: 'Texto revisado', exampleSecond: 'Primera línea\nRevisado\nPublicado\nNueva línea' },
  'json-yaml': { example: '{"sitio":"Umasapa","publicado":true}', fields: [select('mode', 'Operación', 'JSON a YAML', 'YAML a JSON'), indent], note: 'Las conversiones pueden perder comentarios, estilos y alias. Se rechazan claves duplicadas y enteros fuera del rango seguro.' },
  'csv-json': { example: 'nombre,ciudad\nAna,Lima\nLuis,Cusco', fields: [select('mode', 'Operación', 'CSV a JSON', 'JSON a CSV'), select('delimiter', 'Delimitador', 'Coma', 'Punto y coma', 'Tabulador'), select('headers', 'Encabezados', 'Sí', 'No'), select('spreadsheet', 'Proteger fórmulas al exportar', 'Sí', 'No')] },
  markdown: { example: '# Hola, Labs\n\n| Ciudad | País |\n| --- | --- |\n| Lima | Perú |\n\n```js\nconst local = true;\n```', live: true, note: 'La vista previa admite tablas y código. Los recursos externos y el HTML ejecutable quedan deshabilitados.' },
  colores: { input: false, fields: [field('color', 'HEX, RGB o HSL', '#29b6e8'), field('picker', 'Selector visual', '#29b6e8', 'color'), field('against', 'Color de contraste', '#10131e')] },
  'mi-ip': {
    input: false,
    action: 'Consultar mi IP',
    note: 'Muestra la dirección pública que ve Umasapa. Si usas una VPN o un proxy, verás la IP de esa conexión.',
    privacy: 'La consulta se hace a Umasapa al pulsar el botón. La herramienta no guarda el resultado.',
  },
  subnet: { example: '192.0.2.25/27', note: 'Usa una dirección IPv4 y un prefijo entre /0 y /32.' },
  x509: { ...publicInput, file: publicCert },
  csr: { ...publicInput, file: csr },
  asn1: { ...publicInput, note: 'Admite ASN.1 DER y BER en archivo binario o PEM de certificado o CSR. El árbol se limita a 32 niveles y 5000 elementos.' },
  'pem-der': publicInput,
  fingerprint: { ...publicInput, file: publicCert, fields: [select('algorithm', 'Algoritmo', 'SHA-256', 'SHA-512'), field('compare', 'Huella para comparar')] },
  'certificate-chain': { ...publicInput, file: publicCert, note: 'Pega un bloque PEM con varios certificados o cárgalos desde archivos públicos. Las relaciones y firmas muestran la estructura de la cadena, cuya confianza requiere anclas de confianza.' },
};
