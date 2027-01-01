import type { PlantLevel } from '../../lib/plant-preview.ts';
import { useProgram } from './webgl.ts';

const vertex = `#version 300 es
layout(location=0) in vec3 p;
layout(location=1) in vec3 n;
layout(location=2) in vec3 tint;
layout(location=3) in vec2 uv;
uniform vec4 view;
uniform vec2 orbit;
out vec3 normal;
out vec3 pigment;
out vec2 st;
vec3 camera(vec3 a) {
  vec2 c=cos(orbit), s=sin(orbit);
  vec3 b=vec3(c.x*a.x+s.x*a.z,a.y,c.x*a.z-s.x*a.x);
  return vec3(b.x,c.y*b.y-s.y*b.z,s.y*b.y+c.y*b.z);
}
void main() {
  vec3 q = camera(p - vec3(0.,view.x,0.));
  gl_Position = vec4(q.x*view.y,q.y*view.z,-q.z*view.w,1.);
  normal=camera(n);
  st=uv;
  pigment=tint;
}`;

const fragment = `#version 300 es
precision highp float;
in vec3 normal;
in vec3 pigment;
in vec2 st;
uniform sampler2D skin;
uniform bool painted;
out vec4 colour;
void main() {
  vec3 base=painted ? texture(skin,st).rgb*pigment : pigment;
  vec3 n=normalize(normal);
  if(n.z<0.) n=-n;
  float sun=max(0.,dot(n,normalize(vec3(-.5,.85,.45))));
  vec3 light=mix(vec3(.29,.25,.19),vec3(.46,.51,.59),n.y*.5+.5)+sun*vec3(.81,.75,.66);
  colour=vec4(pow(max(base*light,vec3(0.)),vec3(1./2.2)),1.);
}`;

export function studio(gl: WebGL2RenderingContext) {
  const program = useProgram(gl, vertex, fragment);
  const orbit = gl.getUniformLocation(program, 'orbit');
  const view = gl.getUniformLocation(program, 'view');
  const painted = gl.getUniformLocation(program, 'painted');
  const buffers: WebGLBuffer[] = [], arrays: WebGLVertexArrayObject[] = [], skins: WebGLTexture[] = [];
  function upload(target: number, data: Float32Array<ArrayBuffer> | Uint32Array<ArrayBuffer>) {
    const b = gl.createBuffer()!;
    gl.bindBuffer(target, b);
    gl.bufferData(target, data, gl.STATIC_DRAW);
    buffers.push(b);
  }
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(.075, .13, .12, 1);
  function load(l: PlantLevel, image?: ImageBitmap) {
    const texture = gl.createTexture()!;
    skins.push(texture);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    if (image) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4).fill(255));
    }
    const parts = l.parts.map(p => {
      const row = gl.createVertexArray()!;
      gl.bindVertexArray(row);
      arrays.push(row);
      [p.position, p.normal, p.colour, p.uv].forEach((a, i) => {
        if (!a) return;
        upload(gl.ARRAY_BUFFER, a);
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, i === 3 ? 2 : 3, gl.FLOAT, false, 0, 0);
      });
      upload(gl.ELEMENT_ARRAY_BUFFER, p.indices);
      return { row, textured: !!p.uv, count: p.indices.length };
    });
    return () => {
      gl.bindTexture(gl.TEXTURE_2D, texture);
      for (const p of parts) {
        gl.bindVertexArray(p.row);
        gl.uniform1i(painted, Number(p.textured));
        gl.drawElements(gl.TRIANGLES, p.count, gl.UNSIGNED_INT, 0);
      }
    };
  }
  return {
    load,
    draw(models: (() => void)[], y: number, radius: number, halfHeight: number, yaw: number, pitch: number) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(orbit, yaw, pitch);
      const w = gl.drawingBufferWidth / models.length, h = gl.drawingBufferHeight;
      const half = halfHeight * Math.cos(pitch) + radius * Math.abs(Math.sin(pitch));
      const scale = .46 * Math.min(w / radius, h / half);
      gl.uniform4f(view, y, 2 * scale / w, 2 * scale / h, .95 / Math.hypot(radius, halfHeight));
      models.forEach((draw, i) => {
        gl.viewport(w * i, 0, w, h);
        draw();
      });
    },
    clear() {
      for (const b of buffers.splice(0)) gl.deleteBuffer(b);
      for (const a of arrays.splice(0)) gl.deleteVertexArray(a);
      for (const s of skins.splice(0)) gl.deleteTexture(s);
    },
    dispose() {
      this.clear();
      gl.bindVertexArray(null);
      gl.useProgram(null);
      gl.deleteProgram(program);
    },
  };
}
