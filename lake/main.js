import * as S from './shaders.js';
const Q = new URLSearchParams(location.search);
const scene = { a: 0, b: 1, c: 2 }[Q.get('dir') ?? 'a'];
const cv = document.querySelector('canvas');
const gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); gl.getExtension('OES_texture_float_linear');
const prog = (v, f, name) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(name, gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.bindAttribLocation(p, 0, t0(v)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(name, gl.getProgramInfoLog(p)); const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p, u }; };
const t0 = (v) => (v.includes('aStar') ? 'aStar' : 'aPos');
const P = { soft: prog(S.VERT, S.SOFT, 'soft'), down: prog(S.VERT, S.DOWN, 'down'), up: prog(S.VERT, S.UP, 'up'), comp: prog(S.VERT, S.COMPOSE, 'compose'), star: prog(S.STAR_V, S.STAR_F, 'star'), bake: prog(S.VERT, S.BAKE, 'bake'), mix: prog(S.VERT, S.MIX, 'mix') };
let seed = 0x9e3779b9; const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 4294967296; };
const tex = (w, h, ifmt, fmt, type, data, filter, wrap) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
const nd = new Uint8Array(256 * 256 * 4); for (let i = 0; i < nd.length; i++) nd[i] = rnd() * 256;
const noise = tex(256, 256, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, nd, gl.LINEAR, gl.REPEAT);
// the ground's outline, drawn once: three ranges and a line of firs
const LW = 4096; const land = new Float32Array(LW * 4);
{ const lat = Array.from({ length: 4096 }, rnd); const n1 = (x) => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return lat[i & 4095] * (1 - s) + lat[(i + 1) & 4095] * s; };
  const rid = (x, o) => { let v = 0, a = 0.5, g = 1; for (let i = 0; i < o; i++) { const n = 1 - Math.abs(2 * n1(x + i * 57.3) - 1); v += a * n * g; g = Math.min(1, n * 1.3); x *= 2.13; a *= 0.5; } return v; };
  const amp = scene === 1 ? 0.55 : 1;
  for (let i = 0; i < LW; i++) { const x = i / LW; const valley = 0.35 + 0.65 * Math.min(1, Math.abs(x - 0.47) * 2.3);
    land[i * 4] = amp * (0.02 + 0.235 * Math.pow(rid(x * 4.2 + 3.1, 8), 1.5) * (0.6 + 0.4 * valley)); land[i * 4 + 1] = amp * (0.21 * Math.pow(rid(x * 3.1 + 21.7, 8), 1.6) * valley); land[i * 4 + 2] = amp * (0.17 * Math.pow(rid(x * 2.3 + 40.2, 7), 1.5) * Math.pow(valley, 2.2)); land[i * 4 + 3] = 0.004 + 0.006 * n1(x * 30); }
  if (scene === 0) for (let k = 0; k < 420; k++) { const c = rnd(), edge = Math.abs(c - 0.47) * 2; const h = (0.012 + 0.05 * rnd() * rnd()) * (0.35 + 1.1 * edge * edge); const w = h * 0.17; for (let i = Math.floor((c - w) * LW); i <= (c + w) * LW; i++) { if (i < 0 || i >= LW) continue; const d = Math.abs(i / LW - c) / w; const tier = 1 - d; const y = 0.006 + h * Math.max(0, tier - 0.10 * (0.5 + 0.5 * Math.sin(tier * 34))); land[i * 4 + 3] = Math.max(land[i * 4 + 3], y); } } }
const landT = tex(LW, 1, gl.RGBA32F, gl.RGBA, gl.FLOAT, land, gl.LINEAR, gl.CLAMP_TO_EDGE);
const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
const NS = 26000; const sd = new Float32Array(NS * 4); for (let i = 0; i < NS; i++) { sd[i * 4] = rnd(); sd[i * 4 + 1] = rnd(); sd[i * 4 + 2] = rnd(); sd[i * 4 + 3] = rnd(); }
const starB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, starB); gl.bufferData(gl.ARRAY_BUFFER, sd, gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
const T0 = +(Q.get('t') ?? 40);
const SUN = Q.has('light') ? 1 : 0;
const GAIN = +(Q.get('gain') ?? [5.4, .30, .85][scene]), EXPO = +(Q.get('expo') ?? 1.25);
const HZ = scene === 0 ? 0.25 : scene === 1 ? 0.10 : 0;
let W, H, dpr, softT, softF, sw, sh, bl = [], bakeT, ring = [], strip = 0;
const slow = scene > 0, STRIPS = 40;
const target = (w, h) => { const t = tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, null, gl.LINEAR, gl.CLAMP_TO_EDGE); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
let frames = 0;
const size = () => { dpr = Math.min(devicePixelRatio, 2); W = Math.round(innerWidth * dpr); H = Math.round(innerHeight * dpr); cv.width = W; cv.height = H; const k = +(Q.get('soft') ?? [0.5, 0.75, 0.75][scene]); sw = Math.round(innerWidth * k); sh = Math.round(innerHeight * k); const s = target(sw, sh); softT = s.t; softF = s.f; bl = []; let w = sw, h = sh; for (let i = 0; i < 5; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); bl.push(target(w, h)); } frames = 0;
  { const h = scene === 2 ? H : Math.round(H * 0.30); bakeT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, bakeT); gl.texStorage2D(gl.TEXTURE_2D, scene === 2 ? 1 : 5, scene === 2 ? gl.RGBA16F : gl.RGBA8, W, h);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, scene === 2 ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, bakeT, 0);
    bind(P.bake, W, h, 40, { uLand: landT }); tri(); if (scene !== 2) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, bakeT); gl.generateMipmap(gl.TEXTURE_2D); } }
  if (slow) { ring = [target(sw, sh), target(sw, sh), target(sw, sh)]; strip = 0; for (const x of ring.slice(0, 2)) { gl.bindFramebuffer(gl.FRAMEBUFFER, x.f); bind(P.soft, sw, sh, T0, {}, [GAIN, SUN, 0, 0]); tri(); } } }; 
