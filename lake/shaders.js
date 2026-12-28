// Prototype: two-stage sky. `soft` = slow, blurry light, HDR, low resolution, accumulated over time.
// `compose` = every device pixel: sharp shapes, reflections, bloom, film curve, grain.
export const COMMON = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D uNoise;
uniform vec4 uRes;    // xy target px, z aspect, w scene
uniform vec4 uTime;   // x time, y frame, z horizon (0..1 y up), w device px per css px
uniform vec4 uPtr;    // pointer 0..1 y up, strength
const mat2 R2 = mat2(0.8, -0.6, 0.6, 0.8);
vec4 N(vec2 p) { vec2 i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.); return textureLod(uNoise, (i+f+.5)/256., 0.); }
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x+q.y)*q.z); }
float fbm(vec2 p, int o) { float v=0., a=.5; for (int i=0;i<o;i++) { v += a*N(p).x; p = R2*p*2.03+vec2(3.1,1.7); a*=.5; } return v; }
vec2 fbm2(vec2 p, int o) { vec2 v=vec2(0.); float a=.5; for (int i=0;i<o;i++) { v += a*N(p).yz; p = R2*p*2.03+vec2(3.1,1.7); a*=.5; } return v; }
// thin bright threads: folds of the noise, each octave gathered where the last one was bright
float ridged(vec2 p, int o) { float v=0., a=.5, g=1.; for (int i=0;i<o;i++) { float n = 1.-abs(2.*N(p).x-1.); n*=n; v += a*n*g; g = clamp(n*1.6,0.,1.); p = R2*p*2.07+vec2(1.3,4.9); a*=.55; } return v; }
`;
export const VERT = `#version 300 es
in vec2 aPos; void main() { gl_Position = vec4(aPos, 0., 1.); }`;

export const SOFT = COMMON + `
uniform vec4 uP;
out vec4 o;
#define T uTime.x
// ---- aurora: sheets of light standing on folded lines, seen from the ground ----
vec3 aurora(vec2 p, float hz) {
  float up = p.y - hz;
  if (up < -.01) return vec3(0.);
  // the camera looks up a little: rays lean towards the zenith
  float F = .95, th = atan(-hz/F), ct = cos(th), st = sin(th);
  vec3 rd = normalize(vec3(p.x, p.y*ct + F*st, F*ct - p.y*st));
  float ry = max(rd.y, .012);
  float jit = ign(gl_FragCoord.xy + 5.588238*mod(uTime.y, 64.));
  vec3 sum = vec3(0.);
  const float S = 30.;
  for (float i=0.; i<S; i++) {
    float s = (i + jit) / S; float ds = 2.*s; s *= s;
    vec2 q = rd.xz * ((1. + 1.7*s) / ry) * .30;
    if (q.y > 7.) continue;
    // folds: the ground plane is bent, the sheets are straight lines on it
    vec2 w = N(q*.85 + vec2(T*.006, -T*.004)).xy - .5;
    vec2 w2 = N(q*2.3 + w*1.5 + vec2(-T*.010, T*.008)).zw - .5;
    vec2 g = q + w*vec2(1.0,1.25) + w2*.30;
    float d1 = g.y - (1.18 + .42*g.x), d2 = g.y - (2.35 - .30*g.x), d3 = g.y - (4.1 + .2*g.x);
    float sheet = exp(-d1*d1*430.) + .13*exp(-d1*d1*22.)*step(0.,d1)
      + .8*exp(-d2*d2*260.) + .10*exp(-d2*d2*14.)*step(0.,d2) + .7*exp(-d3*d3*90.);
    if (sheet < .004) continue;
    vec4 r = N(g*vec2(7., 3.) + vec2(T*.10, 0.)), r2 = N(g*vec2(31., 9.) + vec2(-T*.21, 3.));
    float ray = .22 + 1.9*r.x*r.x*(.35 + 1.3*r2.y*r2.y);
    float tall = .10 + .95*r.z*r.z;
    float body = smoothstep(0., .010, s);
    float green = body*exp(-s*3.6/tall);
    float violet = smoothstep(.02,.22,s)*exp(-s*1.9/tall)*smoothstep(1.,.45,s);
    float hem = body*exp(-s*90.);
    vec3 c = vec3(.06,1.,.42)*green*1.25 + vec3(.34,.12,1.)*violet*.62 + vec3(1.,.10,.38)*violet*smoothstep(.12,.6,s)*.8 + vec3(1.,.30,.70)*hem*.35;
    float some = .15+.85*smoothstep(.25,.6,N(q*.42 + vec2(7.3,T*.012)).w);
    sum += c * sheet * ray * some * ds * exp(-q.y*.24);
  }
  return sum / S * smoothstep(-.01,.04,up);
}
// ---- the galaxy: stars too many to be seen one by one, behind lanes of dust ----
vec4 galaxy(vec2 p) {
  vec2 c = p - vec2(.30, -.02);
  float a = .80; vec2 q = vec2(c.x*cos(a)+c.y*sin(a), -c.x*sin(a)+c.y*cos(a));
  q.y += .05*q.x*q.x - .02;
  vec2 w = fbm2(q*2.7+vec2(2.,7.), 7) - .5;
  vec2 wf = fbm2(q*9.+w*1.5+vec2(5.,1.), 6) - .5;
  float bulge = exp(-pow(q.x+.16,2.)*7.);
  float wid = .125 + .075*bulge;
  float v = q.y + .06*w.x + .012*wf.x;
  float band = exp(-pow(abs(v)/wid,1.8));
  float halo = exp(-pow(abs(v)/(wid*2.7),1.4));
  float clump = fbm(q*vec2(5.,9.)+w*.8+wf*.3, 8);
  float light = band*(.42+1.0*bulge)*(.20+2.3*clump*clump) + halo*.13*(.5+bulge);
  // dust: a dark river down the middle that splits, with side streams
  float lane = v + .028*sin(q.x*5.+2.2) + .05*w.y;
  float d1 = fbm(vec2(q.x*2.6, q.y*9.)+w*1.1+wf*.45+11., 8);
  float d2 = ridged(vec2(q.x*4.2,q.y*13.)+w*1.3+wf*1.0+3., 7);
  float mid = exp(-lane*lane/(wid*wid*.13));
  float dens = mid*smoothstep(.22,.66,d1*.75+d2*.42)*3.2;
  dens += exp(-v*v/(wid*wid*1.5))*smoothstep(.46,.78,d1*.58+d2*.50)*2.6;
  vec3 tr = exp(-dens*vec3(.62,.98,1.5));
  vec3 star = mix(vec3(.50,.64,1.), vec3(1.,.74,.47), clamp(bulge*.95+.22-abs(v)*3.2,0.,1.));
  vec3 e = star*light*tr;
  float knot = smoothstep(.64,.80,fbm(q*13.+w*1.5+21.,6)) * exp(-pow(abs(v)/(wid*.8),2.));
  e += vec3(1.,.13,.25)*knot*.38*(.25+tr.x);
  return vec4(e, dot(tr,vec3(.333)));
}
// ---- a nebula lit from inside: walls of gas, dark dust before them ----
vec4 nebula(vec2 p) {
  vec3 e = vec3(0.); vec3 T3 = vec3(1.);
  vec2 lamp = vec2(-.36,.13);
  for (int i=0;i<4;i++) {
    float fi = float(i);
    vec2 q = (p-lamp)*(1.15+fi*.16) + fi*vec2(3.7,1.9) + vec2(uTime.x*.0016*(1.+fi*.4),0.);
    vec2 w = fbm2(q*1.15+vec2(1.7,4.), 7)-.5;
    vec2 w2 = fbm2(q*3.4+w*2.2+vec2(9.2,3.1), 7)-.5;
    vec2 k = q*1.7+w*2.0+w2*.55;
    float d = fbm(k,8);
    // the same density a step closer to the lamp: what faces it is lit, what is behind is not
    vec2 dir = normalize(lamp-p+1e-4)*.05;
    float d2 = fbm(k+dir*1.7*2.,6);
    float lit = clamp(.42+(d-d2)*5.5,0.,1.6);
    float fil = ridged(q*2.4+w*2.4+w2*1.2+7., 7);
    vec2 g = (p-lamp-vec2(.10,-.03))*vec2(.80,1.35)+w*.22;
    float r2 = dot(g,g); float env = exp(-r2*4.2);
    float dens = smoothstep(.36,.80,d)*(.25+env*1.2);
    float heat = exp(-r2*17.);
    vec3 col = mix(vec3(.62,.05,.13), vec3(1.,.34,.12), clamp(fil*1.3-.25,0.,1.));
    col = mix(col, vec3(.05,.46,.62), clamp(heat*1.35+(w2.x)*1.2*env,0.,.92));
    vec3 em = col*dens*(lit*(.35+1.7*fil*fil)*env*2.2) + vec3(1.,.50,.22)*pow(fil,5.)*env*dens*1.6;
    e += T3*em;
    T3 *= exp(-dens*vec3(.55,.85,1.05)*1.25);
  }
  float r = length((p-lamp)*vec2(.8,1.2));
  e += vec3(.035,.24,.36)*exp(-r*r*11.)*.34*T3 + vec3(.10,.05,.30)*exp(-r*r*2.2)*.05;
  return vec4(e, dot(T3,vec3(.333))*.8+.2);
}
vec3 dawn(vec2 p, float hz) {
  float up = max(p.y-hz,0.); vec2 sp = p-vec2(-.085,hz+.150); float sd = length(sp*vec2(1.,1.15));
  vec3 c = mix(vec3(1.05,.50,.30), vec3(.66,.44,.52), smoothstep(0.,.20,up));
  c = mix(c, vec3(.20,.31,.62), smoothstep(.14,.62,up)); c = mix(c, vec3(.075,.17,.46), smoothstep(.5,.95,up));
  c += vec3(1.,.55,.22)*(exp(-sd*3.2)*.65+exp(-sd*9.)*.9);
  float hgt = 1./(up+.10); vec2 q = vec2(p.x*hgt, hgt)*vec2(.42,.62)+vec2(uTime.x*.006,3.);
  vec2 w = fbm2(q*1.3,6)-.5; float d = fbm(q*vec2(1.1,1.9)+w*1.3,8);
  vec2 toS = normalize(sp+1e-4); float d2 = fbm((q-vec2(toS.x*.07,-toS.y*.10))*vec2(1.1,1.9)+w*1.3,6);
  float cov = smoothstep(.43,.70,d)*smoothstep(.02,.14,up);
  float lit = clamp(.45+(d-d2)*5.,0.,1.3); float thin = 1.-smoothstep(.45,.72,d);
  vec3 hot = mix(vec3(1.25,.62,.36), vec3(1.05,.52,.50), smoothstep(.1,.7,up)), cool = mix(vec3(.60,.32,.36), vec3(.24,.22,.42), smoothstep(.05,.6,up));
  vec3 cl = mix(cool, hot, lit*(.45+.55*thin)) + vec3(1.,.55,.25)*exp(-sd*4.5)*thin*1.1;
  c = mix(c, cl, cov*.92);
  c += vec3(1.,.86,.62)*smoothstep(.040,.034,length(sp))*7.*(1.-cov*.6);
  return c; }
