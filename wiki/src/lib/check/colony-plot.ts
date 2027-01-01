// An illustration of the documented colony rules on suitable ground.
// The rolls belong to the diagram. They have no relation to a world seed.
import { colonyRate, colonySlots, floraNumbers } from './flora.ts';
import { type Fields, type KindRule, isTable } from './types.ts';

export const side = 4;
export const cell = 16000; // millimetres
type Point = { x: number; z: number };
export const cellIndex = (p: Point) => Math.floor(p.z / cell) * side + Math.floor(p.x / cell);
type Valley = { drainage: number; moisture: number };
export type PlotSettings = { cover: number; dense: boolean; hosts: boolean; valley?: Valley };

// A uniform, exposed wetland_valley cell. The diagram assumes no competitors,
// full altitude and slope fitness and a neutral biome unless the pack specifies one.
function valleyFit(rec: Fields, n: (key: string) => number, site: Valley) {
  const ordinary = site.drainage >= n('moisture_min_milli');
  if (site.drainage > n('moisture_max_milli')) return 0;
  if (!ordinary && !(site.moisture >= n('colony_marsh_damp_milli'))) return 0;
  const weight = isTable(rec.biomes) ? Number(rec.biomes.wetland_valley ?? 1000) : 1000;
  const low = n('damp_min_milli'), high = n('damp_max_milli');
  // Climate fitness fades across the first and last 100 permille of a restricted band.
  const up = low > 0 ? (site.moisture - low) * 10 : 1000;
  const down = high < 1000 ? (high - site.moisture) * 10 : 1000;
  return Math.floor(Math.min(1000, weight) * Math.max(0, Math.min(1000, up, down)) / 1000);
}

export function canopyFit(low: number, high: number, cover: number): number {
  const outside = Math.max(0, low - cover, cover - high);
  return Math.max(0, Math.floor((150 - outside) * 1000 / 150));
}

// Keep individual samples stable when size, spread or tree cover changes.
function rolls(key: number) {
  let state = Math.imul(key + 1, 0x9e3779b1);
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

function radial(origin: Point, angle: number, radius: number): Point {
  return { x: origin.x + radius * Math.cos(angle), z: origin.z + radius * Math.sin(angle) };
}

export function colonyPlot(kind: KindRule, rec: Fields, settings: PlotSettings) {
  const n = floraNumbers(kind, rec);
  const rate = colonyRate(n('colony_per_cell_milli'), settings.dense);
  const cover = canopyFit(n('canopy_min_milli'), n('canopy_max_milli'), settings.cover);
  const ground = settings.valley ? valleyFit(rec, n, settings.valley) : 1000;
  const fit = Math.floor(ground * cover / 1000);
  const low = n('colony_size_min'), sizes = n('colony_size_max') - low + 1;
  const near = n('colony_near_mm'), spread = n('colony_spread_mm');
  const hosted = Array.isArray(rec.colony_near) && rec.colony_near.length > 0;
  const plants: Point[] = [], hosts: Point[] = [];
  let groups = 0;
  for (let i = 0; i < side * side; ++i) {
    if (hosted && !settings.hosts) break;
    const x = i % side * cell, z = Math.floor(i / side) * cell;
    const inside = (p: Point) => p.x >= x && p.x < x + cell && p.z >= z && p.z < z + cell;
    const draw = rolls(i);
    const host = { x: x + cell * (0.25 + draw() / 2), z: z + cell * (0.25 + draw() / 2) };
    if (hosted) hosts.push(host);
    const attempts = Math.floor(rate / 1000) + Number(draw() * 1000 < rate % 1000);
    const start = plants.length;
    for (let j = 0; j < attempts && plants.length - start < colonySlots; ++j) {
      const roll = rolls(100 + i * 16 + j);
      if (roll() * 1000 >= fit) continue;
      const centre = !hosted ? { x: x + roll() * cell, z: z + roll() * cell }
        : rec.colony_on_host ? host : radial(host, roll() * Math.PI * 2, near * Math.sqrt(roll()));
      if (!inside(centre)) continue;
      ++groups;
      const count = low + Math.floor(roll() * sizes);
      for (let k = 0; k < count && plants.length - start < colonySlots; ++k) {
        // A schematic host rim instead of any particular trunk, log or rock.
        const p = rec.colony_on_host ? radial(host, roll() * Math.PI * 2, 400)
          : !k ? centre : radial(centre, roll() * Math.PI * 2, spread * (0.15 + 0.85 * roll() * Math.sqrt(roll())));
        if (inside(p)) plants.push(p);
      }
    }
  }
  return { plants, hosts, groups, fit, ground };
}
