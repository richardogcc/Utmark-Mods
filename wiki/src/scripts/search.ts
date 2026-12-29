// The search of every page: a dialog that opens over what is being read and gives it back when it closes.
import { address } from '../lib/address.ts';
import { finder } from './finder.ts';
let box: HTMLDialogElement | undefined;
let show: (() => void) | undefined;
export function open(lang: 'en' | 'es'): void {
  if (!box) {
    const from = document.querySelector<HTMLTemplateElement>('#search-box');
    const d = from?.content.firstElementChild?.cloneNode(true);
    const input = d instanceof HTMLDialogElement ? d.querySelector('input') : null;
    const out = d instanceof HTMLDialogElement ? d.querySelector<HTMLElement>('[data-answers]') : null;
    if (!(d instanceof HTMLDialogElement) || !input || !out) return void (location.href = address(lang, 'search'));
    box = d;
    document.body.append(d);
    show = finder(input, out, { lang, wide: false, own: document.body.dataset.area === 'creators' ? 'creators' : 'players' }).show;
    d.addEventListener('click', (e) => {
      if (e.target === d || (e.target as HTMLElement).closest('[data-leave]')) d.close();
    });
    d.querySelector('form')?.addEventListener('submit', (e) => e.preventDefault());
  }
  if (box.open) return;
  box.showModal();
  box.querySelector('input')?.select();
  show?.();
}