void main() {
  vec2 uv = gl_FragCoord.xy/uRes.xy;
  vec2 p = (uv-.5)*vec2(uRes.z,1.);
  float hz = uTime.z-.5;
  vec3 c = vec3(0.); float tr = 1.;
  if (uRes.w < .5 && uP.y > .5) { c = dawn(p,hz)*.62; tr = 0.; }
  else if (uRes.w < .5) {
    float up = max(p.y-hz,0.);
    c = mix(vec3(.010,.030,.052), vec3(.0020,.0045,.013), smoothstep(0.,.75,up));
    c += vec3(.012,.055,.050)*exp(-up*8.);
    c += aurora(p,hz)*uP.x;
    tr = 1.;
  } else if (uRes.w < 1.5) {
    c = vec3(.0022,.0036,.0095);
    vec4 g = galaxy(p); c += g.rgb*uP.x; tr = g.a;
    float up = max(p.y-hz,0.);
    c += vec3(.16,.070,.030)*exp(-up*8.5)*.22 + vec3(.020,.060,.055)*exp(-up*2.8)*.20*(.7+.6*fbm(vec2(p.x*1.4,p.y*5.)+T*.004,3));
  } else {
    c = vec3(.0022,.0030,.0085);
    vec4 g = nebula(p); c += g.rgb*uP.x; tr = g.a;
  }
  o = vec4(c, tr);
}`;

export const DOWN = COMMON + `
uniform sampler2D uSrc; uniform vec4 uP; out vec4 o;
void main() { vec2 uv = gl_FragCoord.xy/uRes.xy, d = uP.xy;
  vec3 c = vec3(0.);
  c += textureLod(uSrc,uv,0.).rgb*4.;
  c += textureLod(uSrc,uv+d*vec2(1,1),0.).rgb + textureLod(uSrc,uv+d*vec2(-1,1),0.).rgb + textureLod(uSrc,uv+d*vec2(1,-1),0.).rgb + textureLod(uSrc,uv+d*vec2(-1,-1),0.).rgb;
  c /= 8.; if (uP.z>0.) { float l=max(c.r,max(c.g,c.b)); c *= smoothstep(uP.z*.4,uP.z*2.,l); }
  o = vec4(c,1.); }`;
export const UP = COMMON + `
uniform sampler2D uSrc; uniform vec4 uP; out vec4 o;
void main() { vec2 uv = gl_FragCoord.xy/uRes.xy, d = uP.xy; vec3 c = vec3(0.);
  c += (textureLod(uSrc,uv+d*vec2(1,1),0.).rgb+textureLod(uSrc,uv+d*vec2(-1,1),0.).rgb+textureLod(uSrc,uv+d*vec2(1,-1),0.).rgb+textureLod(uSrc,uv+d*vec2(-1,-1),0.).rgb)*2.;
  c += textureLod(uSrc,uv+d*vec2(2,0),0.).rgb+textureLod(uSrc,uv-d*vec2(2,0),0.).rgb+textureLod(uSrc,uv+d*vec2(0,2),0.).rgb+textureLod(uSrc,uv-d*vec2(0,2),0.).rgb;
  o = vec4(c/12.*uP.z,1.); }`;

export const COMPOSE = COMMON + `
uniform sampler2D uSoft, uBloom, uLand, uWide; uniform vec4 uSoftPx; uniform float uSun; out vec4 o;
#define T uTime.x
// smooth enlargement (cubic B-spline in four reads): no trace of the low resolution
vec4 cubic(sampler2D s, vec2 uv) {
  vec2 st = uv*uSoftPx.xy-.5, i=floor(st), f=st-i; vec2 f2=f*f,f3=f2*f;
  vec2 w0=(1.-f)*(1.-f)*(1.-f)/6., w1=(4.-6.*f2+3.*f3)/6., w3=f3/6., w2=1.-w0-w1-w3;
  vec2 g0=w0+w1,g1=w2+w3,h0=(w1/g0)-.5+i,h1=(w3/g1)+1.5+i;
  return (textureLod(s,vec2(h0.x,h0.y)*uSoftPx.zw,0.)*g0.x+textureLod(s,vec2(h1.x,h0.y)*uSoftPx.zw,0.)*g1.x)*g0.y
       + (textureLod(s,vec2(h0.x,h1.y)*uSoftPx.zw,0.)*g0.x+textureLod(s,vec2(h1.x,h1.y)*uSoftPx.zw,0.)*g1.x)*g1.y; }
