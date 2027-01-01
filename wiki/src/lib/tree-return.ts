// Earliest stages for the two possible site clocks in ADR 0231. A web preview has
// neither the saved slot nor the site's ground, buildings, water and observers.
import type { Fields } from './check/types.ts';

export function treeStage(tree: Fields, years: number, maturity: 4 | 5) {
  const mode = tree.tree_regrowth ?? (tree.id === 'core:birch' ? 'coppice'
    : tree.id === 'core:pine' || tree.id === 'core:spruce' ? 'seedling' : 'mature');
  if (mode === 'none') return 'stump';
  if (years >= maturity) return 'canopy';
  const seed = mode === 'seedling';
  if (mode === 'mature' || years < (seed ? 2 : 1)) return 'stump';
  const left = maturity - years;
  if (left <= (seed ? 0.5 : 1)) return 'established';
  if (left <= (seed ? 1 : 2)) return 'sapling';
  return seed ? 'seedling' : 'shoot';
}
