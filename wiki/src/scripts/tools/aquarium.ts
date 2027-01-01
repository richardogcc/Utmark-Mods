import type { Swimmer } from '../../lib/swimmer.ts';

// Blender Z up, Y towards the nose. Positions are signed fractions of the long axis.
const vertex = `#version 300 es
layout(location=0) in vec3 p;
layout(location=1) in vec3 n;
layout(location=2) in vec3 endP;
layout(location=3) in vec3 endN;
layout(location=4) in vec2 uv;
uniform vec4 view;
uniform float phase;
out vec3 normal;
out vec2 st;
vec3 camera(vec3 a) {
  vec2 c = cos(view.xy), s = sin(view.xy);
  vec3 b = vec3(c.x*a.y+s.x*a.x, a.z, c.x*a.x-s.x*a.y);
  return vec3(b.x, c.y*b.y-s.y*b.z, s.y*b.y+c.y*b.z);
}
void main() {
  vec3 q = camera(mix(p,endP,phase));
  gl_PointSize = 5.;
  gl_Position = vec4(q.xy*view.zw, -q.z, 1.);
  normal = camera(mix(n,endN,phase));
  st = uv/8192.;
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 normal;
in vec2 st;
uniform sampler2D skin;
uniform int rig;
out vec4 colour;
void main() {
  if (rig == 1) { colour=vec4(1.,.72,.24,1.); return; }
  if (rig == 2) { colour=vec4(.99,.97,.8,1.); return; }
  vec3 n=normalize(normal);
  vec3 l=normalize(vec3(.4,.8,.55));
  float diffuse=max(0.,dot(n,l));
  vec3 base=texture(skin,st).rgb;
  vec3 light=vec3(.32,.43,.54)+diffuse*vec3(.85,.8,.72);
  float edge=pow(1.-clamp(n.z,0.,1.),3.);
  vec3 lit=base*light+vec3(.025,.065,.09)*edge;
  colour=vec4(pow(lit,vec3(1./2.2)),1.);
}`;

export function aquarium(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    throw Error('WebGL shader');
  }
  gl.useProgram(program);
  const view = gl.getUniformLocation(program, 'view');
  const phase = gl.getUniformLocation(program, 'phase');
  const rig = gl.getUniformLocation(program, 'rig');
  const poses = gl.createBuffer(), indices = gl.createBuffer(), uv = gl.createBuffer();
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  gl.clearColor(.035, .105, .13, 1);
  for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
  return {
    load(m: Swimmer, pigment: ImageBitmap) {
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.indices, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, uv);
      gl.bufferData(gl.ARRAY_BUFFER, m.uv, gl.STATIC_DRAW);
      gl.vertexAttribPointer(4, 2, gl.SHORT, false, 4, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, poses);
      gl.bufferData(gl.ARRAY_BUFFER, m.poses, gl.STATIC_DRAW);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, pigment);
      gl.generateMipmap(gl.TEXTURE_2D);
    },
    draw(m: Swimmer, clip: number, time: number, yaw: number, pitch: number, skeleton: boolean) {
      const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      // Keep the nose and tail inside the canvas even when the long axis turns vertical.
      // The projection bounds are checked against every baked frame in swimmers.test.ts.
      const rise = Math.abs(Math.sin(yaw) * Math.sin(pitch));
      const height = Math.min(.55, .34 * Math.sqrt(1 - rise * rise) + .55 * rise);
      const zoom = Math.min(1.7, h / w * .94 / height);
      gl.uniform4f(view, yaw, pitch, zoom, zoom * w / h);
      const frame = time * m.frames, i = Math.floor(frame);
      gl.uniform1f(phase, frame - i);
      for (let k = 0; k < 2; k++) {
        const offset = (clip * m.frames + (i + k) % m.frames) * m.stride;
        gl.vertexAttribPointer(k * 2, 3, gl.SHORT, true, 12, offset);
        gl.vertexAttribPointer(k * 2 + 1, 3, gl.SHORT, true, 12, offset + 6);
      }
      gl.enableVertexAttribArray(4);
      gl.enable(gl.DEPTH_TEST);
      gl.uniform1i(rig, 0);
      gl.drawElements(gl.TRIANGLES, m.indices.length, gl.UNSIGNED_SHORT, 0);
      if (skeleton) {
        gl.disableVertexAttribArray(4);
        gl.disable(gl.DEPTH_TEST);
        gl.uniform1i(rig, 1);
        gl.drawArrays(gl.LINES, m.vertices, m.bones * 2);
        gl.uniform1i(rig, 2);
        gl.drawArrays(gl.POINTS, m.vertices, m.bones * 2);
      }
    },
    dispose() {
      for (const b of [poses, indices, uv]) gl.deleteBuffer(b);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}
