import type { Processor } from '../types';

function parse(source: string): number[] {
  const text = source.trim().toLowerCase();
  const hex = text.match(/^#?([a-f0-9]{3}|[a-f0-9]{6})$/);
  if (hex) return [...hex[1].matchAll(hex[1].length === 3 ? /./g : /../g)].map(([part]) =>
    parseInt(part.length === 1 ? part.repeat(2) : part, 16));
  const rgb = text.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/);
  if (rgb && rgb.slice(1).every((value) => Number(value) <= 255)) return rgb.slice(1).map(Number);
  const hsl = text.match(/^hsl\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)%\s*,\s*(\d+(?:\.\d+)?)%\s*\)$/);
  if (hsl && Number(hsl[2]) <= 100 && Number(hsl[3]) <= 100) {
    const hue = ((Number(hsl[1]) % 360) + 360) % 360;
    const saturation = Number(hsl[2]) / 100;
    const lightness = Number(hsl[3]) / 100;
    const amplitude = saturation * Math.min(lightness, 1 - lightness);
    return [0, 8, 4].map((offset) => {
      const k = (offset + hue / 30) % 12;
      return Math.round(255 * (lightness - amplitude * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
    });
  }
  throw new Error('Usa #29b6e8, rgb(41, 182, 232) o hsl(196, 81%, 54%).');
}

const toHex = (rgb: number[]) => '#' + rgb.map((value) => value.toString(16).padStart(2, '0')).join('');
function luminance(rgb: number[]) {
  return rgb.map((value) => value / 255)
    .map((value) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
    .reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
}

export const process: Processor = ({ fields }) => {
  const rgb = parse(fields.color);
  const other = parse(fields.against);
  const [r, g, b] = rgb.map((value) => value / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const lightness = (max + min) / 2;
  const saturation = delta ? delta / (1 - Math.abs(2 * lightness - 1)) : 0;
  const angle = max === r ? (g - b) / delta : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  const hue = delta ? (angle * 60 + 360) % 360 : 0;
  const [lower, higher] = [luminance(rgb), luminance(other)].sort((a, b) => a - b);
  const ratio = (higher + .05) / (lower + .05);
  const sample = document.createElement('p');
  sample.style.cssText = `padding:1rem;background:${toHex(other)};color:${toHex(rgb)}`;
  sample.textContent = 'Vista previa del contraste';
  return { text: `${toHex(rgb)}\nrgb(${rgb.join(', ')})\nhsl(${hue.toFixed(1)}, ${(saturation * 100).toFixed(1)}%, ${(lightness * 100).toFixed(1)}%)\nContraste: ${ratio.toFixed(2)}:1`, preview: sample };
};
