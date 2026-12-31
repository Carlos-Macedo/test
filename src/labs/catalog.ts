import { Braces, Clock, Binary, FingerprintPattern, KeyRound, QrCode, Shield, CalendarClock, Regex, Diff, FileBraces, Table, FileText, Palette, Network, BadgeCheck, FileKey, ListTree, Repeat, GitFork } from '@lucide/astro';

export const categories = ['Desarrollo', 'Codificación y conversión', 'Criptografía', 'Infraestructura', 'Certificados digitales'] as const;
const [dev, convert, crypto, infra, cert] = categories;

const catalog = [
  { id: 'json', title: 'JSON Formatter', description: 'Formatea, valida y minifica JSON.', category: dev, icon: Braces },
  { id: 'hash', title: 'Hash Generator', description: 'Calcula y compara hashes SHA-256, SHA-384 y SHA-512.', category: crypto, icon: FingerprintPattern },
  { id: 'timestamp', title: 'Unix Timestamp', description: 'Convierte fechas y timestamps entre zonas horarias.', category: infra, icon: Clock },
  { id: 'base64', title: 'Base64', description: 'Codifica y decodifica texto UTF-8 y Base64URL.', category: convert, icon: Binary },
  { id: 'qr', title: 'QR Generator', description: 'Genera códigos QR y descárgalos como PNG o SVG.', category: convert, icon: QrCode },
  { id: 'uuid', title: 'UUID Generator', description: 'Genera uno o varios identificadores UUID v4.', category: dev, icon: KeyRound },
  { id: 'jwt', title: 'JWT Decoder', description: 'Inspecciona las partes y fechas de un token JWT.', category: crypto, icon: Shield },
  { id: 'cron', title: 'Cron Expression Builder', description: 'Construye expresiones y consulta próximas ejecuciones.', category: infra, icon: CalendarClock },
  { id: 'regex', title: 'Regex Tester', description: 'Prueba expresiones regulares y grupos de captura.', category: dev, icon: Regex },
  { id: 'diff', title: 'Comparador de textos', description: 'Compara dos textos línea por línea.', category: dev, icon: Diff },
  { id: 'json-yaml', title: 'JSON / YAML', description: 'Convierte entre JSON y YAML.', category: convert, icon: FileBraces },
  { id: 'csv-json', title: 'CSV / JSON', description: 'Convierte datos tabulares y previsualiza sus filas.', category: convert, icon: Table },
  { id: 'markdown', title: 'Markdown Editor', description: 'Edita Markdown con vista previa y exportación HTML.', category: dev, icon: FileText },
  { id: 'colores', title: 'Conversor de colores', description: 'Convierte HEX, RGB y HSL y calcula el contraste.', category: dev, icon: Palette },
  { id: 'mi-ip', title: 'Mi IP', description: 'Consulta y copia tu dirección IP pública.', category: infra, icon: Network },
  { id: 'subnet', title: 'Subredes IPv4', description: 'Calcula rangos de red y hosts a partir de un CIDR.', category: infra, icon: Network },
  { id: 'x509', title: 'Visor X.509', description: 'Inspecciona certificados públicos y su vigencia.', category: cert, icon: BadgeCheck },
  { id: 'csr', title: 'CSR Decoder', description: 'Inspecciona solicitudes PKCS #10 y su autofirma.', category: cert, icon: FileKey },
  { id: 'asn1', title: 'ASN.1 Viewer', description: 'Explora estructuras DER y BER en un árbol.', category: cert, icon: ListTree },
  { id: 'pem-der', title: 'PEM / DER', description: 'Convierte certificados públicos y solicitudes CSR.', category: cert, icon: Repeat },
  { id: 'fingerprint', title: 'Huella de certificado', description: 'Calcula y compara huellas SHA-256 y SHA-512.', category: cert, icon: FingerprintPattern },
  { id: 'certificate-chain', title: 'Visor de cadena', description: 'Relaciona certificados y comprueba sus firmas.', category: cert, icon: GitFork },
] as const;

export type ToolId = typeof catalog[number]['id'];
const processors = import.meta.glob('./tools/*.ts');
export const tools = catalog.filter(({ id }) => Object.hasOwn(processors, `./tools/${id}.ts`));
export const labsPath = '/tecnologia/labs/';
