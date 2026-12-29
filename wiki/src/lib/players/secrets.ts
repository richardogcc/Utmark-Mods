// What the guide keeps to itself until the reader wants to know. Three wishes: nothing, a hint, everything.
// Without scripts, and before anybody chooses, nothing is told.
import { type Both, type Entry, type Fields, type Lang, read, spoiler } from '../data.ts';
import { pick } from '../ui.ts';

const list = read<Record<string, Both>>('editorial/spoilers.json');
const heads = Object.keys(list).filter((k) => k.endsWith('*'));
const at = (id: unknown): Both | undefined => {
  if (typeof id !== 'string') return undefined;
  const own = list[id];
  const head = own ? undefined : heads.find((h) => id.startsWith(h.slice(0, -1)));
  return own ?? (head ? list[head] : undefined);
};
/** The hint that stands for a record that is a secret, or nothing when it is not. What makes or asks for a secret thing is as secret as it. */
export function secret(e: Entry): Both | undefined {
  const goods = [e.rec.outputs, e.rec.inputs].flatMap((x) => (Array.isArray(x) ? (x as Fields[]) : [])).map((x) => at(x?.item)).find(Boolean);
  return at(e.rec.id) ?? at(e.rec.item) ?? goods ?? (spoiler(e) ? { en: 'A discovery that the journal does not announce', es: 'Un descubrimiento que el diario no anuncia' } : undefined);
}
export const unsaid = (l: Lang): string => pick(l, 'Something to discover', 'Algo por descubrir');
/** Every key of the list names something of the game: the tests ask for it. */
export const secretIds = Object.keys(list);