const ptr = { x: 0.5, y: 0.6, s: 0 }; addEventListener('pointermove', (e) => { ptr.x = e.clientX / innerWidth; ptr.y = 1 - e.clientY / innerHeight; ptr.s = 1; });
const bind = (P_, w, h, time, inputs = {}, uP) => { gl.useProgram(P_.p); const u = P_.u; gl.viewport(0, 0, w, h); gl.uniform4f(u.uRes, w, h, W / H, scene); gl.uniform4f(u.uTime, time, frames, HZ, dpr); if (u.uSun) gl.uniform1f(u.uSun, SUN); if (u.uPtr) gl.uniform4f(u.uPtr, ptr.x, ptr.y, ptr.s, EXPO); if (uP) gl.uniform4f(u.uP, ...uP); if (u.uSoftPx) gl.uniform4f(u.uSoftPx, sw, sh, 1 / sw, 1 / sh); let i = 0; for (const [n, t] of Object.entries({ uNoise: noise, ...inputs })) { if (!u[n]) continue; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u[n], i++); } };
const tri = () => { gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); };
const start = performance.now();
size(); addEventListener('resize', size);
let lastSoft = -1;
const tq = Q.has('gpu') && gl.getExtension('EXT_disjoint_timer_query_webgl2'); const pend = [], gpu = window.__gpu = {};
const timed = (name, f) => { if (!tq) return f(); const q = gl.createQuery(); gl.beginQuery(tq.TIME_ELAPSED_EXT, q); f(); gl.endQuery(tq.TIME_ELAPSED_EXT); pend.push([name, q]); while (pend.length && gl.getQueryParameter(pend[0][1], gl.QUERY_RESULT_AVAILABLE)) { const [n, o] = pend.shift(); (gpu[n] ??= []).push(gl.getQueryParameter(o, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(o); } };
function draw(now) {
  const time = T0 + (Q.has('still') ? 0 : (now - start) / 1000);
  if (now - lastSoft > 1000 / 31 || frames < 24) { lastSoft = now;
    if (slow) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, ring[2].f); bind(P.soft, sw, sh, time + 1.3, {}, [GAIN, SUN, 0, 0]); gl.enable(gl.SCISSOR_TEST); const y0 = Math.floor(sh * strip / STRIPS); gl.scissor(0, y0, sw, Math.floor(sh * (strip + 1) / STRIPS) - y0); timed('soft', tri); gl.disable(gl.SCISSOR_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, softF); bind(P.mix, sw, sh, time, { uA: ring[0].t, uB: ring[1].t }, [strip / STRIPS, 0, 0, 0]); tri();
      if (++strip === STRIPS) { strip = 0; ring.push(ring.shift()); }
    } else {
    gl.bindFramebuffer(gl.FRAMEBUFFER, softF); bind(P.soft, sw, sh, time, {}, [GAIN, SUN, 0, 0]);
    if (frames > 0) { gl.enable(gl.BLEND); const k = Math.max(1 / (frames + 1), scene === 0 ? 0.12 : 0.2); gl.blendColor(k, k, k, k); gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA); }
    timed('soft', tri); gl.disable(gl.BLEND);
    }
    let src = softT, w = sw, h = sh; bl.forEach((b, i) => { gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); bind(P.down, b.w, b.h, time, { uSrc: src }, [1 / w, 1 / h, 0, 0]); tri(); src = b.t; w = b.w; h = b.h; });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = bl.length - 1; i > 0; i--) { const a = bl[i], b = bl[i - 1]; gl.blendColor(0.55, 0.55, 0.55, 1); gl.blendFunc(gl.CONSTANT_COLOR, gl.ONE_MINUS_CONSTANT_COLOR); gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); bind(P.up, b.w, b.h, time, { uSrc: a.t }, [0.5 / a.w, 0.5 / a.h, 1, 0]); tri(); } gl.disable(gl.BLEND);
    frames++; }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); bind(P.comp, W, H, time, { uSoft: softT, uBloom: bl[0].t, uLand: landT, uWide: bl[4].t, uBake: bakeT }); timed('compose', tri);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); bind(P.star, W, H, time, { uSoft: softT, uLand: landT }); gl.bindBuffer(gl.ARRAY_BUFFER, starB); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); timed('stars', () => gl.drawArrays(gl.POINTS, 0, NS)); gl.disable(gl.BLEND);
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
if (Q.get('ui') !== '0') document.body.dataset.ui = '';
