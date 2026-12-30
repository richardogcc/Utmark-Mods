// What the playground repeats of the game so that its drawings behave as the game's: the values a theme starts from
// and how far each number goes. They are the same figures the reference pages give; the game is the one that judges.
export type Span = [min: number, max: number];

/** The value of each token when no theme names it. The ground of cards has none: the game paints charcoal there. */
export const TOKENS: Record<string, string | number> = {
  'color.text': '#e8dcc2',
  'color.text.dim': '#c9bc9f',
  'color.accent': '#b6945c',
  'color.highlight': '#c2923e',
  'color.good': '#a4bd87',
  'color.warning': '#e0af69',
  'color.danger': '#e08262',
  'color.panel': '',
  'color.health': '#ab453c',
  'color.stamina': '#c9a23e',
  'color.hunger': '#b9773a',
  'color.temperature': '#d06a3a',
  'color.thirst': '#5f8fa8',
  'color.gauge.track': '#231d19c8',
  'color.gauge.warning': '#e0af69',
  'color.gauge.critical': '#e8704f',
  'hud.scale': 1,
  'hud.opacity': 1,
  'font.text': 'sans',
  'font.title': 'small_caps',
};
export const FONTS = ['sans', 'small_caps', 'uncial'];
export const MATERIALS = ['none', 'colour', 'charcoal', 'slate', 'wood', 'stone', 'iron', 'brass'];
export const SHOW_WHEN = ['low', 'changed', 'combat', 'building'];

/** How far a number goes, by its place in the file; `[]` stands for any place of a list. */
export const SPANS: Record<'theme' | 'wheels', Record<string, Span>> = {
  theme: {
    'tokens.hud.scale': [0.5, 2],
    'tokens.hud.opacity': [0.2, 1],
    'components[].scale': [0.5, 3],
    'components[].opacity': [0.1, 1],
    'components[].layer': [-10, 10],
    'components[].offset[]': [-4000, 4000],
    'components[].size[]': [3, 1024],
    'components[].style.thickness': [1, 64],
    'components[].style.segments': [2, 40],
    'components[].style.start': [-360, 360],
    'components[].style.sweep': [10, 360],
    'components[].style.label_size': [8, 48],
    'components[].transition.duration': [0, 2],
    'components[].show.below': [0, 1],
    'components[].show.for': [0, 60],
    'components[].show.fade': [0, 3],
    'components[].panel.padding': [0, 64],
    'screens[].scale': [0.6, 1.4],
  },
  wheels: {
    'wheels[].style.inner': [48, 160],
    'wheels[].style.outer': [140, 320],
    'wheels[].style.gap': [0, 12],
    'wheels[].style.turn': [-180, 180],
    'wheels[].style.dead': [0.1, 0.9],
    'wheels[].style.per_ring': [3, 12],
    'wheels[].style.rings': [1, 2],
  },
};
/** The longest lists a file may have. */
export const MOST: Record<'theme' | 'wheels', Record<string, number>> = {
  theme: { components: 128 },
  wheels: { wheels: 32, 'wheels[].pages': 12, 'wheels[].pages[].sectors': 48, 'wheels[].add[].sectors': 48 },
};
/** Where a colour goes. */
export const COLOURS = /^(tokens\.color\.[\w.]+|components\[\]\.(style\.(foreground|background|warning|critical)|panel\.colour))$/;
export const isColour = (v: unknown): v is string => typeof v === 'string' && /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(v);

/** A wheel as the game makes it when a file says nothing else. The ring of a wheel is at least 60 dp wide. */
export const WHEEL = { inner: 80, outer: 230, gap: 1.5, turn: 0, dead: 0.35, per_ring: 9, rings: 1, labels: true, numbers: true };
export const BAND = 60;

/** Under which part of the whole a gauge of the body warns, and under which it is critical. */
export const WARNS = 0.25;
export const CRITICAL = 0.1;
/** The token a gauge takes its colour from, by what it shows. */
export function fillToken(binding: string): string {
  for (const body of ['health', 'stamina', 'hunger', 'thirst', 'temperature']) if (binding.startsWith(`player.${body}.`)) return `color.${body}`;
  return 'color.highlight';
}

/** What a sector can call, as the tutorial of the wheels lists it: each kind for `from` with the actions it brings. */
export const CALLS: Record<string, string[]> = {
  'core:gestures': ['sit', 'wave', 'point', 'nod', 'shake', 'stretch', 'dance', 'lyre'].map((x) => `core:gesture.${x}`),
  'core:orders': ['fish_count', 'fish_time', 'gather_kind', 'gather_all', 'cook_all', 'fell_one', 'fell_here', 'mine_here', 'tend_take', 'tend_refill', 'follow', 'pause', 'cancel'].map((x) => `core:order.${x}`),
  'core:keys': ['interact', 'quick_eat', 'weapon_cycle', 'tool_cycle', 'crouch', 'walk_toggle', 'sit', 'auto_forward', 'camera_view', 'build_mode', 'rotate', 'take_down', 'inventory', 'map', 'year', 'journal', 'quests', 'history', 'progression', 'chat'].map((x) => `core:key.${x}`),
  'core:tools': [],
  'core:food': [],
  'core:clothes': [],
  'core:items': [],
  'core:hand': [],
  'core:favourites': [],
};