vec3 film(vec3 x) { // soft shoulder, colors bleach towards white as they burn
  float l=max(x.r,max(x.g,x.b)); x = mix(x,vec3(l),smoothstep(.7,5.,l)*.55);
  x*=.92; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
vec3 wide(vec2 uv) { vec2 z=vec2(textureSize(uWide,0)), st=uv*z-.5, i=floor(st), f=st-i, f2=f*f, f3=f2*f;
  vec2 w0=(1.-f)*(1.-f)*(1.-f)/6., w1=(4.-6.*f2+3.*f3)/6., w3=f3/6., w2=1.-w0-w1-w3, g0=w0+w1, g1=w2+w3, a=(w1/g0-.5+i)/z, b=(w3/g1+1.5+i)/z;
  return (textureLod(uWide,a,0.).rgb*g0.x+textureLod(uWide,vec2(b.x,a.y),0.).rgb*g1.x)*g0.y+(textureLod(uWide,vec2(a.x,b.y),0.).rgb*g0.x+textureLod(uWide,b,0.).rgb*g1.x)*g1.y; }

uniform sampler2D uBake;
// the ground was drawn once: r snow, g light on the slope, b air in front of it, a here or not
vec4 ranges(vec2 uv, float hz, float lod) {
  float y=(uv.y-hz)/.30; if(y>1.) return vec4(0.);
  if(y<-.02) return vec4(.0012,.0018,.003,1.);
  vec4 b=textureLod(uBake,vec2(uv.x,max(y,.004)),lod); if(b.a<=.003) return vec4(0.);
  vec3 sky=wide(vec2(uv.x,hz+.34))*1.6, near_=wide(vec2(uv.x,hz+.12)); near_*=min(1.,.95/max(near_.r,.001));
  b.rgb/=b.a;
  vec3 col=mix(vec3(.0035,.0060,.0115),vec3(.55,.70,.85),b.r)*(sky*1.05+vec3(.0025,.006,.012))*b.g*1.9;
  return vec4(mix(col,near_*.75,b.b),b.a); }
void main() {
  vec2 uv=gl_FragCoord.xy/uRes.xy; float hz=uTime.z; float px=1./uRes.y; vec2 p=(uv-.5)*vec2(uRes.z,1.);
  vec3 c; float y=uv.y-hz;
  bool ground = uRes.w<1.5;
  if (ground && y<0. && uRes.w<.5) {
    // the lake: the same view, upside down, through long ripples
    float dep=-y/hz, far=1./(dep+.045);
    vec2 q=vec2((uv.x-.5)*uRes.z*far, far);
    vec4 a=N(vec2(q.x*2.2+T*.02,q.y*9.+T*.10)), b=N(vec2(q.x*7.-T*.03,q.y*26.+T*.18)), e=N(vec2(q.x*20.,q.y*70.+T*.25));
    float calm=smoothstep(.35,.7,N(vec2(uv.x*1.6+2.,far*.35+T*.006)).x)*mix(1.,1.25,uSun);
    float wy=((a.x-.5)*.55+(b.y-.5)*.30+(e.z-.5)*.15)*mix(.35,1.,calm);
    vec2 m=vec2(uv.x+(a.y-.5)*.010*(.3+dep), hz-y*(1.02)+wy*(.012+.15*dep)); m.y=hz+abs(m.y-hz);
    vec3 s=cubic(uSoft,m).rgb; s=mix(s,textureLod(uBloom,m,0.).rgb,.30)*mix(1.15,1.,uSun);
    vec4 g=ranges(m,hz,1.+2.5*dep); s=mix(s,g.rgb,g.a);
    float fr=mix(1.05,.62,pow(dep,.7));
    c=s*fr*vec3(.80,.95,1.)+vec3(.0008,.0022,.0036);
    c+=textureLod(uBloom,vec2(uv.x,hz+.25),0.).rgb*smoothstep(.60,.86,b.x)*.05*(1.-dep);
    c+=textureLod(uSoft,vec2(uv.x,hz+.08),0.).rgb*exp(-dep*26.)*.35;
  } else {
    c=cubic(uSoft,uv).rgb;
    if (uRes.w>.5&&uRes.w<1.5) {
      // stars too faint to be told apart, each pixel its own
      vec2 g=floor(gl_FragCoord.xy/max(1.,uTime.w*.8)); float n=h21(g); n=n*n; n*=n; n*=n; 
      float lm=dot(c,vec3(.3,.6,.1)); c*=1.+(n*2.6-.29)*smoothstep(.006,.05,lm);
    }
    c+=textureLod(uBloom,uv,0.).rgb*(uRes.w<.5?.55:.35);
    if (ground) { vec4 g=ranges(uv,hz,0.); if(uRes.w>.5) g.rgb*=.16; c=mix(c,g.rgb,g.a);
      // mist lying in the valley
      float mist=0.; if(uRes.w<.5&&abs(y)<.14) mist=exp(-abs(y)*30.)*(.4+.9*fbm(vec2(p.x*2.3+T*.008,y*16.),3));
      if (uRes.w<.5) c+=textureLod(uBloom,vec2(uv.x,hz+.22),0.).rgb*mist*.30; }
    else { vec4 g=textureLod(uBake,uv,0.); c=c*(1.-g.a)+g.rgb; 
      // the sun, just out behind the limb
      vec2 sp=p-vec2(.52,-.27)-normalize(vec2(-.74,.60))*.437; float sd=length(sp);
      c+=vec3(1.,.78,.52)*(.00055/(sd*sd+.00012)+.020*exp(-sd*7.)/(sd+.05))*.75;
      float an=atan(sp.y,sp.x); c+=vec3(1.,.80,.58)*pow(abs(cos(an*3.+.5)),1400.)*exp(-sd*13.)*1.1;
      c+=vec3(.5,.7,1.)*exp(-abs(sp.y)*300.)*exp(-abs(sp.x)*3.8)*.16; }
  }
  c+=vec3(.25,.45,.9)*exp(-dot((uv-uPtr.xy)*vec2(uRes.z,1.),(uv-uPtr.xy)*vec2(uRes.z,1.))*14.)*uPtr.z*.05;
  c*=1.-.45*dot(uv-.5,uv-.5);
  c=film(c*uPtr.w); c=pow(c,vec3(1./2.2));
  // grain: one value per device pixel, stronger in the mid tones, and enough to break any band
  float l=dot(c,vec3(.3,.6,.1)); float g=h21(gl_FragCoord.xy+fract(uTime.y*.618)*517.)+h21(gl_FragCoord.xy+fract(uTime.y*.381)*311.+71.)-1.;
  c+=g*(1.2+3.2*l*(1.-l)*2.)/255.;
  o=vec4(c,1.);
}`;

export const STAR_V = COMMON + `
in vec4 aStar; // xy place, z magnitude 0..1 rare=bright, w seed
uniform sampler2D uSoft, uLand; out vec3 vC; out vec2 vS;
vec3 kelvin(float t) { return t<.5 ? mix(vec3(1.,.50,.22),vec3(1.,.86,.70),t*2.) : mix(vec3(1.,.95,.90),vec3(.52,.68,1.),t*2.-1.); }
void main() {
  float T=uTime.x; vec2 uv=aStar.xy;
  // the whole sky turns, slowly, around a pole above the screen
  vec2 c=vec2(.5+.18/uRes.z*uRes.z, 1.25); vec2 d=(uv*1.9-.45-c)*vec2(uRes.z,1.); float a=uRes.w<.5?T*.0011:0.; d=mat2(cos(a),sin(a),-sin(a),cos(a))*d; uv=d/vec2(uRes.z,1.)+c;
  vec4 s=textureLod(uSoft,uv,0.); float lum=dot(s.rgb,vec3(.3,.5,.2));
  float m=aStar.z; float I=.06+pow(m,7.)*.50+pow(m,60.)*3.+pow(m,400.)*7.;
  // more of them in the galaxy, fewer behind its dust
  float keep=uRes.w>.5&&uRes.w<1.5? mix(.42,1.,smoothstep(.005,.10,lum)) : .55;
  if (fract(aStar.w*17.31)>keep && m<.93) I=0.;
  I*=mix(.12,1.,s.a); if (uRes.w<.5 && s.a<.5) I=0.;
  float hz=uTime.z; float y=uv.y-hz; vec4 h=textureLod(uLand,vec2(uv.x,.5),0.);
  if (uRes.w<1.5) { if (y<max(max(h.x,h.y),max(h.z,h.w))+.002) I=0.; I*=smoothstep(0.,.35,y)*.85+.15; }
  else { vec2 q=(uv-.5)*vec2(uRes.z,1.)-vec2(.52,-.27); if(length(q)<.437) I=0.; }
  I*=1.-.35*(.5+.5*sin(T*(1.5+3.*fract(aStar.w*7.7))+aStar.w*90.))*step(.5,m);
  vec3 k=kelvin(fract(aStar.w*5.13)); vC=mix(vec3(1.),k,.75)*I;
  float size=(2.2+2.6*pow(m,40.)+ (m>.997?22.:0.))*uTime.w; vS=vec2(size,m);
  gl_PointSize=I>0.?size:0.; gl_Position=vec4(uv*2.-1.,0.,1.);
}`;
export const STAR_F = `#version 300 es
precision highp float; in vec3 vC; in vec2 vS; out vec4 o; uniform vec4 uTime;
void main() { vec2 d=(gl_PointCoord-.5)*vS.x/uTime.w; float r2=dot(d,d); float s=exp(-r2*1.9);
  if (vS.y>.997) { float r=sqrt(r2); s+=.045*exp(-r*.55)+.10*exp(-abs(d.x)*3.2)*exp(-abs(d.y)*.55)*.6+.10*exp(-abs(d.y)*3.2)*exp(-abs(d.x)*.55)*.6; s*=smoothstep(12.,7.,r); }
  vec3 c=1.-exp(-vC*s*1.5); o=vec4(c,1.); }`;

export const BAKE = COMMON + `
uniform sampler2D uLand; uniform float uSun; out vec4 o;
vec4 land(float x) { return textureLod(uLand, vec2(x,.5), 0.); }
float relief(vec2 q) { vec2 w=fbm2(q*.55+3.,5)-.5; return ridged(q*vec2(1.,.62)+w*1.2,9)+.35*fbm(q*.5+w,5); }
// ---- a ringed giant and its thin air ----
vec4 planet(vec2 p, out vec3 glow) {
  vec2 c = vec2(.52,-.27); float R=.43; vec2 d=p-c; float r=length(d);
  vec3 L = normalize(vec3(-.74,.60,-.30));
  glow = vec3(0.); vec4 res = vec4(0.);
  float px = 1.2/uRes.y;
  vec2 n2=d/R; float z=sqrt(max(0.,1.-dot(n2,n2))); vec3 n=vec3(n2,z);
  float tilt=-.38; mat2 M=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt));
  float inside=smoothstep(px,-px,r-R);
  if (inside>0.) {
    vec2 m = M*n2; float lat = m.y*1.0+ .18*z; float lon = atan(m.x,z);
    vec2 q=vec2(lon*2.2,lat*7.); vec2 w=fbm2(q*vec2(1.6,1.)+3.,5)-.5;
    float b = fbm(vec2(lon*.8+w.x*.6,lat*6.5+w.y*.75),6); float f = fbm(vec2(lon*5.+w.x*3.,lat*30.+w.y*4.),4);
    vec3 a1=vec3(.62,.36,.22),a2=vec3(.90,.72,.52),a3=vec3(.32,.20,.24);
    vec3 alb=mix(a3,a1,smoothstep(.25,.5,b)); alb=mix(alb,a2,smoothstep(.45,.68,b)); alb*=.72+.56*f;
    float ndl=dot(n,L); float day=smoothstep(-.06,.75,ndl);
    vec3 col=alb*day*1.05; 
    col*=mix(vec3(1.),vec3(1.4,.62,.35),smoothstep(.40,.0,ndl)*.8);
    // shadow of the rings
    float fres=pow(1.-z,3.2);
    col+=vec3(.20,.46,1.)*fres*smoothstep(-.28,.5,ndl)*1.9;
    col+=vec3(.0012,.0018,.004)*(1.+z);
    res=vec4(col,inside);
  }
  float out_=max(r-R,0.); float side=dot(normalize(vec3(d,.0001)),normalize(vec3(L.xy,0.)));
  glow+=vec3(.16,.42,1.)*(exp(-out_*95.)*1.25+exp(-out_*20.)*.16)*smoothstep(-.35,.9,side)*(1.-inside);
  // rings
  vec2 e=M*d; float sq=.23; vec2 rr=vec2(e.x,e.y/sq); float rad=length(rr)/R;
  if (rad>1.25&&rad<2.45) {
    float aa=fwidth(rad)*1.; 
    float g=N(vec2(rad*26.,.5)).x*.5+N(vec2(rad*83.,4.5)).y*.32+N(vec2(rad*240.,9.5)).z*.18;
    float op=smoothstep(1.27,1.36,rad)*smoothstep(2.34,2.28,rad)*(.25+1.0*g);
    op*=1.-.93*smoothstep(.022,.012,abs(rad-1.98)); op*=mix(.35,1.,smoothstep(1.45,1.56,rad)); op=clamp(op,0.,.96);
    bool front = e.y<0.;
    // in the shadow of the planet
    vec2 s2=normalize(L.xy); vec2 pp=vec2(e.x,e.y/sq); vec2 ls=normalize(M*s2/vec2(1.,1.)); float along=dot(pp,ls); float across=abs(pp.x*ls.y-pp.y*ls.x);
    float sh=(along<0.)?smoothstep(R*1.0,R*.90,across):0.;
    vec3 rc=mix(vec3(.55,.42,.34),vec3(.95,.86,.74),g)*1.05*(1.-.965*sh);
    float vis=front?1.:(1.-inside);
    res.rgb=mix(res.rgb*(res.a>0.?1.:0.),rc,op*vis*(res.a>0.?1.:1.)); if(res.a<=0.) res.rgb=rc; res.a=max(res.a,op*vis);
  }
  return res; }

