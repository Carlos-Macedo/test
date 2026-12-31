import type { ToolId } from './catalog';

export const guides: Record<ToolId, [action: string, example: string]> = {
  json: ['Formatear JSON', 'Formatea una respuesta de API y comprueba que el identificador 9007199254740993 conserve todos sus dígitos.'],
  timestamp: ['Convertir timestamp', 'Convierte 1767225600 segundos. Verás el 1 de enero de 2026 a las 00:00 UTC y el 31 de diciembre a las 19:00 en Lima.'],
  base64: ['Codificar texto', 'Codifica hola y comprueba que obtienes aG9sYQ==.'],
  hash: ['Calcular hash', 'Calcula SHA-256 de abc. El resultado empieza con ba7816bf.'],
  uuid: ['Generar UUID', 'Indica 3 para preparar identificadores de prueba para tres registros.'],
  qr: ['Generar QR', 'Genera un QR para https://umasapa.pe/ y guárdalo en SVG para imprimirlo.'],
  jwt: ['Decodificar JWT', 'Carga el token ficticio y consulta qué fecha representa exp.'],
  cron: ['Calcular ejecuciones', 'Configura 0 9 * * 1-5 para listar las próximas ejecuciones a las 9:00 de lunes a viernes.'],
  regex: ['Buscar coincidencias', 'Carga el ejemplo para extraer el nombre y el año de dos líneas con texto Unicode.'],
  diff: ['Comparar textos', 'Carga dos versiones de una nota para identificar la línea revisada y la nueva.'],
  'json-yaml': ['Convertir a YAML', 'Convierte a YAML los campos sitio y publicado de un objeto JSON.'],
  'csv-json': ['Convertir a JSON', 'Convierte una tabla con nombres y ciudades en un arreglo de objetos.'],
  markdown: ['Actualizar vista previa', 'Carga el ejemplo para revisar una tabla y un bloque de código antes de descargar el HTML.'],
  colores: ['Calcular contraste', 'Compara #000000 con #ffffff para obtener una relación de contraste de 21:1.'],
  'mi-ip': ['Consultar mi IP', 'Consulta tu IP, activa tu VPN y vuelve a consultar para comparar ambas conexiones.'],
  subnet: ['Calcular subred', 'Introduce 192.0.2.0/24 para ver sus 254 hosts utilizables.'],
  x509: ['Inspeccionar certificado', 'Carga el certificado ficticio y ubica labs.example.test en Subject Alternative Name.'],
  csr: ['Inspeccionar CSR', 'Carga la solicitud ficticia para revisar su nombre de dominio y el resultado de la autofirma.'],
  asn1: ['Inspeccionar ASN.1', 'Carga el certificado ficticio y expande la secuencia principal para ver sus elementos.'],
  'pem-der': ['Convertir certificado o CSR', 'Carga el certificado PEM de ejemplo y descarga la versión DER para compararla con OpenSSL.'],
  fingerprint: ['Calcular huella', 'Carga el certificado de ejemplo y pega la huella hexadecimal en el campo de comparación.'],
  'certificate-chain': ['Analizar cadena', 'Carga el certificado final y la raíz ficticia para ver la relación de emisor y el resultado de la firma.'],
};

export const blogGuide = '/blog/como-probamos-umasapa-labs/';
