import { cell } from './check/colony-plot.ts';
import { isId } from './check/types.ts';

export const surveyBytes = 1024 * 1024;
type Source = 'scatter' | 'understory' | 'colony';
type Plant = { id: string; source: Source; x: number; z: number; sapling: boolean };
const coordinate = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n);

// Keep integer millimetres. Understory roots can belong to a tree across the cell boundary.
export function readSurvey(text: string) {
  if (text.length > surveyBytes) throw Error('size');
  const data = JSON.parse(text);
  if (!data || typeof data.seed !== 'string' || !/^\d{1,20}$/.test(data.seed) ||
      BigInt(data.seed) > 0xffffffffffffffffn || ![data.cx, data.cz].every(n => coordinate(n) && n >= -250 && n < 250) ||
      !Array.isArray(data.plants) || data.plants.length > 4096) throw Error('survey');
  const plants: Plant[] = [];
  for (const p of data.plants) {
    if (!p || !isId(p.id) || !coordinate(p.x_mm) || !coordinate(p.z_mm) ||
        !['scatter', 'understory', 'colony'].includes(p.source) || p.colony !== (p.source === 'colony') ||
        typeof p.sapling !== 'boolean' || (p.sapling && p.source !== 'understory')) throw Error('plant');
    const x = p.x_mm - data.cx * cell, z = p.z_mm - data.cz * cell;
    if ([x, z].some(n => n < -cell || n > 2 * cell)) throw Error('position');
    plants.push({ id: p.id, source: p.source, x, z, sapling: p.sapling });
  }
  return { seed: String(data.seed), cx: Number(data.cx), cz: Number(data.cz), plants };
}

export function compareSurveys(inputs: string[]) {
  if (!inputs.length || inputs.length > 2) throw Error('count');
  const plots = inputs.map(readSurvey);
  const first = plots[0]!;
  if (plots.some(p => p.seed !== first.seed || p.cx !== first.cx || p.cz !== first.cz)) throw Error('location');
  const species = new Set<string>();
  let margin = 500;
  for (const { plants } of plots) for (const { id, x, z } of plants) {
    species.add(id);
    margin = Math.max(margin, 500 - x, 500 - z, x - cell + 500, z - cell + 500);
  }
  return { plots, species: [...species].sort(), margin };
}
