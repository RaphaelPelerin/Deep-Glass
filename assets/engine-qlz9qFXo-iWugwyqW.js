var e=12,t=.7,n=`uFrame.uPointer.uRipples.uMix.uFx.uDay.uMeshA.uMeshB.uMeshP.uMeshC.uMeshBg.uSun.uSunC.uClouds.uCloudsB.uCloudLit.uCloudDim.uSea.uAuroraA.uAuroraB.uNoise.uShape.uBg.uNeb0.uNeb1.uNeb2.uNeb3.uAur0.uAur1.uRays.uGlow`.split(`.`),r=2.2,i=typeof requestAnimationFrame==`function`?e=>requestAnimationFrame(e):e=>setTimeout(e,16),a=typeof cancelAnimationFrame==`function`?e=>cancelAnimationFrame(e):e=>clearTimeout(e);function o(e,t,n){try{return e.getContext(t,n)}catch{return null}}function s(e,t){if(typeof OffscreenCanvas<`u`)return new OffscreenCanvas(e,t);let n=document.createElement(`canvas`);return n.width=e,n.height=t,n}var c=e=>`${Math.round(e[0]*255)},${Math.round(e[1]*255)},${Math.round(e[2]*255)}`,l=1.6,u=640,d=.03,f=new Set([`palettes`,`models`,`scale`,`minScale`,`fps`,`adaptive`,`click`,`intro`]);function p(e,t,n){let r={...t},i=e;for(let[e,a]of Object.entries(t)){if(f.has(e))continue;let t=i[e];typeof a==`number`&&typeof t==`number`?r[e]=t+(a-t)*n:Array.isArray(a)&&Array.isArray(t)&&a.length===t.length&&a.every(e=>typeof e==`number`)?r[e]=a.map((e,r)=>t[r]+(e-t[r])*n):n<.5&&(r[e]=t)}return r.palettes={dark:m(e.palettes.dark,t.palettes.dark,n),light:m(e.palettes.light,t.palettes.light,n)},r}function m(e,t,n){let r=(e,t)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n];return{background:r(e.background,t.background),nebula:[r(e.nebula[0],t.nebula[0]),r(e.nebula[1],t.nebula[1]),r(e.nebula[2],t.nebula[2]),r(e.nebula[3],t.nebula[3])],aurora:[r(e.aurora[0],t.aurora[0]),r(e.aurora[1],t.aurora[1])],mesh:e.mesh.map((e,n)=>r(e,t.mesh[n])),meshBase:r(e.meshBase,t.meshBase),sun:r(e.sun,t.sun),clouds:[r(e.clouds[0],t.clouds[0]),r(e.clouds[1],t.clouds[1])],rays:r(e.rays,t.rays),glow:r(e.glow,t.glow),stars:[r(e.stars[0],t.stars[0]),r(e.stars[1],t.stars[1]),r(e.stars[2],t.stars[2])],spotlight:[r(e.spotlight[0],t.spotlight[0]),r(e.spotlight[1],t.spotlight[1])],lines:r(e.lines,t.lines),meteor:r(e.meteor,t.meteor),grid:[...r([e.grid[0],e.grid[1],e.grid[2]],[t.grid[0],t.grid[1],t.grid[2]]),e.grid[3]+(t.grid[3]-e.grid[3])*n]}}var h=class{glCanvas;fxCanvas;emit;gl=null;off=null;view=null;u={};linking=null;parallel=null;retry;ctx;cfg;dark;darkMix;palette;paletteMix=-1;morph=null;animated;visible=!0;sized=!1;running=!1;rafId=0;t0=performance.now();time=0;last=0;lastGl=-1;lastFx=-1;glStep;glScale;busyUntil=0;lastPointer=-99;w=1;h=1;dpr=1;spotAlpha=0;mouse={x:.5,y:.6,tx:.5,ty:.6,px:-9999,py:-9999,sx:-9999,sy:-9999,inside:!1};ripples=new Float32Array(16);nextRipple=0;sweepAt=0;stars=[];meteors=[];rings=[];near=[];nearPool=[];links=Array.from({length:e},()=>[]);nextMeteor=2;birds=[];nextFlock=3;sprites=[];spriteKey=``;frameTimes=0;frameCount=0;adaptAt=0;stats;statsAt=0;statFx=0;statGl=0;readySent=!1;models=null;modelDpr=1;snapGl=null;snap=null;snapAt=-1;snapDirty=!1;constructor(e,t,n,r){this.glCanvas=e,this.fxCanvas=t,this.emit=n,this.cfg=r.config,this.dark=r.dark,this.darkMix=+!!r.dark,this.palette=r.dark?r.config.palettes.dark:r.config.palettes.light,this.animated=r.animated,this.stats=r.stats,this.glScale=r.config.scale,this.glStep=1/(r.config.fps+1),r.config.intro&&(this.ripples.set([.5,.8,.35,1],0),this.nextRipple=1),this.initGl()||this.fail(),this.ctx=o(t,`2d`),r.snapshot&&this.setSnapshot(!0)}setSnapshot(e){e?(this.snapGl??=s(1,1),this.snap??=s(1,1),this.sizeSnapshot(),this.lastGl=-1,this.running||this.renderStatic()):this.snapGl=this.snap=null}sizeSnapshot(){if(!this.snap||!this.snapGl)return;let e=Math.min(1,u/Math.max(this.w,this.h));this.snap.width=this.snapGl.width=Math.max(1,Math.round(this.w*e)),this.snap.height=this.snapGl.height=Math.max(1,Math.round(this.h*e))}keepGl(e){let t=this.snapGl;(t?o(t,`2d`):null)?.drawImage(e,0,0,t.width,t.height)}sendSnapshot(){let e=this.snap,t=e?o(e,`2d`):null;if(e&&t&&this.snapGl){if(t.clearRect(0,0,e.width,e.height),t.drawImage(this.snapGl,0,0),t.drawImage(this.fxCanvas,0,0,e.width,e.height),`transferToImageBitmap`in e){let t=e.transferToImageBitmap();this.emit({type:`snapshot`,frame:t},[t])}else this.emit({type:`snapshot`,frame:e})}}handle(e){switch(e.type){case`config`:this.setConfig(e.config,!!e.morph);break;case`resize`:this.resize(e.w,e.h,e.dpr);break;case`pointer`:this.pointer(e.x,e.y,e.inside);break;case`click`:this.click(e.x,e.y,e.effect??this.cfg.click);break;case`pulse`:this.sweepAt=this.now();break;case`theme`:if(this.dark===e.dark)break;this.dark=e.dark,this.running||this.renderStatic();break;case`animated`:this.animated=e.on,this.sync();break;case`visible`:this.visible=e.on,this.sync();break;case`busy`:this.busyUntil=this.now()+2;break;case`stats`:this.stats=e.on;break;case`modelData`:this.models?.load(e.key,e.asset);break;case`modelPlaces`:this.placeModels(e.places);break;case`snapshot`:this.setSnapshot(e.on)}}placeModels(e){this.cfg.models=this.cfg.models.map((t,n)=>{let[r,i,a]=e.slice(n*3,n*3+3);return Number.isFinite(r)?{...t,x:r,y:i,size:a}:t}),this.models?.place(this.cfg.models),this.running||this.renderStatic()}attachModels(e){this.models?.destroy(),this.models=e,e.onChange=()=>{this.running||this.renderStatic()},e.configure(this.cfg.models),e.resize(this.w,this.h,this.modelDpr),this.lastGl=-1,this.running||this.renderStatic()}destroy(){clearTimeout(this.retry),this.models?.destroy(),this.models=null,this.stop(),this.gl?.getExtension(`WEBGL_lose_context`)?.loseContext(),this.gl=null}now(){return(performance.now()-this.t0)/1e3}fail(){this.gl=null,this.emit({type:`glFailed`})}markReady(){this.readySent||(this.readySent=!0,this.emit({type:`ready`}))}initGl(){let e={alpha:!1,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!1},t=null;if(typeof OffscreenCanvas<`u`){let n=new OffscreenCanvas(1,1);t=o(n,`webgl`,e);let r=t?o(this.glCanvas,`bitmaprenderer`):null;t&&r?(this.off=n,this.view=r):t=null}if(t??=o(this.glCanvas,`webgl`,e),!t||!this.setupProgram(t))return!1;let n=t,r=this.off??this.glCanvas;return r.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),this.gl=null}),r.addEventListener(`webglcontextrestored`,()=>{this.setupProgram(n)?this.gl=n:this.fail()}),this.gl=t,!0}setupProgram(e){this.parallel=e.getExtension(`KHR_parallel_shader_compile`);let t=(t,n)=>{let r=e.createShader(t);return r?(e.shaderSource(r,n),e.compileShader(r),r):null},n=t(e.VERTEX_SHADER,`
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`),r=t(e.FRAGMENT_SHADER,(e.getExtension(`EXT_shader_texture_lod`)?`#extension GL_EXT_shader_texture_lod : enable
#define NOISE_READ(t, uv) texture2DLodEXT(t, uv, 0.0)
`:`#define NOISE_READ(t, uv) texture2D(t, uv)
`)+`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec4 uFrame;      // xy: resolution, z: animation time, w: clock (s)
uniform vec4 uPointer;    // xy: light position (0..1, y up), z: dark mix, w: last sweep (clock)
uniform vec4 uRipples[4]; // xy: center (0..1), z: start (clock), w: strength
uniform vec4 uMix;        // nebula, aurora, rays, glow intensities
uniform vec4 uFx;         // lens, grain, vignette, shimmer
uniform vec4 uShape;      // nebula scale, aurora offset, rays spread, intro duration
uniform vec4 uDay;        // light theme: contrast, sheen, bokeh, split
uniform vec4 uMeshA;      // gradient mesh: intensity, sharpness, drift, flow
uniform vec2 uMeshB;      // gradient mesh: silk, depth (dark theme)
uniform vec4 uMeshP[6];   // gradient mesh points: xy (0..1, y up), z: reach, w: 1 when used
uniform vec3 uMeshC[6];   // their colors, in OKLab
uniform vec3 uMeshBg;     // the background, in OKLab
uniform vec4 uSun;        // sun: xy (0..1, y up), radius, intensity
uniform vec4 uSunC;       // its color, w: cumulus towers on the horizon
uniform vec4 uClouds;     // clouds: intensity, cover, scale, speed
uniform vec3 uCloudLit;   // their side that faces the sun
uniform vec3 uCloudDim;   // their side away from it
uniform vec2 uCloudsB;    // clouds: share of fine ripples (mackerel sky), of floating puffs
uniform vec4 uSea;        // sea: horizon height (0 = none), waves, glints; w: the sun's halo
uniform vec4 uAuroraA;    // aurora: height, speed, waves, streaks
uniform vec4 uAuroraB;    // aurora: curtains, tilt, edge
uniform sampler2D uNoise; // 256×256, four independent random values per texel, repeating
uniform vec3 uBg;
uniform vec3 uNeb0;
uniform vec3 uNeb1;
uniform vec3 uNeb2;
uniform vec3 uNeb3;
uniform vec3 uAur0;
uniform vec3 uAur1;
uniform vec3 uRays;
uniform vec3 uGlow;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

// four independent smooth value noises in one texture read, instead of four hashes each: the
// fraction goes through a smoothstep first, so the GPU's bilinear filter interpolates like a cubic
vec4 noise4(vec2 p) {
  vec2 i = mod(floor(p), 256.0);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return NOISE_READ(uNoise, (i + f + 0.5) / 256.0);
}

vec4 fbm4(vec2 p) {
  vec4 v = vec4(0.0);
  float a = 0.5;
  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise4(p);
    p = rot * p * 2.03 + vec2(3.1, 1.7);
    a *= 0.5;
  }
  return v;
}

vec3 fromOklab(vec3 c) {
  vec3 lms = vec3(
    c.x + 0.3963377774 * c.y + 0.2158037573 * c.z,
    c.x - 0.1055613458 * c.y - 0.0638541728 * c.z,
    c.x - 0.0894841775 * c.y - 1.291485548 * c.z);
  lms = lms * lms * lms;
  vec3 rgb = clamp(vec3(
    4.0767416621 * lms.x - 3.3077115913 * lms.y + 0.2309699292 * lms.z,
    -1.2684380046 * lms.x + 2.6097574011 * lms.y - 0.3413193965 * lms.z,
    -0.0041960863 * lms.x - 0.7034186147 * lms.y + 1.707614701 * lms.z), 0.0, 1.0);
  return mix(rgb * 12.92, 1.055 * pow(max(rgb, 1e-5), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, rgb));
}

// the gradient mesh: every point pulls the pixel towards its color by how near it is. The points
// wander and breathe, and the plane they sit on flows, so that the colors never look like discs.
// Mixed in OKLab: hot and cold meet through a clean color, not through gray
vec3 meshSky(vec2 q, float aspect, float t) {
  // as wide as tall, whatever the screen
  vec2 k = vec2(sqrt(aspect), 1.0 / sqrt(aspect));
  vec2 g = q * k;
  float flow = uMeshA.w;
  vec2 n = noise4(g * 1.15 + vec2(t * 0.021, -t * 0.027)).xy - 0.5;
  g += flow * (0.2 * n
    + 0.075 * vec2(sin(g.y * 3.1 + t * 0.13), sin(g.x * 2.7 - t * 0.11 + 1.3))
    + 0.03 * vec2(sin(g.y * 6.3 - t * 0.17 + 2.0), sin(g.x * 5.7 + t * 0.15 + 4.1)));
  // a little of the night in every pixel: it takes over where no color reaches
  float base = uMeshB.y * 0.32 * uPointer.z + 1e-4;
  vec3 lab = uMeshBg * base;
  float chroma = length(uMeshBg.yz) * base;
  float total = base;
  for (int i = 0; i < 6; i++) {
    vec4 m = uMeshP[i];
    if (m.w < 0.5) break;
    float fi = float(i);
    vec2 c = m.xy + uMeshA.z * vec2(
      0.085 * sin(t * (0.1 + 0.017 * fi) + fi * 2.4) + 0.03 * sin(t * 0.23 + fi * 4.1),
      0.1 * cos(t * (0.085 + 0.021 * fi) + fi * 1.7));
    float s = m.z * (1.0 + 0.12 * uMeshA.z * sin(t * 0.14 + fi * 3.1));
    vec2 d = g - c * k;
    float w = exp(-dot(d, d) * uMeshA.y / (s * s));
    lab += uMeshC[i] * w;
    chroma += length(uMeshC[i].yz) * w;
    total += w;
  }
  lab /= total;
  // opposite hues cancel out on their way to each other: give the mix back most of its color
  float c = length(lab.yz);
  lab.yz *= 1.0 + 0.65 * clamp(chroma / total / max(c, 1e-3) - 1.0, 0.0, 1.6);
  // silk: folds of light across the flow, lighter on their crests, richer in their hollows
  if (uMeshB.x > 0.0) {
    float a = g.x * 2.3 + g.y * 3.4 + 3.2 * n.x + t * 0.1;
    float f = sin(a) * 0.6 + sin(a * 1.9 - n.y * 4.0 - t * 0.07 + 1.0) * 0.4;
    float lift = f * uMeshB.x * 0.085;
    lab.x *= 1.0 + lift * mix(1.0, 1.8, uPointer.z);
    lab.yz *= 1.0 - lift * 1.1;
  }
  // at night the colors burn at their heart and fall off fast into the dark
  float night = uPointer.z * min(uMeshB.y, 1.5);
  float heart = smoothstep(0.16, 0.62, lab.x);
  lab *= mix(1.0, mix(0.52, 1.12, heart), night);
  return fromOklab(lab);
}

// cloud density: large soft shapes (two reads), then the finer octaves folded into rounded puffs
// (three more). The coarse part alone, plus what the rest adds on average, is enough to light a
// cloud or to know that no cloud can be there
const mat2 ROT = mat2(0.8, -0.6, 0.6, 0.8);
const float FINE_MEAN = 0.12;
const float FINE_MAX = 0.3;
float cloudCoarse(vec2 p) {
  return 0.5 * noise4(p).x + 0.25 * noise4(ROT * p * 2.07 + vec2(3.1, 1.7)).y;
}
float cloudFine(vec2 p) {
  mat2 rot = ROT;
  p = rot * p * 2.07 + vec2(3.1, 1.7);
  p = rot * p * 2.11 + vec2(1.3, 4.9);
  vec4 n = noise4(p);
  float v = 0.0;
  v += 0.135 * abs(2.0 * n.x - 1.0) + 0.03 * n.y;
  p = rot * p * 2.17 + vec2(5.7, 2.3);
  n = noise4(p);
  v += 0.07 * abs(2.0 * n.z - 1.0) + 0.02 * n.w;
  p = rot * p * 2.3 + vec2(2.9, 8.1);
  return v + 0.04 * abs(2.0 * noise4(p).x - 1.0);
}
// the sea mirrors the clouds through its waves: their coarse shapes are all it shows
float detail = 1.0;
float cloudField(vec2 p) {
  return cloudCoarse(p) + (detail > 0.5 ? cloudFine(p) : FINE_MEAN);
}
float cloudLow(vec2 p) {
  return cloudCoarse(p) + FINE_MEAN;
}

void main() {
  vec2 res = uFrame.xy;
  float t = uFrame.z;
  float clock = uFrame.w;
  vec2 uv = gl_FragCoord.xy / res;
  float aspect = res.x / res.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  // shockwaves: expanding rings that bend everything behind them
  float ring = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 rp = uRipples[i];
    float age = clock - rp.z;
    if (rp.w > 0.0 && age > 0.0 && age < 3.0) {
      vec2 dv = p - (rp.xy - 0.5) * vec2(aspect, 1.0);
      float d = length(dv);
      float w = d - age * 0.85;
      float k = exp(-w * w * 380.0) * (1.0 - age / 3.0) * rp.w;
      ring += k;
      p += dv / (d + 1e-4) * k * 0.035;
    }
  }

  // roaming light (follows the cursor) with a subtle magnifying lens
  vec2 md = p - (uPointer.xy - 0.5) * vec2(aspect, 1.0);
  float ml = exp(-dot(md, md) * 7.0);
  p -= md * 0.08 * ml * uFx.x;

  // nebula
  float neb = 0.0;
  // the whole field, not only the dense clouds: the light theme paints with it
  float nebField = 0.0;
  vec3 nebCol = uNeb0;
  if (uMix.x > 0.0) {
    vec2 np = p * uShape.x;
    // domain warping, three passes of four octaves: each reads two or more fields at once
    vec2 q = fbm4(np * 1.3 + vec2(t * 0.012, t * 0.035)).xy;
    vec2 r = fbm4(np * 1.7 + 3.0 * q + vec2(1.7, 9.2) + vec2(t * 0.045, -t * 0.04)).zw;
    nebField = fbm4(np * 1.5 + 3.2 * r).x;
    // thresholds matched to the earlier hash noise: the same clouds, at a fraction of the cost
    neb = smoothstep(0.55, 0.92, nebField);
    nebCol = mix(uNeb0, uNeb1, clamp(q.x * 1.7 - 0.2, 0.0, 1.0));
    nebCol = mix(nebCol, uNeb2, clamp(r.y * r.y * 2.0, 0.0, 1.0));
    nebCol = mix(nebCol, uNeb3, clamp(r.x * r.x * r.x * 2.2, 0.0, 1.0) * 0.55);
    // slow drift of the palette towards warm highlights
    nebCol = mix(nebCol, nebCol.brg * vec3(1.1, 0.95, 0.6), uFx.w * (0.5 + 0.5 * sin(t * 0.045)));
  }

  // aurora: waving curtains with a sharp lower edge and vertical streaks
  float aur = 0.0;
  // the same curtains without streaks nor a sharp edge: a soft veil for the light theme
  float aurSoft = 0.0;
  vec3 aurCol = vec3(0.0);
  if (uMix.y > 0.0) {
    float ta = t * uAuroraA.y;
    float rise = 7.0 / uAuroraA.x;
    float edge = 30.0 * uAuroraB.z;
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      if (fi >= uAuroraB.x) break;
      float yc = uShape.y + fi * 0.1 + uAuroraB.y * 0.5 * p.x
        + uAuroraA.z * (0.07 * sin(p.x * (1.4 + fi * 0.6) + ta * (0.22 + fi * 0.07) + fi * 2.1)
          + 0.03 * sin(p.x * 5.3 - ta * 0.41 + fi * 1.3)
          + 0.015 * sin(p.x * 11.0 + ta * 0.9 + fi));
      float dy = p.y - yc;
      float band = exp(-max(dy, 0.0) * rise) * exp(-max(-dy, 0.0) * edge);
      float streak = mix(1.0, 0.45 + 0.55 * noise4(vec2(p.x * 24.0 + fi * 17.0 + ta * 0.15, ta * 0.5 + fi)).y, uAuroraA.w);
      float a = band * streak * (1.0 - fi * 0.22);
      aur += a;
      aurSoft += exp(-max(dy, 0.0) * 4.0 / uAuroraA.x) * exp(-max(-dy, 0.0) * 8.0) * (1.0 - fi * 0.22);
      aurCol += a * mix(uAur0, uAur1, clamp(dy * 5.0 + fi * 0.25, 0.0, 1.0));
    }
  }

  // light beams from a slowly swaying source above the screen
  float rays = 0.0;
  if (uMix.z > 0.0) {
    vec2 sv = p - vec2(0.45 * sin(t * 0.06), 0.95);
    float ang = atan(sv.x, -sv.y);
    float s = uShape.z;
    rays = pow(0.5 + 0.5 * sin(ang * 11.0 * s + t * 0.3), 7.0)
      + 0.7 * pow(0.5 + 0.5 * sin(ang * 6.0 * s - t * 0.2 + 1.3), 9.0)
      + 0.5 * pow(0.5 + 0.5 * sin(ang * 19.0 * s + t * 0.45 + 2.1), 12.0);
    rays *= exp(-length(sv) * 0.9) * smoothstep(1.3, 0.2, abs(ang));
  }

  // diagonal light sweep (pulse)
  float sweep = 0.0;
  float pa = clock - uPointer.w;
  if (uPointer.w > 0.0 && pa > 0.0 && pa < 1.6) {
    float x = uv.x + (uv.y - 0.5) * 0.35;
    sweep = exp(-pow((x - (pa * 1.1 - 0.2)) * 7.0, 2.0)) * (1.0 - pa / 1.6);
  }

  float intro = uShape.w > 0.0 ? smoothstep(0.0, uShape.w, clock) : 1.0;

  // gradient mesh: what both themes are painted on
  vec3 ground = uBg;
  vec2 q = p / vec2(aspect, 1.0) + 0.5;
  // the sea mirrors what is above its horizon: the same sky, read upside down through the waves
  float hz = uSea.x;
  float under = 0.0;
  float depth = 0.0;
  vec4 wave = vec4(0.5);
  if (hz > 0.0 && q.y < hz) {
    under = 1.0;
    depth = (hz - q.y) / hz;
    float far = 1.0 / (depth + 0.06);
    // long crests, with ripples across them
    float wx = (q.x - 0.5) * aspect * far;
    wave = noise4(vec2(wx * 0.9 + t * 0.05, far * 7.0 + t * 0.5)) * 0.5
      + noise4(vec2(wx * 2.4 - t * 0.1, far * 18.0 + t * 0.9)) * 0.3
      + noise4(vec2(wx * 6.0 + t * 0.17, far * 44.0 + t * 1.4)) * 0.2;
    // waves get bigger towards us
    float swell = uSea.y * depth;
    q = vec2(q.x + (wave.x - 0.5) * 0.018 * swell, hz + (hz - q.y) * 1.02 + (wave.y - 0.5) * 0.36 * swell * (0.3 + depth));
    q.y = hz + abs(q.y - hz);
    detail = 0.0;
  }
  if (uMeshA.x > 0.0) ground = mix(uBg, meshSky(q, aspect, t), uMeshA.x);
  float up = max(q.y - hz, 0.0);
  vec2 sv = (q - uSun.xy) * vec2(aspect, 1.0);
  float sd = length(sv);
  float sunOn = min(uSun.w, 1.0);
  // how much of the disc shows through the clouds
  float clear = 1.0;
  if (uClouds.x > 0.0) {
    float near = exp(-sd * 1.9) * sunOn;
    // the shaded side takes the color of the sky around it: clouds belong to the air they are in
    vec3 shade = mix(uCloudDim, ground, 0.22) * mix(1.0, 0.5, uPointer.z);
    vec3 sunlit = mix(uCloudLit * mix(1.0, 0.78, uPointer.z), min(uSunC.rgb * 1.1 + 0.1, 1.0), near * 0.75);
    float low = 0.64 - 0.3 * uClouds.y;

    // a deck of small clouds seen from below, in rows, shrinking as it goes to the horizon
    float far = 0.85 / (up + 0.2);
    vec2 cp = vec2((q.x - 0.5) * aspect * far * 1.25, far * 3.1) * uClouds.z + vec2(t * 0.022, t * 0.014) * uClouds.w;
    vec4 wide = noise4(cp * 0.42 + 5.1);
    cp += 0.7 * (wide.xy - 0.5);
    // patches of them, and clear sky between
    float patchy = (wide.z - 0.5) * 0.34;
    // what kind of cloud is here: fine ripples (mackerel sky), soft masses, or thin streaks
    vec4 kind = noise4(cp * 0.11 + 17.0);
    float ripple = smoothstep(0.42, 0.6, kind.x + (uCloudsB.x - 0.3) * 0.45);
    float wisp = smoothstep(0.5, 0.66, kind.y) * (1.0 - ripple);
    float coarse = cloudCoarse(cp);
    float d = -1.0;
    // plain clouds that cannot reach the threshold, whatever their fine octaves: clear sky
    // (ripples reach at most half the field plus three quarters of their cells)
    float reach = mix(coarse + FINE_MAX, (coarse + FINE_MAX) * 0.5 + 0.75 * 0.95, ripple);
    if (wisp > 0.01 || mix(reach, 1.08, wisp) + patchy - low > 0.0) {
      float field = coarse + (detail > 0.5 ? cloudFine(cp) : FINE_MEAN);
      // ripples: rows of small cells, broken by the field
      if (ripple > 0.01) {
        float rows = 0.5 + 0.5 * sin(cp.y * 4.2 + cp.x * 0.9 + field * 8.0);
        float cells = cloudLow(cp * vec2(3.4, 2.2) + 4.0);
        field = mix(field, field * 0.5 + rows * cells * 0.75, ripple);
      }
      // streaks: stretched along the wind, thin and bright
      if (wisp > 0.01) field = mix(field, cloudLow(vec2(cp.x * 0.35, cp.y * 2.4) + 9.0) * 1.08, wisp);
      d = field + patchy - low;
    }
    float deck = smoothstep(0.0, mix(0.26, 0.12, ripple), d) * (1.0 - 0.35 * wisp);
    if (deck > 0.003) {
      // two steps towards the sun: how much cloud the light goes through to get here
      vec2 to = normalize(vec2(-sv.x, 0.4 + max(sv.y, 0.0) * 0.5)) * 0.17;
      float through = max(cloudLow(cp + to) + patchy - low, 0.0) * (detail > 0.5 ? 1.0 : 1.7);
      if (detail > 0.5) through += 0.7 * max(cloudLow(cp + to * 2.3) + patchy - low, 0.0);
      float lit = exp(-through * 6.5) * (0.5 + 0.6 * smoothstep(0.32, 0.0, d));
      vec3 cloud = mix(shade, sunlit, clamp(lit * 1.25, 0.0, 1.0));
      // thin edges let the light of a sun behind them through
      cloud += (1.0 - cloud) * uSunC.rgb * near * (1.0 - smoothstep(0.05, 0.3, d)) * 0.8;
      deck *= smoothstep(0.02, 0.16, up) * (1.0 - 0.25 * smoothstep(0.4, 0.9, up));
      ground = mix(ground, cloud, deck * uClouds.x * 0.92);
      clear *= 1.0 - deck * uClouds.x * 0.6;
    }

    // broken cumulus floating at mid height, in clusters with sky between them
    if (uCloudsB.y > 0.0 && up > 0.05 && up < 0.62) {
      vec2 pp = vec2((q.x - 0.5) * aspect * 2.6 + t * 0.012 * uClouds.w, up * 4.2) * uClouds.z;
      float cluster = noise4(pp * vec2(0.32, 0.5) + 23.0).y;
      float room = smoothstep(0.62 - 0.3 * uCloudsB.y, 0.8, cluster);
      if (room > 0.01) {
        pp += 0.4 * (noise4(pp * 0.7 + 2.0).xy - 0.5);
        // the outline with the coarse octaves first: where even the finest could not make a cloud,
        // nothing more to read
        float puffCoarse = cloudCoarse(pp * 1.7);
        float baseY = 0.1 + 0.3 * noise4(vec2(pp.x * 0.15, 3.0)).z;
        float bound = room * 0.75 + (puffCoarse + FINE_MAX - 0.5) * 0.9 - abs((up - baseY - 0.03) * 3.2 - 0.18) * 1.6 + 0.08;
        float puff = bound > 0.0 ? puffCoarse + (detail > 0.5 ? cloudFine(pp * 1.7) : FINE_MEAN) : 0.0;
        // a flat base, a rounded top
        float rise = up - baseY + (puff - 0.5) * 0.045;
        float e = room * 0.75 + (puff - 0.5) * 0.9 - abs(rise * 3.2 - 0.18) * 1.6 - 0.15 * smoothstep(0.0, -0.03, rise) * 9.0;
        float body = smoothstep(0.0, 0.13, e);
        if (bound > 0.0 && body > 0.003) {
          vec2 to = normalize(-sv + vec2(1e-3, 0.0)) * 0.12;
          float ahead = cloudLow((pp + to) * 1.7);
          // backlit near the sun: a dark core and a burning rim
          float rim = (1.0 - smoothstep(0.0, 0.22, e)) * near;
          // round: light on the top and on the side of the sun, a shaded belly
          float lit = clamp(0.25 + (puff - ahead) * 5.0 + rise * 2.6 + 0.35 * smoothstep(0.05, 0.3, e), 0.0, 1.0) * (1.0 - 0.55 * near);
          vec3 cloud = mix(shade * mix(0.9, 0.68, near), sunlit, lit);
          cloud += (1.0 - cloud) * min(uSunC.rgb * 1.2 + 0.15, 1.0) * rim * 1.4;
          ground = mix(ground, cloud, body * uClouds.x);
          clear *= 1.0 - body * 0.9;
        }
      }
    }

    // towers of cumulus standing on the horizon, their tops rounded and lit
    if (uSunC.w > 0.0 && up < 0.5) {
      float x = (q.x - 0.5) * aspect + t * 0.0035 * uClouds.w;
      for (int i = 0; i < 2; i++) {
        float fi = float(i);
        // a row of domes, some tall, some low, some missing: the highest one here is the top
        float dome = 0.0;
        float crown = 0.0;
        for (int k = 0; k < 2; k++) {
          // big masses, then the smaller heads that crowd on top of them
          float cells = (k == 0 ? 1.9 : 6.5) + 1.2 * fi;
          float cx = x * cells + fi * 7.3 + float(k) * 3.1;
          float most = 0.0;
          for (int j = -1; j <= 1; j++) {
            float c = floor(cx) + float(j);
            float h = hash(vec2(c, 3.7 + fi + float(k) * 4.0));
            float w = (k == 0 ? 0.38 : 0.5) + 0.45 * hash(vec2(c, 9.1 + fi));
            float dx = (cx - c - 0.5 - 0.3 * (hash(vec2(c, 5.3)) - 0.5)) / w;
            float tall = k == 0 ? smoothstep(0.5, 0.97, h) : 0.35 + 0.65 * h;
            most = max(most, tall * pow(max(0.0, 1.0 - dx * dx), 0.7));
          }
          if (k == 0) dome = most; else crown = most;
        }
        // a cauliflower: small heads crowd on the big ones
        dome *= 0.55 + 0.6 * crown;
        float top = uSunC.w * (0.015 + (0.27 - 0.11 * fi) * dome) * (0.6 + 0.8 * uClouds.y);
        if (up > top + 0.09) continue;
        vec2 bp = vec2(x * (1.0 + 0.35 * fi) + fi * 11.0, up * 1.15) * (4.6 + 2.0 * fi) * uClouds.z - vec2(0.0, t * 0.006);
        bp += 0.35 * (noise4(bp * 0.8 + 3.7).xy - 0.5);
        float amp = 0.12 + 0.5 * top;
        float puff = cloudField(bp);
        float e = top - up + (puff - 0.5) * amp;
        float body = smoothstep(0.0, 0.012, e);
        if (body < 0.003) continue;
        vec2 to = normalize(-sv + vec2(1e-3, 0.02)) * 0.2;
        float e2 = top - up - to.y * 0.1 + (cloudLow(bp + to) - 0.5) * amp;
        // the side that faces the sun, and the tops, under the open sky
        float lit = clamp(0.3 + (e - e2) * 13.0, 0.0, 1.0) * mix(1.15, 0.42, smoothstep(0.008, 0.16, e));
        // higher up, more light: their feet are in the shade of the rest
        lit *= 0.5 + 0.6 * smoothstep(0.0, top * 0.9 + 0.01, up);
        vec3 cloud = mix(shade, sunlit, clamp(lit * 1.25, 0.0, 1.0));
        // the far row is further in the haze
        cloud = mix(cloud, ground, 0.22 * (1.0 - fi));
        cloud += (1.0 - cloud) * uSunC.rgb * near * (1.0 - smoothstep(0.0, 0.05, e)) * 0.85;
        // their feet melt into the haze
        body *= smoothstep(-0.01, 0.035 + 0.02 * fi, up);
        ground = mix(ground, cloud, body * uClouds.x);
        clear *= 1.0 - body * 0.85;
      }
    }
  }
  if (uSun.w > 0.0) {
    // light is added up, then exposed like film: the disc burns to white, its glow goes through
    // yellow and orange to red on its own
    float r = uSun.z * min(1.0, aspect * 1.25);
    // the air flattens a low sun
    float flat_ = length(sv * vec2(1.0, 1.07));
    float disc = smoothstep(r * 1.1, r * 0.8, flat_);
    // it burns through most of what passes in front of it
    clear = mix(0.78, 1.0, clear);
    float edge = sd / r;
    // touching the sea, the sun goes through the most air and water mist: it blooms, its round
    // edge melts into its own glare, and a pool of light spreads on the horizon
    float touch = hz > 0.0 ? smoothstep(r * 3.2, r * 0.4, uSun.y - hz) : 0.0;
    float bloom = (1.6 + 3.4 * touch) * exp(-edge * edge * mix(0.95, 0.5, touch));
    bloom += touch * 2.2 * exp(-abs(sv.y) * 16.0) * exp(-abs(sv.x) / (r * 4.5));
    float glow = 2.3 * exp(-edge * edge * 0.22) + 1.5 * exp(-edge * 0.42) + 0.9 * exp(-sd * 2.2);
    // a flat streak of glare along the horizon, as through a lens
    glow += 0.7 * exp(-abs(sv.y) * 38.0 / (1.0 + edge * 0.08)) * exp(-abs(sv.x) * 2.4);
    float air = 0.5 * exp(-sd * 2.1) * (1.0 + 0.05 * sin(t * 0.5));
    // a band of lit haze on the horizon, brightest under the sun
    if (hz > 0.0) air += exp(-up * 11.0) * (0.1 + 0.42 * exp(-sv.x * sv.x * 2.2));
    // faint shafts between the clouds
    vec2 dir = sv / (sd + 1e-3);
    air += 0.45 * smoothstep(0.45, 0.85, noise4(dir * 3.4 + vec2(t * 0.012, 4.0)).x) * exp(-sd * 2.8) * smoothstep(r, r * 3.0, sd);
    vec3 tint = uSunC.rgb;
    vec3 deep = tint * tint * vec3(1.0, 0.8, 0.85);
    // the lower the light, the more air it crosses
    vec3 low = mix(vec3(1.0, 0.72, 0.62), vec3(1.0), smoothstep(-r * 1.1, r * 0.9, sv.y));
    // its own color, not the sky's behind it: a red sun stays red at night
    ground *= 1.0 - mix(0.25, 0.75, uPointer.z) * disc * clear * sunOn * (1.0 - 0.6 * touch);
    vec3 light0 = tint * low * disc * mix(4.2, 2.8, uPointer.z) * clear
      + mix(deep, tint, exp(-edge * 0.7)) * glow * (0.35 + 0.65 * clear) * uSea.w
      + min(tint * 1.1 + 0.08, 1.0) * bloom * (0.45 + 0.55 * clear) * mix(1.0, 0.7, uPointer.z)
      + deep * air * uSea.w;
    ground = 1.0 - (1.0 - ground) * exp(-light0 * uSun.w * mix(1.0, 0.85, uPointer.z));
  }
  if (under > 0.0) {
    // water: deeper than the sky it mirrors, more and more as it comes to us
    float fresnel = mix(0.92, 0.5, pow(depth, 0.7));
    vec3 deepWater = mix(uCloudDim, uBg, 0.35) * mix(0.62, 0.32, uPointer.z);
    ground = mix(deepWater, ground * mix(vec3(1.0), ground, 0.35), fresnel);
    // thin lines of light where a ripple faces the sky
    ground += (1.0 - ground) * smoothstep(0.7, 0.92, wave.w) * (1.0 - depth) * 0.12;
    float path = exp(-pow((uv.x - uSun.x) * aspect / (0.1 + 0.42 * depth), 2.0));
    float r0 = uSun.z * min(1.0, aspect * 1.25);
    float touching = smoothstep(r0 * 3.2, r0 * 0.4, uSun.y - hz) * min(uSun.w, 1.0);
    float pool = exp(-pow((uv.x - uSun.x) * aspect / (r0 * 2.2 + 0.25 * depth), 2.0)) * exp(-depth * 5.0) * touching;
    ground = 1.0 - (1.0 - ground) * exp(-min(uSunC.rgb * 1.15 + 0.1, 1.0) * pool * (0.8 + 1.4 * smoothstep(0.35, 0.7, wave.z)) * mix(2.2, 1.4, uPointer.z));
    // a long path of light, broken by the crests
    float glint = (smoothstep(0.5, 0.7, wave.z) * 0.9 + 0.16) * path * (1.0 - 0.6 * depth);
    // sparks of the sun on the crests, scattered around its path
    glint += smoothstep(0.86, 0.96, wave.w) * (1.0 - 0.7 * depth) * 0.6 * exp(-pow((uv.x - uSun.x) * aspect / (0.3 + 0.8 * depth), 2.0)) * 0.9;
    ground = 1.0 - (1.0 - ground) * exp(-min(uSunC.rgb * 1.15 + 0.1, 1.0) * glint * uSea.z * min(uSun.w, 1.0) * 1.6);
  }

  // dark theme: additive light over a deep background
  vec3 dark = ground;
  dark += nebCol * neb * 0.75 * uMix.x;
  dark += aurCol * 0.45 * uMix.y;
  dark += uRays * rays * 0.17 * uMix.z;
  dark += uGlow * ml * (0.14 + neb * 0.45) * uMix.w;
  dark += uGlow * (ring * 0.35 + sweep * 0.12);
  dark = mix(uBg, dark, intro);
  dark *= 1.0 - uFx.z * dot(uv - 0.5, uv - 0.5);

  // light theme: a slow gradient mesh, large smooth fields of the palette's four colors gliding
  // over bright paper (bent by shockwaves and the lens like the rest), the nebula as a faint
  // marbling on top; then its finish (uDay): depth, an iridescent sheen and bokeh
  vec3 light = ground;
  float fold = 0.0;
  // all of it is skipped while the sky is fully dark
  if (uPointer.z < 0.999) {
  if (uMix.x > 0.0) {
    vec2 w = p * (0.55 + 0.45 * uShape.x);
    w += 0.32 * vec2(sin(w.y * 1.6 + t * 0.05), sin(w.x * 1.3 - t * 0.04 + 1.1));
    float f0 = 0.5 + 0.5 * sin(w.x * 1.5 + t * 0.055);
    float f1 = 0.5 + 0.5 * sin(w.y * 1.9 - w.x * 0.7 - t * 0.047 + 1.7);
    float f2 = 0.5 + 0.5 * sin((w.x + w.y) * 1.25 + t * 0.041 + 3.1);
    float f3 = 0.5 + 0.5 * sin(length(w - vec2(0.45 * sin(t * 0.031), 0.15)) * 3.0 - t * 0.06);
    // a gradient mesh already paints the sky: only the marbling goes on it
    float k = uMix.x * (1.0 - uMeshA.x);
    // split: the colors keep to one side of a slowly turning, gently waving diagonal; the
    // background holds the other side, and the third color lights the seam between them
    float side = 1.0;
    float seam = 0.0;
    if (uDay.w > 0.0) {
      float ang = 2.4 + 0.35 * sin(t * 0.021);
      float d = dot(p, vec2(cos(ang), sin(ang))) + 0.08 * sin(p.y * 3.1 + t * 0.07) + 0.05 * sin(p.x * 4.7 - t * 0.05);
      side = mix(1.0, smoothstep(-0.32, 0.38, d), uDay.w);
      seam = exp(-d * d * 9.0) * uDay.w;
    }
    k *= side;
    light = mix(light, uNeb0, smoothstep(0.25, 1.0, f0) * 0.88 * k);
    light = mix(light, uNeb1, smoothstep(0.32, 1.0, f1) * 0.85 * k);
    light = mix(light, uNeb2, smoothstep(0.4, 1.0, f2) * 0.8 * k);
    light = mix(light, uNeb3, smoothstep(0.45, 1.0, f3) * 0.75 * k);
    light = mix(light, mix(light, nebCol, 0.45), smoothstep(0.64, 0.86, nebField) * 0.3 * mix(k, uMix.x, uMeshA.x));
    light = mix(light, uNeb2, seam * 0.55 * uMix.x * (1.0 - uMeshA.x));
    // the folds: a slow field of its own where the colors gather and deepen
    fold = smoothstep(0.45, 1.0, 0.5 + 0.5 * sin(w.x * 0.9 - w.y * 1.4 + t * 0.035 + 2.3)) * k;
  }
  // the aurora on a bright sky: a soft veil, the curtains themselves (streaks, edge and all) in
  // their colors, and a glow that lifts them off the colors behind
  if (uMix.y > 0.0) {
    vec3 ac = aurCol / max(aur, 1e-3);
    light = mix(light, ac, clamp(aurSoft * 0.2 * uMix.y, 0.0, 0.5));
    light = mix(light, ac, clamp(aur * 0.62 * uMix.y, 0.0, 0.88));
    light += ac * clamp(aur, 0.0, 1.5) * 0.14 * uMix.y;
  }

  // contrast: a color multiplied by itself is the same hue, richer and deeper. In the folds and
  // towards the edges (a colored vignette, never gray), plus a touch more saturation everywhere
  if (uDay.x > 0.0) {
    vec3 deep = light * light;
    float edge = clamp(dot(uv - 0.5, uv - 0.5) * 2.2, 0.0, 1.0);
    light = mix(light, deep, clamp(fold * 0.5 + edge * 0.4, 0.0, 0.8) * uDay.x);
    float luma = dot(light, vec3(0.299, 0.587, 0.114));
    light = max(mix(vec3(luma), light, 1.0 + 0.22 * uDay.x), 0.0);
  }

  light = mix(light, vec3(1.0), clamp(rays * 0.32 * uMix.z, 0.0, 0.6));
  light = mix(light, uGlow, ml * 0.14 * uMix.w);

  // sheen: a pearly band sweeping slowly across, its colors shifting like a soap bubble
  if (uDay.y > 0.0) {
    float sx = uv.x * 0.85 + uv.y * 0.55 + 0.08 * sin(uv.y * 4.0 + t * 0.12);
    float band = fract(sx * 0.45 - t * 0.012) - 0.5;
    float m = exp(-band * band * 60.0) + 0.35 * exp(-band * band * 12.0);
    vec3 iri = 0.5 + 0.5 * cos(6.2832 * (sx * 1.7 - t * 0.025 + vec3(0.0, 0.33, 0.67)));
    light = mix(light, mix(vec3(1.0), iri, 0.45), clamp(m * 0.38 * uDay.y, 0.0, 0.75));
  }

  // bokeh: two depths of soft discs of light, a brighter rim, drifting up and breathing
  if (uDay.z > 0.0) {
    float bok = 0.0;
    for (int i = 0; i < 2; i++) {
      float fi = float(i);
      vec2 bp = p * (3.2 + fi * 2.6) + vec2(t * 0.03 * (1.0 + fi), -t * 0.06 * (1.0 + fi * 0.6)) + fi * 7.3;
      vec2 cell = floor(bp);
      float h = hash(cell + fi * 13.1);
      if (h > 0.68) {
        // every other random value of the disc from the same hash: one per cell, not four
        vec2 o = (fract(vec2(h * 13.7, h * 71.3)) - 0.5) * 0.3;
        float r = 0.17 + 0.14 * fract(h * 29.1);
        float d = length(fract(bp) - 0.5 - o);
        float disc = smoothstep(r, r - 0.05, d);
        float rim = disc * smoothstep(r - 0.09, r - 0.02, d);
        float breathe = 0.55 + 0.45 * sin(t * 0.4 + h * 40.0);
        bok += (disc * 0.5 + rim * 0.5) * breathe * (1.0 - fi * 0.4);
      }
    }
    light = mix(light, vec3(1.0), clamp(bok, 0.0, 1.0) * 0.32 * uDay.z);
  }

  light = mix(light, vec3(1.0), clamp(ring * 0.3 + sweep * 0.25, 0.0, 1.0));
  // the paper shows through towards the top: a bright sky, calm behind headlines
  light = mix(light, uBg, smoothstep(0.55, 1.1, uv.y) * 0.18 * (1.0 - uMeshA.x));
  }
  light = mix(uBg, light, intro);

  vec3 col = mix(light, dark, uPointer.z);
  col += (hash(gl_FragCoord.xy + fract(clock * 7.0) * 113.0) - 0.5) * uFx.y * (0.5 + 0.5 * uPointer.z);
  gl_FragColor = vec4(col, 1.0);
}
`),i=e.createProgram();return!n||!r||!i?!1:(e.attachShader(i,n),e.attachShader(i,r),e.linkProgram(i),this.linking={prog:i,vs:n,fs:r},this.parallel?!0:this.useProgram(e))}linked(e){let t=this.linking;return t?this.parallel&&!e.isContextLost()&&!e.getProgramParameter(t.prog,this.parallel.COMPLETION_STATUS_KHR)?!1:this.useProgram(e)?!0:(this.fail(),!1):!0}useProgram(e){let{prog:t,vs:r,fs:i}=this.linking;if(this.linking=null,!e.getProgramParameter(t,e.LINK_STATUS)){if(!e.isContextLost()){for(let t of[r,i])e.getShaderParameter(t,e.COMPILE_STATUS)||console.warn(`[deep-sky]`,e.getShaderInfoLog(t));console.warn(`[deep-sky]`,e.getProgramInfoLog(t))}return!1}e.useProgram(t),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let a=e.getAttribLocation(t,`aPos`);e.enableVertexAttribArray(a),e.vertexAttribPointer(a,2,e.FLOAT,!1,0,0);for(let r of n)this.u[r]=e.getUniformLocation(t,r);let o=new Uint8Array(262144),s=2654435769;for(let e=0;e<o.length;e++)s^=s<<13,s^=s>>>17,s^=s<<5,o[e]=s&255;return e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,e.createTexture()),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,256,256,0,e.RGBA,e.UNSIGNED_BYTE,o),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.REPEAT),e.uniform1i(this.u.uNoise,0),!0}shaderPalette(){if(this.paletteMix!==this.darkMix){let{dark:e,light:t}=this.cfg.palettes;this.palette=this.darkMix>=1?e:this.darkMix<=0?t:m(t,e,this.darkMix),this.paletteMix=this.darkMix}return this.palette}renderGl(e){let t=this.gl;if(!t)return;if(!this.linked(t)){this.running||(this.retry??=setTimeout(()=>{this.retry=void 0,this.running||this.renderStatic()},50));return}let{u:n,cfg:i,mouse:a}=this,o=this.shaderPalette(),s=t.drawingBufferWidth,c=t.drawingBufferHeight;t.viewport(0,0,s,c),t.uniform4f(n.uFrame,s,c,this.time,e),t.uniform4f(n.uPointer,a.x,a.y,this.darkMix,this.sweepAt),t.uniform4fv(n.uRipples,this.ripples),t.uniform4f(n.uMix,i.nebula,i.aurora,i.rays,i.glow),t.uniform4f(n.uFx,i.lens,i.grain,i.vignette,i.shimmer),t.uniform4f(n.uDay,i.daylight[0],i.daylight[1],i.daylight[2],i.daylight[3]);let[l,u,d,f,p,m]=i.mesh;t.uniform4f(n.uMeshA,l,8.5/(u*u),d,f),l>0&&(t.uniform2f(n.uMeshB,p,m),t.uniform4fv(n.uMeshP,i.meshPoints),t.uniform3fv(n.uMeshC,o.mesh.flat()),t.uniform3fv(n.uMeshBg,o.meshBase));let[h,g,_,v,y]=i.sun;t.uniform4f(n.uSun,h,g,_,v),t.uniform4f(n.uClouds,...i.clouds),t.uniform2f(n.uCloudsB,i.cloudKinds[0],i.cloudKinds[1]),t.uniform4f(n.uSea,i.sea[0],i.sea[1],i.sea[2],y),t.uniform4f(n.uSunC,o.sun[0],o.sun[1],o.sun[2],i.towers),t.uniform3fv(n.uCloudLit,o.clouds[0]),t.uniform3fv(n.uCloudDim,o.clouds[1]),t.uniform4f(n.uAuroraA,...i.auroraShape),t.uniform4f(n.uAuroraB,i.auroraForm[0],i.auroraForm[1],i.auroraForm[2],0),t.uniform4f(n.uShape,i.nebulaScale,i.auroraPosition-.5,i.raysSpread,i.intro?r:0),t.uniform3fv(n.uBg,o.background),t.uniform3fv(n.uNeb0,o.nebula[0]),t.uniform3fv(n.uNeb1,o.nebula[1]),t.uniform3fv(n.uNeb2,o.nebula[2]),t.uniform3fv(n.uNeb3,o.nebula[3]),t.uniform3fv(n.uAur0,o.aurora[0]),t.uniform3fv(n.uAur1,o.aurora[1]),t.uniform3fv(n.uRays,o.rays),t.uniform3fv(n.uGlow,o.glow),t.drawArrays(t.TRIANGLES,0,3);let b=this.models?.active?this.models:null;if(this.off&&this.view){let e=this.off.transferToImageBitmap();b?.backdrop(e),this.snapGl&&this.keepGl(e),this.view.transferFromImageBitmap(e)}else b?.backdrop(this.glCanvas),this.snapGl&&this.keepGl(this.glCanvas);this.statGl++,this.markReady()}sync(){this.animated&&this.visible?this.start():(this.stop(),this.animated||this.renderStatic())}start(){if(this.running||!this.sized||!this.animated||!this.visible)return;this.running=!0,this.last=this.now(),this.statsAt=this.last,this.statFx=0,this.statGl=0,this.adaptAt=this.last+3;let e=()=>{if(!this.running)return;this.rafId=i(e);let t=this.now(),n=t-this.last;if(this.last=t,this.time+=Math.min(n,.1)*this.cfg.speed,this.morph){let e=Math.min(1,(t-this.morph.start)/l),n=e*e*(3-2*e);this.cfg=e>=1?this.morph.to:p(this.morph.from,this.morph.to,n),this.paletteMix=-1,e>=1&&(this.morph=null)}let r=t<this.busyUntil,a=t-this.lastPointer<5,o=this.cfg.grid>0&&this.cfg.gridSpeed>0||!!this.models?.active,s=!r&&(a||o||this.cfg.fps>45)?1/62:1/31;if(t-this.lastFx>=s){let e=Math.min(.05,Math.max(.001,t-this.lastFx))*60;this.lastFx=t,this.step(e),this.renderFx(t,e),this.renderModels(t)}t-this.lastGl>=(r?1/12:this.glStep)&&(this.lastGl=t,this.renderGl(t)),(this.lastFx===t||this.lastGl===t)&&(this.snapDirty=!0),this.snap&&this.snapDirty&&t-this.snapAt>=d&&(this.snapAt=t,this.snapDirty=!1,this.sendSnapshot()),this.adapt(t,n),this.report(t)};this.rafId=i(e)}stop(){this.running=!1,a(this.rafId)}renderStatic(){if(!this.sized)return;this.darkMix=+!!this.dark,this.mouse.x=.5,this.mouse.y=.6,this.spotAlpha=0;let e=this.now()+100;this.renderGl(e),this.renderFx(e,0),this.renderModels(e),this.sendSnapshot()}renderModels(e){let t=this.models;if(!t?.active)return;let n=this.mouse;t.render({time:this.time,clock:e,light:[n.x,n.y],ripples:this.ripples,sweepAt:this.sweepAt,palette:this.shaderPalette(),dark:this.darkMix,glow:this.cfg.glow,animated:this.running})}step(e){let t=this.mouse;t.inside||(t.tx=.5+.32*Math.sin(this.time*.11),t.ty=.62+.18*Math.sin(this.time*.17+1));let n=1-.93**e;t.x+=(t.tx-t.x)*n,t.y+=(t.ty-t.y)*n;let r=+!!this.dark;this.darkMix+=(r-this.darkMix)*(1-.9**e),Math.abs(r-this.darkMix)<.002&&(this.darkMix=r)}adapt(e,t){if(!this.cfg.adaptive||(t<.25&&(this.frameTimes+=t,this.frameCount++),e-this.adaptAt<1.5))return;let n=this.frameCount,r=n?this.frameTimes/n:0;this.frameTimes=0,this.frameCount=0,this.adaptAt=e,n<20||r<=1/40||(this.models?.active&&this.modelDpr>1.01?(this.modelDpr=Math.max(1,this.modelDpr*.75),this.models.resize(this.w,this.h,this.modelDpr)):this.glScale>this.cfg.minScale+.01?(this.glScale=Math.max(this.cfg.minScale,this.glScale*.7),this.applySize()):this.glStep<1/15&&(this.glStep+=1/60))}report(e){if(!this.stats)return;let t=e-this.statsAt;t<1||(this.emit({type:`stats`,fps:Math.round(this.statFx/t),shaderFps:Math.round(this.statGl/t),scale:Math.round(this.glScale*100)/100,particles:this.stars.length}),this.statsAt=e,this.statFx=0,this.statGl=0)}setConfig(e,t=!1){let n=this.cfg,r=this.cfg;this.morph=null,this.cfg=e,this.paletteMix=-1;let i=e=>JSON.stringify([e.palettes.dark.stars,e.palettes.dark.meteor,e.palettes.light.stars,e.palettes.light.meteor]);i(e)!==i(n)&&(this.spriteKey=``),(e.scale!==n.scale||e.minScale!==n.minScale)&&(this.glScale=e.scale,this.sized&&this.applySize()),e.fps!==n.fps&&(this.glStep=1/(e.fps+1)),e.meteors!==n.meteors&&(this.nextMeteor=this.time+.5),this.models?.configure(e.models),this.sized&&this.fitStars(),this.running?t&&(this.morph={from:r,to:e,start:this.now()},this.cfg=p(r,e,0)):this.renderStatic()}resize(e,t,n){let r=Math.max(1,e)/this.w,i=Math.max(1,t)/this.h;if(this.w=Math.max(1,e),this.h=Math.max(1,t),this.dpr=n,this.modelDpr=n,this.applySize(),this.sized)for(let e of this.stars)e.x*=r,e.y*=i;this.fitStars(),this.sized?this.running||this.renderStatic():(this.sized=!0,this.sync())}applySize(){let e=Math.max(1,Math.round(this.w*this.glScale)),t=Math.max(1,Math.round(this.h*this.glScale));this.glCanvas.width=e,this.glCanvas.height=t,this.off&&(this.off.width=e,this.off.height=t),this.fxCanvas.width=Math.max(1,Math.round(this.w*this.dpr)),this.fxCanvas.height=Math.max(1,Math.round(this.h*this.dpr)),this.ctx?.setTransform(this.dpr,0,0,this.dpr,0,0),this.models?.resize(this.w,this.h,this.modelDpr),this.sizeSnapshot()}pointer(e,t,n){let r=this.mouse;r.inside=n,n&&(r.sx<-1e3&&(r.sx=e,r.sy=t),r.px=e,r.py=t,r.tx=e/this.w,r.ty=1-t/this.h,this.lastPointer=this.now())}click(e,t,n){if(!this.running||n===`none`)return;let r=this.now(),i=n===`shockwave`;this.rings.length<24&&this.rings.push({x:e,y:t,start:r,strong:i}),i&&this.ripples.set([e/this.w,1-t/this.h,r,1],this.nextRipple++%4*4);let a=i?260:160,o=i?6:2.2;for(let n of this.stars){let r=n.x-e,i=n.y-t,s=Math.sqrt(r*r+i*i)||1;if(s>a)continue;let c=(1-s/a)*o;n.ix+=r/s*c,n.iy+=i/s*c}}fitStars(){let e=Math.min(220,Math.max(70,this.w*this.h/8e3)),t=Math.round(e*this.cfg.stars);for(;this.stars.length<t;)this.stars.push(this.newStar(!0));this.stars.length>t&&(this.stars.length=t)}newStar(e){let t=.15+Math.random()**1.5*.85;return{x:Math.random()*this.w,y:e?Math.random()*this.h:this.h+10,z:t,vx:(Math.random()-.5)*.1*t,vy:-(.05+Math.random()*.25)*t,ix:0,iy:0,size:.5+t*1.6,phase:Math.random()*Math.PI*2,tint:Math.floor(Math.random()*3)}}buildSprites(e,t){this.sprites=[...e.stars,e.meteor].map(e=>{let t=s(64,64),n=o(t,`2d`);if(n){let t=c(e),r=n.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,`rgba(${t},1)`),r.addColorStop(.12,`rgba(${t},0.85)`),r.addColorStop(.35,`rgba(${t},0.2)`),r.addColorStop(1,`rgba(${t},0)`),n.fillStyle=r,n.fillRect(0,0,64,64)}return t}),this.spriteKey=t}renderGrid(e,t){let n=this.cfg,{w:r,h:i}=this,[a,o,s,c]=t.grid,l=`${Math.round(a*255)},${Math.round(o*255)},${Math.round(s*255)}`,u=c*n.grid;if(u<=0)return;let d=n.gridSize,f=n.gridTilt*Math.PI/180,p=Math.sin(f),m=Math.cos(f),h=n.gridHeight*i*.8,g=e=>700/(700+e*p),_=e=>i-e*m*g(e),v=_(h);if(i-v<1)return;let y=e.createLinearGradient(0,i,0,v);for(let e=0;e<=8;e++){let t=h*e/8;y.addColorStop((i-_(t))/(i-v),`rgba(${l},${u*(1-e/8)})`)}let b=g(h);e.globalAlpha=1,e.fillStyle=y,e.beginPath();let x=Math.ceil(r/d);for(let t=-x;t<=x;t++){let n=t*d,a=r/2+n,o=r/2+n*b;Math.max(a,o)<-1||Math.min(a,o)>r+1||(e.moveTo(a-.5,i),e.lineTo(a+.5,i),e.lineTo(o+.5*b,v),e.lineTo(o-.5*b,v),e.closePath())}e.fill();let S=this.time*26.67*n.gridSpeed%d;for(let t=(d-S)%d;t<h;t+=d){let n=g(t),i=m*n*n,a=i*d,o=u*(1-t/h)*Math.min(1,i)*Math.min(1,a/4);if(o<.002)continue;e.fillStyle=`rgba(${l},${o})`;let s=Math.max(1,i);e.fillRect(0,_(t)-s/2,r,s)}}renderBirds(e,t,n){let r=t*Math.max(0,this.cfg.speed);if(t>0&&this.time>this.nextFlock&&!this.birds.length){let e=Math.random()<.5?1:-1,t=Math.max(1,Math.round(this.cfg.birds*(.6+Math.random()*.8))),n=this.h*(.2+Math.random()*.35),r=Math.min(1.4,Math.max(.7,this.h/800));for(let i=0;i<t;i++){let t=Math.ceil(i/2),a=i%2?1:-1;this.birds.push({x:(e>0?-40:this.w+40)-e*t*(26+Math.random()*14)*r,y:n+a*t*(14+Math.random()*10)*r+Math.random()*6,vx:e*(.55+Math.random()*.1)*r,size:(6+Math.random()*3)*r,phase:Math.random()*6.3,beat:.16+Math.random()*.05})}this.nextFlock=this.time+22+Math.random()*18}let[i,a,o]=n.clouds[1],s=this.darkMix>.5?`rgb(8,4,14)`:`rgb(${Math.round(i*90)},${Math.round(a*70)},${Math.round(o*110)})`;e.globalCompositeOperation=`source-over`,e.globalAlpha=.82,e.strokeStyle=s,e.lineCap=`round`,e.lineJoin=`round`;for(let t=this.birds.length-1;t>=0;t--){let n=this.birds[t];if(n.x+=n.vx*r,n.phase+=n.beat*r,n.y+=Math.sin(n.phase*.21)*.05*r,n.x<-120||n.x>this.w+120){this.birds.splice(t,1);continue}let i=Math.sin(n.phase)*(Math.sin(n.phase*.18)>-.2?1:.25),a=n.size,o=-i*a*.55;e.lineWidth=Math.max(1,a*.16),e.beginPath(),e.moveTo(n.x-a,n.y+o),e.quadraticCurveTo(n.x-a*.45,n.y-a*.32+o*.3,n.x,n.y+a*.08),e.quadraticCurveTo(n.x+a*.45,n.y-a*.32+o*.3,n.x+a,n.y+o),e.stroke()}e.globalCompositeOperation=this.darkMix>.5?`lighter`:`source-over`}renderFx(n,r){let i=this.ctx;if(!i)return;let a=this.cfg,o=this.darkMix>.5,s=o?a.palettes.dark:a.palettes.light,l=o?`dark`:`light`;this.spriteKey!==l&&this.buildSprites(s,l),i.clearRect(0,0,this.w,this.h),i.globalCompositeOperation=`source-over`,a.grid>0&&this.renderGrid(i,s),i.globalCompositeOperation=o?`lighter`:`source-over`;let u=o?1:.9,d=this.mouse;if(r>0){let e=d.inside&&a.spotlight>0?1:0;this.spotAlpha+=(e-this.spotAlpha)*(1-.85**r);let t=1-.55**r;d.sx+=(d.px-d.sx)*t,d.sy+=(d.py-d.sy)*t}if(this.spotAlpha>.01&&a.spotlight>0){let e=this.spotAlpha*a.spotlight,t=a.spotlightRadius,[n,r]=s.spotlight,l=i.createRadialGradient(d.sx,d.sy,0,d.sx,d.sy,t);l.addColorStop(0,`rgba(${c(n)},${(o?.45:.3)*e})`),l.addColorStop(o?.35:.4,`rgba(${c(r)},${(o?.16:.1)*e})`),l.addColorStop(1,`rgba(${c(r)},0)`),i.globalAlpha=1,i.fillStyle=l,i.fillRect(d.sx-t,d.sy-t,t*2,t*2)}let f=46*a.parallax,p=(d.x-.5)*-f,m=(d.y-.5)*f,h=.94**r,g=r*a.starSpeed*a.speed,_=d.inside&&r>0&&a.field>0,v=a.fieldRadius,y=this.near;y.length=0;let b=5*a.starSize,x=a.twinkle*.45,S=a.sun[3]>0?this.darkMix:1,C=a.sea[0]>0?this.h*(1-a.sea[0]):1/0;for(let e of this.stars){let t=e.x+p*e.z,n=e.y+m*e.z;if(_){let i=t-d.px,o=n-d.py,s=i*i+o*o;if(s<v*v){let c=Math.sqrt(s)||1,l=(1-c/v)*e.z*r*a.field;if(e.ix+=(-o/c*.32+i/c*.1)*l,e.iy+=(i/c*.32+o/c*.1)*l,a.constellations){let e=this.nearPool[y.length]??={x:0,y:0,d:0};e.x=t,e.y=n,e.d=c,y.push(e)}}}e.ix*=h,e.iy*=h,e.x+=e.vx*g+e.ix*r,e.y+=e.vy*g+e.iy*r,(e.y<-20||e.y>this.h+20||e.x<-40||e.x>this.w+40)&&Object.assign(e,this.newStar(!1));let o=1-x*(1-Math.sin(this.time*(1.2+e.z*1.5)+e.phase)),s=e.size*b,c=(.2+.8*e.z)*o*u*(n>C?0:S),l=this.sprites[e.tint];if(i.globalAlpha=c,i.drawImage(l,t-s,n-s,s*2,s*2),a.flares&&e.z>.88){let e=s*1.8*o;i.globalAlpha=c*.55,i.drawImage(l,t-e,n-.6,e*2,1.2),i.drawImage(l,t-.6,n-e,1.2,e*2)}}if(y.length){let n=a.linkDistance,r=this.links;for(let e of r)e.length=0;let o=(e,n,i,a,o)=>{let s=Math.round(e/t*11);s>0&&r[Math.min(11,s)].push(n,i,a,o)};for(let e=0;e<y.length;e++){let r=y[e],i=1-r.d/v;o(i*.35,r.x,r.y,d.px,d.py);for(let a=e+1;a<y.length;a++){let e=y[a],s=r.x-e.x,c=r.y-e.y,l=s*s+c*c;l>n*n||o((1-Math.sqrt(l)/n)*i*t,r.x,r.y,e.x,e.y)}}i.lineWidth=.8,i.strokeStyle=`rgb(${c(s.lines)})`;for(let n=1;n<e;n++){let e=r[n];if(e.length){i.globalAlpha=n/11*t*u,i.beginPath();for(let t=0;t<e.length;t+=4)i.moveTo(e[t],e[t+1]),i.lineTo(e[t+2],e[t+3]);i.stroke()}}}if(a.birds>0&&this.renderBirds(i,r,s),r>0&&a.meteors>0&&this.time>this.nextMeteor){this.nextMeteor=this.time+(2.5+Math.random()*4.5)/a.meteors;let e=Math.random()<.5?1:-1,t=(.35+Math.random()*.35)*Math.PI*.5,n=9+Math.random()*7;this.meteors.push({x:this.w*(.15+Math.random()*.7),y:this.h*Math.random()*.35,vx:Math.cos(t)*n*e,vy:Math.sin(t)*n,life:1,len:140+Math.random()*180})}let w=r*Math.max(0,a.speed);for(let e=this.meteors.length-1;e>=0;e--){let t=this.meteors[e];if(t.x+=t.vx*w,t.y+=t.vy*w,t.life-=.013*w,t.life<=0){this.meteors.splice(e,1);continue}let n=Math.hypot(t.vx,t.vy),r=t.x-t.vx/n*t.len,a=t.y-t.vy/n*t.len,o=c(s.meteor),l=i.createLinearGradient(r,a,t.x,t.y);l.addColorStop(0,`rgba(${o},0)`),l.addColorStop(1,`rgba(${o},${.9*t.life})`),i.globalAlpha=u,i.strokeStyle=l,i.lineWidth=1.6,i.beginPath(),i.moveTo(r,a),i.lineTo(t.x,t.y),i.stroke(),i.globalAlpha=t.life*u,i.drawImage(this.sprites[3],t.x-9,t.y-9,18,18)}for(let e=this.rings.length-1;e>=0;e--){let t=this.rings[e],r=(n-t.start)/(t.strong?1.1:.9);r>=1||r<0?this.rings.splice(e,1):(i.strokeStyle=`rgb(${c(s.lines)})`,i.globalAlpha=(1-r)*(t.strong?.5:.35)*u,i.lineWidth=(t.strong?1.8:1.2)*(1-r)+.3,i.beginPath(),i.arc(t.x,t.y,(1-(1-r)**3)*(t.strong?190:110),0,Math.PI*2),i.stroke())}i.globalAlpha=1,i.globalCompositeOperation=`source-over`,this.statFx++,this.linking||this.markReady()}};export{h as Engine};