void main() {
  vec2 uv=gl_FragCoord.xy/uRes.xy;
  if (uRes.w>1.5) { vec2 p=(uv-.5)*vec2(uRes.z,1.); vec3 g; vec4 c=planet(p,g); o=vec4(c.rgb*c.a+g,c.a); return; }
  float y=uv.y*.30, px=.30/uRes.y; vec4 h=land(uv.x); vec4 b=vec4(0.);
  for (int i=0;i<3;i++) {
    float fi=float(i), top=h[i], cov=smoothstep(-px,px,top-y); if(cov<=0.) continue;
    float dep=top-y;
    // folds run down from the crest; light comes from the upper left
    vec2 q=vec2(uv.x*uRes.z*(6.5-fi*1.1)+dep*(1.2+fi), y*(8.5-fi*1.6)+top*2.)+fi*13.;
    float a=relief(q), l=relief(q+vec2(-.045,.030)); float lit=clamp(.50+(a-l)*4.2,.06,1.25);
    float fine=fbm(q*9.,5);
    float snow=smoothstep(.34,.60,a*.62+fine*.22+.16-dep*(1.9+fi*1.5))*(fi<1.5?1.:.4);
    float haze=(fi<.5?mix(.36,.80,uSun):fi<1.5?mix(.15,.55,uSun):mix(.03,.28,uSun))*mix(.55,1.,exp(-max(y,0.)*14.));
    b=mix(b,vec4(snow*.85,lit,haze,1.),cov);
  }
  b=mix(b,vec4(0.,.10,mix(0.,.10,uSun),1.),smoothstep(-px,px,h.w-y));
  o=vec4(b.rgb*b.a,b.a);
}`;
export const MIX = COMMON + `
uniform sampler2D uA, uB; uniform vec4 uP; out vec4 o;
void main() { ivec2 i=ivec2(gl_FragCoord.xy); o=mix(texelFetch(uA,i,0),texelFetch(uB,i,0),uP.x); }`;