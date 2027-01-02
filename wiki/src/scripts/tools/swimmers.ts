import { readSwimmer, type Swimmer } from '../../lib/swimmer.ts';
import { aquarium } from './aquarium.ts';
import { must, num, say } from './kit.ts';

export function motionStudy(panel: HTMLDetailsElement) {
  const canvas = must<HTMLCanvasElement>('canvas', panel);
  const animal = must<HTMLSelectElement>('[data-animal]', panel);
  const clip = must<HTMLSelectElement>('[data-clip]', panel);
  const play = must<HTMLButtonElement>('[data-play]', panel);
  const status = must('[role=status]', panel);
  const input = (k: string) => must<HTMLInputElement>(`[data-${k}]`, panel);
  const yaw = input('yaw'), pitch = input('pitch'), progress = input('progress'), rig = input('rig');
  const idle = play.textContent;
  let tank: ReturnType<typeof aquarium> | undefined;
  let model: Swimmer | undefined;
  let request: AbortController | undefined;
  let frame = 0, last = 0, time = 0;
  const duration = () => model!.milliseconds[clip.selectedIndex]!;
  function paint() {
    if (!model) return;
    const rad = Math.PI / 180;
    tank!.draw(model, clip.selectedIndex, time, yaw.valueAsNumber * rad, pitch.valueAsNumber * rad, rig.checked);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    play.textContent = idle;
  }
  function tick(now: number) {
    time = (time + (now - last) / duration()) % 1;
    last = now;
    progress.valueAsNumber = Math.round(time * 1000);
    paint();
    frame = requestAnimationFrame(tick);
  }
  function reset() {
    stop();
    time = progress.valueAsNumber = 0;
    if (!model) return;
    const n = num(model.indices.length / 3), b = model.bones;
    status.textContent = say(`${n} triangles · ${b} bones`, `${n} triángulos · ${b} huesos`) + ' · ' + num(duration() / 1000) + ' s';
    paint();
  }
  function close() {
    stop();
    request?.abort();
    tank?.dispose();
    tank = model = undefined;
    play.disabled = true;
    canvas.hidden = true;
  }
  async function load() {
    close();
    if (!panel.open || panel.hidden) return;
    const current = request = new AbortController();
    try {
      const gl = canvas.getContext('webgl2');
      if (!gl || gl.isContextLost()) {
        status.textContent = say('This preview needs WebGL 2.', 'Esta vista necesita WebGL 2.');
        return;
      }
      status.textContent = say('Loading…', 'Cargando…');
      const response = await fetch(animal.value, { signal: current.signal });
      if (!response.ok) throw Error('swimmer');
      const next = readSwimmer(await response.arrayBuffer());
      const pigment = await createImageBitmap(next.pigment);
      try {
        if (current.signal.aborted) return;
        tank = aquarium(gl, panel.hasAttribute('data-player-poses'));
        tank.load(next, pigment);
      } finally {
        pigment.close();
      }
      model = next;
      play.disabled = false;
      canvas.hidden = false;
      reset();
    } catch {
      if (current.signal.aborted) return;
      close();
      status.textContent = say('Could not load this model. Close and reopen to retry.', 'No se pudo cargar el modelo. Cierra y vuelve a abrir para reintentar.');
    }
  }
  panel.addEventListener('toggle', load);
  animal.addEventListener('change', load);
  clip.addEventListener('change', reset);
  canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); close(); });
  canvas.addEventListener('webglcontextrestored', load);
  for (const control of [yaw, pitch, rig]) control.addEventListener('input', paint);
  progress.addEventListener('input', () => { stop(); time = progress.valueAsNumber / 1000; paint(); });
  play.addEventListener('click', () => {
    if (frame) { stop(); return; }
    if (!model) return;
    play.textContent = say('Pause', 'Pausa');
    last = performance.now();
    frame = requestAnimationFrame(tick);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  new IntersectionObserver(([entry]) => { if (!entry?.isIntersecting) stop(); }).observe(panel);
}
