import QRCode from 'qrcode';
import type { Processor } from '../types';

export const process: Processor = async ({ text, fields }) => {
  const size = Number(fields.size);
  if (!text.trim()) throw new Error('Introduce un texto o una URL.');
  if (!Number.isInteger(size) || size < 128 || size > 2048) throw new Error('El tamaño permitido va de 128 a 2048 píxeles.');
  if (fields.dark === fields.light) throw new Error('Los colores deben ser distintos.');
  if (new TextEncoder().encode(text).length > 7089) throw new Error('La entrada supera la capacidad máxima de un QR.');
  const options = {
    width: size, margin: 4, errorCorrectionLevel: fields.level as QRCode.QRCodeErrorCorrectionLevel,
    color: { dark: fields.dark, light: fields.light },
  };
  let svg: string;
  try {
    const symbol = QRCode.create(text, options);
    if (symbol.modules.size + 8 > size) throw new Error();
    svg = await QRCode.toString(text, { ...options, type: 'svg' });
  } catch {
    throw new Error('El contenido supera la capacidad del QR para esta corrección de errores o tamaño.');
  }
  const canvas = await QRCode.toCanvas(text, options);
  const png = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('No se pudo crear el PNG.')), 'image/png');
  });
  const preview = document.createElement('img');
  preview.alt = 'Vista previa del código QR';
  preview.src = canvas.toDataURL();
  preview.width = Math.min(size, 400);
  preview.height = preview.width;
  return { text: '', preview, downloads: [
    { name: 'qr.png', type: 'image/png', data: png },
    { name: 'qr.svg', type: 'image/svg+xml', data: svg },
  ] };
};
