// Broad names for a flower, fruit, seed head or mushroom cap in its authored palette.
// The field guide describes the main colour before weather, lighting and individual variation.
export const colours = {
  pale: { en: 'White or cream', es: 'Blanco o crema' },
  yellow: { en: 'Yellow', es: 'Amarillo' },
  orange: { en: 'Orange', es: 'Naranja' },
  red: { en: 'Red', es: 'Rojo' },
  pink: { en: 'Pink', es: 'Rosa' },
  violet: { en: 'Violet', es: 'Violeta' },
  blue: { en: 'Blue', es: 'Azul' },
  green: { en: 'Green', es: 'Verde' },
  brown: { en: 'Brown', es: 'Marrón' },
  dark: { en: 'Almost black', es: 'Casi negro' },
} as const;

export function fieldColour(value: unknown): keyof typeof colours | undefined {
  if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) return;
  const channel = (i: number) => parseInt(value.slice(i, i + 2), 16);
  const r = channel(1), g = channel(3), b = channel(5);
  const top = Math.max(r, g, b), low = Math.min(r, g, b);
  const span = top - low;
  if (top < 55) return 'dark';
  if (span < 42 && low > 195) return 'pale';
  if (!span) return;
  const hue = 60 * ((top === r ? (g - b) / span + 6 : top === g ? (b - r) / span + 2 : (r - g) / span + 4) % 6);
  if (hue < 14 || hue >= 340) return low > 120 ? 'pink' : 'red';
  if (hue < 45) return top < 180 ? 'brown' : 'orange';
  if (hue < 57) return 'yellow';
  if (hue < 175) return 'green';
  if (hue < 248) return 'blue';
  return hue < 293 ? 'violet' : 'pink';
}
