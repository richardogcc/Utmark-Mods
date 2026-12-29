import type { Lang } from '../../lib/data.ts';
/** The pieces used inside a text know its language by the address of the page. */
export const langOf = (url: URL): Lang => (url.pathname.startsWith('/es/') ? 'es' : 'en');
