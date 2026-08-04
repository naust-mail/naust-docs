// Hero background render worker (see app/components/ParticleBackground.tsx).
//
// The domain-warped ridge field, the 4x4 ordered-dither technique, and a
// handful of tuned constants (warp amplitude/frequency, the Bayer matrix,
// the color palette) were referenced from Paper Shaders' Dithering and
// GrainGradient shaders during development (https://shaders.paper.design,
// Apache-2.0, Copyright Paper). This is an independent implementation with
// none of their source copied - a single combined shader instead of their
// two-canvas setup, with different sizing/fit logic - credited here as a
// deliberate reference, not an incidental resemblance.
//
// This file is a plain, unbundled script served as-is from /public rather
// than loaded via `new Worker(new URL('./file.ts', import.meta.url))`:
// Turbopack's static-export build copies that pattern's target file raw
// instead of compiling it (https://github.com/vercel/next.js/discussions/59729).
//
// All shader uniform updates and draw calls happen here, off the main
// thread - the main thread only forwards resize/visibility signals this
// worker has no DOM access to observe itself.

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Smaller = more, smaller swirls (each screen pixel covers a bigger step
// through the pattern's coordinate space). Bigger = fewer, larger swirls.
const WORLD_SCALE = 300.0;

// Dither cell size in pixels. No performance cost either way - purely a
// look, not a resolution/perf tradeoff.
const PIXEL_SCALE = 2;

const FRAG_SRC = `
precision mediump float;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_dpr;

// 4x4 Bayer ordered-dither matrix (row-major), as an explicit lookup so
// it's a direct transcription rather than a derived formula.
float bayer4x4(vec2 p) {
  vec2 m = mod(p, 4.0);
  float idx = m.y * 4.0 + m.x;
  if (idx < 0.5) return 0.0 / 16.0;
  if (idx < 1.5) return 8.0 / 16.0;
  if (idx < 2.5) return 2.0 / 16.0;
  if (idx < 3.5) return 10.0 / 16.0;
  if (idx < 4.5) return 12.0 / 16.0;
  if (idx < 5.5) return 4.0 / 16.0;
  if (idx < 6.5) return 14.0 / 16.0;
  if (idx < 7.5) return 6.0 / 16.0;
  if (idx < 8.5) return 3.0 / 16.0;
  if (idx < 9.5) return 11.0 / 16.0;
  if (idx < 10.5) return 1.0 / 16.0;
  if (idx < 11.5) return 9.0 / 16.0;
  if (idx < 12.5) return 15.0 / 16.0;
  if (idx < 13.5) return 7.0 / 16.0;
  if (idx < 14.5) return 13.0 / 16.0;
  return 5.0 / 16.0;
}

void main() {
  // World-space coordinate, centered on the canvas, divided by a fixed
  // scale (not u_resolution) so a given physical position always maps to
  // the same pattern value regardless of canvas size - resizing crops
  // into the same field instead of remapping it. Dividing by u_dpr too
  // converts gl_FragCoord (device pixels) to CSS-pixel-equivalent units,
  // keeping scale consistent as devicePixelRatio changes.
  vec2 auv = (gl_FragCoord.xy - u_resolution.xy * 0.5) / (${WORLD_SCALE.toFixed(1)} * u_dpr);

  float t = u_time * 0.06;

  // Soft glow field, pushed toward black outside its peaks via smoothstep
  // so most of the frame stays negative space.
  vec2 gp = auv * 1.1;
  for (float i = 1.0; i < 4.0; i++) {
    gp.x += 0.4 / i * cos(i * 1.6 * gp.y + t * 0.6);
    gp.y += 0.4 / i * cos(i * 1.1 * gp.x + t * 0.5);
  }
  float glow = 0.5 + 0.5 * sin(gp.x * 1.3 + gp.y * 0.9);
  glow = smoothstep(0.55, 1.0, glow);

  // cellIndex is a consecutive integer per dither cell (0, 1, 2...); px
  // snaps that back to a pixel position. Both the ridge field and the
  // dither lookup below need to see the same constant value across a
  // whole cell, or a cell can resolve to more than one color.
  vec2 cellIndex = floor(gl_FragCoord.xy / ${PIXEL_SCALE.toFixed(1)});
  vec2 px = cellIndex * ${PIXEL_SCALE.toFixed(1)};
  vec2 pauv = (px - u_resolution.xy * 0.5) / (${WORLD_SCALE.toFixed(1)} * u_dpr);

  // Domain-warped ridge field producing thin curving veins.
  vec2 wp = pauv * 1.4;
  for (float i = 1.0; i < 6.0; i++) {
    wp.x += 0.6 / i * cos(i * 2.5 * wp.y + t);
    wp.y += 0.6 / i * cos(i * 1.5 * wp.x + t);
  }
  float shape = 0.15 / max(0.001, abs(sin(t - wp.x - wp.y)));
  shape = smoothstep(0.02, 1.0, shape);

  // bayer4x4 takes cellIndex, not px: it does mod(_, 4.0) internally,
  // which needs consecutive integers to hit all 4 residues per axis. px
  // (multiples of PIXEL_SCALE) only works when PIXEL_SCALE is coprime
  // with 4 - an even value like 2 would collapse onto 2 of the 4
  // residues, using only 4 of the 16 Bayer levels instead of all of them.
  float dither = bayer4x4(cellIndex) - 0.5;
  float veinMask = step(0.5, shape + dither);

  vec3 base = vec3(0.035, 0.035, 0.043);       /* #09090b */
  vec3 glowColor = vec3(0.057, 0.051, 0.149);  /* avg of #0c0b1e / #110f2e */
  vec3 veinColor = vec3(0.180, 0.169, 0.431);  /* #2e2b6e */

  vec3 color = mix(base, glowColor, glow * 0.55);
  color = mix(color, veinColor, veinMask);

  gl_FragColor = vec4(color, 1.0);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

// A slow-drifting background doesn't need 60fps.
const FRAME_INTERVAL_MS = 1000 / 12;

let gl = null;
let resLoc = null;
let timeLoc = null;
let dprLoc = null;
let width = 0;
let height = 0;
let visible = false;
let tabVisible = true;
let start = 0;
let announcedReady = false;
let timerId = null;

function draw() {
  if (!gl) return;
  if (!start) start = performance.now();
  gl.uniform1f(timeLoc, (performance.now() - start) / 1000);
  gl.drawArrays(gl.TRIANGLES, 0, 6);
  if (!announcedReady) {
    announcedReady = true;
    self.postMessage({ type: 'ready' });
  }
}

// Only run the draw timer while on-screen and foregrounded, instead of
// ticking indefinitely and no-op'ing whenever the hero scrolls off-screen.
function updateRunning() {
  const shouldRun = !!gl && visible && tabVisible;
  if (shouldRun && timerId === null) {
    timerId = setInterval(draw, FRAME_INTERVAL_MS);
  } else if (!shouldRun && timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function init(canvas, w, h, dpr) {
  width = Math.max(1, Math.round(w * dpr));
  height = Math.max(1, Math.round(h * dpr));
  canvas.width = width;
  canvas.height = height;

  // alpha: false - the drawing buffer must never have transparent pixels
  // (including right after a resize clears it). Visibility of the CSS
  // placeholder behind the canvas is controlled purely by the main
  // thread's CSS opacity toggle, independent of this.
  gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return;

  const vertShader = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
  const fragShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
  const program = gl.createProgram();
  gl.attachShader(program, vertShader);
  gl.attachShader(program, fragShader);
  gl.linkProgram(program);
  gl.useProgram(program);

  const posBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const posLoc = gl.getAttribLocation(program, 'a_pos');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  resLoc = gl.getUniformLocation(program, 'u_resolution');
  timeLoc = gl.getUniformLocation(program, 'u_time');
  dprLoc = gl.getUniformLocation(program, 'u_dpr');
  gl.viewport(0, 0, width, height);
  gl.uniform2f(resLoc, width, height);
  gl.uniform1f(dprLoc, dpr);

  updateRunning();
}

function resize(w, h, dpr) {
  if (!gl) return;
  width = Math.max(1, Math.round(w * dpr));
  height = Math.max(1, Math.round(h * dpr));
  gl.canvas.width = width;
  gl.canvas.height = height;
  gl.viewport(0, 0, width, height);
  gl.uniform2f(resLoc, width, height);
  gl.uniform1f(dprLoc, dpr);
  // Reassigning canvas.width/height clears the drawing buffer immediately;
  // repaint synchronously instead of waiting for the next throttled tick,
  // which would otherwise show as a flash on every resize/zoom.
  draw();
}

self.onmessage = (event) => {
  const msg = event.data;
  switch (msg.type) {
    case 'init':
      init(msg.canvas, msg.width, msg.height, msg.dpr);
      break;
    case 'resize':
      resize(msg.width, msg.height, msg.dpr);
      break;
    case 'visible':
      visible = msg.value;
      updateRunning();
      break;
    case 'tabVisible':
      tabVisible = msg.value;
      updateRunning();
      break;
  }
};
