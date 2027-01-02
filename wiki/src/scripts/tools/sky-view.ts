import type { Fields } from '../../lib/check/types.ts';
import { group, number, radius } from '../../lib/playground/sky.ts';
import { useProgram } from './webgl.ts';
import fragment from './sky.frag.glsl?raw';

const vertex = `#version 300 es
void main(){
  vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);
  gl_Position=vec4(p,0.,1.);
}`;
const radians = (x: number) => x * Math.PI / 180;
const slope = (x: number) => Math.tan(radians(x));

/** A fixed study camera. Events, bodies outside the study and textures stay in the document. */
export function skyView(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  if (!gl) throw Error('WebGL 2');
  const program = useProgram(gl, vertex, fragment);
  const loc = (key: string) => gl.getUniformLocation(program, key);
  const rgb = (key: string, f: Fields) =>
    gl.uniform3f(loc(key), number(f.tint_r), number(f.tint_g), number(f.tint_b));
  const disc = (id: string, x: number, altitude: number, cap: number, f: Fields) => {
    const r = slope(radius(f, altitude, cap));
    gl.uniform4f(loc(id), x, slope(altitude), r, number(f.brightness));
    rgb(id + 'light', f);
  };
  return (sky: Fields, hour: number, phase: number) => {
    const sun = group(sky.sun), moon = group(sky.moon);
    const stars = group(sky.stars), aurora = group(sky.aurora);
    const body = group(Array.isArray(sky.bodies) ? sky.bodies[0] : undefined);
    const altitude = 28 * Math.cos((hour - 12) * Math.PI / 12);
    const day = Math.max(0, Math.min(1, (altitude + 8) / 17));
    const dusk = Math.exp(-Math.abs(altitude - 2) / 8);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(loc('res'), canvas.width, canvas.height);
    gl.uniform4f(loc('times'), day, dusk, phase, number(stars.density));
    gl.uniform3f(loc('opacity'), number(sun.opacity), number(moon.opacity), number(body.opacity));
    disc('sun', -.2, altitude, 12, sun);
    disc('moon', .18, 19 - day * 12, 20, moon);
    gl.uniform4f(loc('lights'), number(aurora.intensity) * number(aurora.opacity),
      number(aurora.body_hue_deg, 155) / 360, number(aurora.width), number(stars.brightness));
    gl.uniform4f(loc('planet'), -.36, .41, body.id ? slope(number(body.radius_deg)) : 0,
      number(body.brightness));
    gl.uniform4f(loc('rings'), radians(number(body.ring_opening_deg, 18)), number(body.ring_extent, 2),
      radians(number(body.tilt_deg, 0)), number(body.ring_opacity, body.type === 'ringed' ? .8 : 0));
    rgb('stone', body);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
