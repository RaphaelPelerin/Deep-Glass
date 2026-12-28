var e=()=>({base:[1,1,1,1],metallic:1,roughness:1,emissive:[0,0,0],baseTex:-1,mrTex:-1,normalTex:-1,emissiveTex:-1,occlusionTex:-1,alphaMode:0,alphaCutoff:.5}),t=()=>({...e(),metallic:1,roughness:.12}),n=Math.PI*2;function r(e,n,r,i){return{positions:new Float32Array(e),normals:new Float32Array(n),uvs:r&&new Float32Array(r),colors:null,indices:i&&new Uint32Array(i),material:t()}}function i(e,t,n){let i=[],o=[],s=[],c=[];for(let r=0;r<=t;r++)for(let a=0;a<=e;a++){let c=n(a/e,r/t);i.push(c[0],c[1],c[2]),o.push(c[3],c[4],c[5]),s.push(a/e,r/t)}for(let n=0;n<t;n++)for(let t=0;t<e;t++){let r=n*(e+1)+t,i=r+e+1;c.push(r,r+1,i,r+1,i+1,i)}return a(r(i,o,s,c))}function a(e){let{positions:t,normals:n,indices:r}=e;if(!r)return e;for(let e=0;e<r.length;e+=3){let[i,a,o]=[r[e]*3,r[e+1]*3,r[e+2]*3],s=t[a]-t[i],c=t[a+1]-t[i+1],l=t[a+2]-t[i+2],u=t[o]-t[i],d=t[o+1]-t[i+1],f=t[o+2]-t[i+2],p=c*f-l*d,m=l*u-s*f,h=s*d-c*u;p*(n[i]+n[a]+n[o])+m*(n[i+1]+n[a+1]+n[o+1])+h*(n[i+2]+n[a+2]+n[o+2])<0&&(r[e+1]=o/3,r[e+2]=a/3)}return e}function o(e,t){let n=[],i=[],a=[0,1,2].map(t=>e.reduce((e,n)=>e+n[t],0)/e.length);for(let[r,o,s]of t){let[t,c,l]=[e[r],e[o],e[s]],u=[c[0]-t[0],c[1]-t[1],c[2]-t[2]],d=[l[0]-t[0],l[1]-t[1],l[2]-t[2]],f=[u[1]*d[2]-u[2]*d[1],u[2]*d[0]-u[0]*d[2],u[0]*d[1]-u[1]*d[0]],p=[0,1,2].map(e=>(t[e]+c[e]+l[e])/3-a[e]);f[0]*p[0]+f[1]*p[1]+f[2]*p[2]<0&&([o,s]=[s,o],[c,l]=[l,c],f=f.map(e=>-e));let m=Math.hypot(f[0],f[1],f[2])||1;for(let e of[t,c,l])n.push(e[0],e[1],e[2]),i.push(f[0]/m,f[1]/m,f[2]/m)}return r(n,i,null,null)}function s(e,t=96,r=64){return i(t,r,(t,r)=>{let i=t*n,a=r*Math.PI,o=Math.sin(a)*Math.cos(i),s=Math.cos(a),c=Math.sin(a)*Math.sin(i);return[o*e,s*e,c*e,o,s,c]})}function c(e,t,r){return i(r?32:128,r?12:48,(r,i)=>{let a=r*n,o=i*n,s=Math.cos(o)*Math.cos(a),c=Math.cos(o)*Math.sin(a),l=Math.sin(o);return[e*Math.cos(a)+t*s,e*Math.sin(a)+t*c,t*l,s,c,l]})}function l(e){let t=e=>{let t=.5*(2+Math.cos(3*e));return[t*Math.cos(2*e),t*Math.sin(2*e),.5*Math.sin(3*e)]},r=.26;return i(e?128:320,e?8:40,(e,i)=>{let a=e*n,o=t(a),s=t(a+.01),c=[s[0]-o[0],s[1]-o[1],s[2]-o[2]],l=[s[0]+o[0],s[1]+o[1],s[2]+o[2]],u=[c[1]*l[2]-c[2]*l[1],c[2]*l[0]-c[0]*l[2],c[0]*l[1]-c[1]*l[0]];l=[u[1]*c[2]-u[2]*c[1],u[2]*c[0]-u[0]*c[2],u[0]*c[1]-u[1]*c[0]];let d=Math.hypot(u[0],u[1],u[2]),f=Math.hypot(l[0],l[1],l[2]),p=-Math.cos(i*n),m=Math.sin(i*n),h=[0,1,2].map(e=>p*l[e]/f+m*u[e]/d);return[o[0]+r*h[0],o[1]+r*h[1],o[2]+r*h[2],h[0],h[1],h[2]]})}function u(){let e=[[0,1.05,0],[0,-.7,0]];for(let t=0;t<2;t++)for(let r=0;r<6;r++){let i=r/6*n+t*.08,a=.36+t*.02;e.push([Math.cos(i)*a,t?-.3:.42,Math.sin(i)*a])}let t=[];for(let e=0;e<6;e++){let n=(e+1)%6,[r,i,a,o]=[2+e,2+n,8+e,8+n];t.push([0,r,i],[r,a,i],[i,a,o],[1,o,a])}return o(e,t)}function d(){let e=(1+Math.sqrt(5))/2;return o([[-1,e,0],[1,e,0],[-1,-e,0],[1,-e,0],[0,-1,e],[0,1,e],[0,-1,-e],[0,1,-e],[e,0,-1],[e,0,1],[-e,0,-1],[-e,0,1]],[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]])}function f(){let e=[];for(let t=0;t<8;t++)e.push([t&1?.5:-.5,t&2?.5:-.5,t&4?.5:-.5]);return o(e,[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]].flatMap(([e,t,n,r])=>[[e,t,n],[e,n,r]]))}function p(e,t,r){return i(r?48:160,r?2:1,(r,i)=>{let a=r*n,o=e+(t-e)*i;return[Math.cos(a)*o,0,Math.sin(a)*o,0,1,0]})}function m(e){let t=[],n=[],i=[],a=[];for(let r of e){let e=t.length/3;if(t.push(...r.positions),n.push(...r.normals),r.uvs)i.push(...r.uvs);else for(let e=0;e<r.positions.length/3;e++)i.push(0,0);if(r.indices)for(let t of r.indices)a.push(t+e);else for(let t=0;t<r.positions.length/3;t++)a.push(t+e)}return r(t,n,i,a)}function h(e,t){let n=Math.cos(t),r=Math.sin(t);for(let t of[e.positions,e.normals])for(let e=0;e<t.length;e+=3){let i=t[e],a=t[e+1];t[e]=i*n-a*r,t[e+1]=i*r+a*n}return e}function g(e,t=!1){switch(e){case`knot`:return[l(t)];case`torus`:return[c(.36,.15,t)];case`crystal`:return[u()];case`gem`:return[d()];case`planet`:return[h(m([t?s(.42,20,12):s(.42),p(.56,.86,t)]),.38)];case`cube`:return[f()];default:return[t?s(.5,22,14):s(.5)]}}function _(e,t){let n=new Float32Array(e.length),r=t?t.length:e.length/3;for(let i=0;i<r;i+=3){let[r,a,o]=t?[t[i],t[i+1],t[i+2]]:[i,i+1,i+2],s=e,c=s[a*3]-s[r*3],l=s[a*3+1]-s[r*3+1],u=s[a*3+2]-s[r*3+2],d=s[o*3]-s[r*3],f=s[o*3+1]-s[r*3+1],p=s[o*3+2]-s[r*3+2],m=l*p-u*f,h=u*d-c*p,g=c*f-l*d;for(let e of[r,a,o])n[e*3]+=m,n[e*3+1]+=h,n[e*3+2]+=g}for(let e=0;e<n.length;e+=3){let t=Math.hypot(n[e],n[e+1],n[e+2])||1;n[e]/=t,n[e+1]/=t,n[e+2]/=t}return n}function v(e){let t=[1/0,1/0,1/0],n=[-1/0,-1/0,-1/0];for(let r of e){let e=r.positions;for(let r=0;r<e.length;r+=3)for(let i=0;i<3;i++)e[r+i]<t[i]&&(t[i]=e[r+i]),e[r+i]>n[i]&&(n[i]=e[r+i])}if(!isFinite(t[0]))return;let r=[0,1,2].map(e=>(t[e]+n[e])/2),i=1/(Math.max(n[0]-t[0],n[1]-t[1],n[2]-t[2])||1);for(let t of e){let e=t.positions;for(let t=0;t<e.length;t+=3)for(let n=0;n<3;n++)e[t+n]=(e[t+n]-r[n])*i}}function y(e){let t=e.indices?e.indices.length:e.positions.length/3,n=t=>e.indices?e.indices[t]:t,r=(e,r)=>{let i=new Float32Array(t*r);for(let a=0;a<t;a++){let t=n(a);for(let n=0;n<r;n++)i[a*r+n]=e[t*r+n]}return i},i=new Float32Array(t*3);for(let e=0;e<t;e++)i[e*3+e%3]=1;return{positions:r(e.positions,3),normals:r(e.normals,3),uvs:e.uvs&&r(e.uvs,2),colors:e.colors&&r(e.colors,4),bary:i,count:t}}var b=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);function x(e,t,n,r){let i=1/Math.tan(e/2),a=1/(n-r),o=new Float32Array(16);return o[0]=i/t,o[5]=i,o[10]=(r+n)*a,o[11]=-1,o[14]=2*r*n*a,o}function S(e,t){let n=new Float32Array(16);for(let r=0;r<4;r++)for(let i=0;i<4;i++){let a=0;for(let n=0;n<4;n++)a+=e[n*4+i]*t[r*4+n];n[r*4+i]=a}return n}function C(e,t,n){let[r,i,a,o]=e,s=r+r,c=i+i,l=a+a,u=r*s,d=r*c,f=r*l,p=i*c,m=i*l,h=a*l,g=o*s,_=o*c,v=o*l;return new Float32Array([(1-(p+h))*n[0],(d+v)*n[0],(f-_)*n[0],0,(d-v)*n[1],(1-(u+h))*n[1],(m+g)*n[1],0,(f+_)*n[2],(m-g)*n[2],(1-(u+p))*n[2],0,t[0],t[1],t[2],1])}function w(e){let[t,n,r,,i,a,o,,s,c,l]=e,u=a*l-o*c,d=-(i*l-o*s),f=i*c-a*s,p=1/(t*u+n*d+r*f||1);return new Float32Array([u*p,d*p,f*p,-(n*l-r*c)*p,(t*l-r*s)*p,-(t*c-n*s)*p,(n*o-r*a)*p,-(t*o-r*i)*p,(t*a-n*i)*p])}function T(e,t){let[n,r,i,a]=e,[o,s,c,l]=t;return[a*o+n*l+r*c-i*s,a*s-n*c+r*l+i*o,a*c+n*s-r*o+i*l,a*l-n*o-r*s-i*c]}function E(e){let t=Math.hypot(e[0],e[1],e[2],e[3])||1;return[e[0]/t,e[1]/t,e[2]/t,e[3]/t]}function D(e,t){let n=Math.sin(t/2);return[e[0]*n,e[1]*n,e[2]*n,Math.cos(t/2)]}function O(e,t,n){return T(D([0,0,1],n),T(D([0,1,0],t),D([1,0,0],e)))}function k(e,t,n){let r=Math.hypot(t[0],t[1],t[2]);return r<1e-6?e:E(T(D([t[0]/r,t[1]/r,t[2]/r],r*n),e))}var A={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16},j={5120:[1,(e,t)=>e.getInt8(t),127],5121:[1,(e,t)=>e.getUint8(t),255],5122:[2,(e,t)=>e.getInt16(t,!0),32767],5123:[2,(e,t)=>e.getUint16(t,!0),65535],5125:[4,(e,t)=>e.getUint32(t,!0),1],5126:[4,(e,t)=>e.getFloat32(t,!0),1]},M=[`KHR_materials_emissive_strength`,`KHR_texture_transform`,`KHR_materials_unlit`];function N(e,t,n,r){let i=e.accessors?.[n];if(!i)throw Error(`invalid glTF: accessor ${n} is missing`);let a=A[i.type]??1,o=new r(i.count*a),s=j[i.componentType];if(i.bufferView===void 0||!s)return o;let[c,l,u]=s,d=e.bufferViews?.[i.bufferView],f=d&&t[d.buffer];if(!f)throw Error(`invalid glTF: no data for accessor ${n}`);let p=new DataView(f),m=d.byteStride||a*c,h=(d.byteOffset??0)+(i.byteOffset??0),g=i.normalized&&o instanceof Float32Array?u:1;for(let e=0;e<i.count;e++){let t=h+e*m;for(let n=0;n<a;n++){let r=l(p,t+n*c);o[e*a+n]=g===1?r:Math.max(r/g,-1)}}return o}function P(t,n){let r=e(),i=n===void 0?null:t.materials?.[n];if(!i)return r;let a=i.pbrMetallicRoughness??{},o=e=>{let n=e&&t.textures?.[e.index],r=n?.source??n?.extensions?.EXT_texture_webp?.source;return typeof r==`number`?r:-1};if(a.baseColorFactor){let[e,t,n,i]=a.baseColorFactor;r.base=[e,t,n,i]}r.metallic=a.metallicFactor??1,r.roughness=a.roughnessFactor??1;let s=i.extensions?.KHR_materials_emissive_strength?.emissiveStrength??1,[c,l,u]=i.emissiveFactor??[0,0,0];return r.emissive=[c*s,l*s,u*s],r.baseTex=o(a.baseColorTexture),r.mrTex=o(a.metallicRoughnessTexture),r.normalTex=o(i.normalTexture),r.emissiveTex=o(i.emissiveTexture),r.occlusionTex=o(i.occlusionTexture),r.emissiveTex>=0&&r.emissive.every(e=>e===0)&&(r.emissive=[s,s,s]),r.alphaMode=i.alphaMode===`MASK`?1:i.alphaMode===`BLEND`?2:0,r.alphaCutoff=i.alphaCutoff??.5,i.extensions?.KHR_materials_unlit&&(r.metallic=0,r.roughness=1),r}function F(t,n,r,i){if((r.mode??4)!==4||r.attributes?.POSITION===void 0)return null;let a=r.attributes,o=N(t,n,a.POSITION,Float32Array),s=r.indices===void 0?null:N(t,n,r.indices,Uint32Array),c=a.NORMAL===void 0?null:N(t,n,a.NORMAL,Float32Array),l=a.TEXCOORD_0===void 0?null:N(t,n,a.TEXCOORD_0,Float32Array),u=null;if(a.COLOR_0!==void 0){let e=N(t,n,a.COLOR_0,Float32Array),r=A[t.accessors[a.COLOR_0].type];u=new Float32Array(e.length/r*4).fill(1);for(let t=0;t<e.length/r;t++)for(let n=0;n<r;n++)u[t*4+n]=e[t*r+n]}let d=i;for(let e=0;e<o.length;e+=3){let[t,n,r]=[o[e],o[e+1],o[e+2]];o[e]=d[0]*t+d[4]*n+d[8]*r+d[12],o[e+1]=d[1]*t+d[5]*n+d[9]*r+d[13],o[e+2]=d[2]*t+d[6]*n+d[10]*r+d[14]}let f=w(d);if(f[0]*(f[4]*f[8]-f[5]*f[7])-f[3]*(f[1]*f[8]-f[2]*f[7])+f[6]*(f[1]*f[5]-f[2]*f[4])<0){s??=Uint32Array.from({length:o.length/3},(e,t)=>t);for(let e=0;e+2<s.length;e+=3)[s[e+1],s[e+2]]=[s[e+2],s[e+1]]}if(c)for(let e=0;e<c.length;e+=3){let[t,n,r]=[c[e],c[e+1],c[e+2]],i=f[0]*t+f[3]*n+f[6]*r,a=f[1]*t+f[4]*n+f[7]*r,o=f[2]*t+f[5]*n+f[8]*r,s=Math.hypot(i,a,o)||1;c[e]=i/s,c[e+1]=a/s,c[e+2]=o/s}else{let n=y({positions:o,normals:o,uvs:l,colors:u,indices:s,material:e()});return{positions:n.positions,normals:_(n.positions,null),uvs:n.uvs,colors:n.colors,indices:null,material:P(t,r.material)}}return{positions:o,normals:c,uvs:l,colors:u,indices:s,material:P(t,r.material)}}function I(e){return e.matrix?Float32Array.from(e.matrix):C(e.rotation??[0,0,0,1],e.translation??[0,0,0],e.scale??[1,1,1])}function L(e){let t=e.gltf,n=(t.extensionsRequired??[]).filter(e=>!M.includes(e));if(n.length)throw Error(`unsupported glTF extension ${n.join(`, `)} (export without compression)`);let r=[],i=(n,a,o)=>{let s=t.nodes?.[n];if(!s||o>64)return;let c=S(a,I(s));for(let n of t.meshes?.[s.mesh]?.primitives??[]){let i=F(t,e.buffers,n,c);i&&r.push(i)}for(let e of s.children??[])i(e,c,o+1)},a=t.scenes?.[t.scene??0];if(a)for(let e of a.nodes??[])i(e,b(),0);else for(let n of t.meshes??[])for(let i of n.primitives??[]){let n=F(t,e.buffers,i,b());n&&r.push(n)}if(!r.length)throw Error(`no triangles in this glTF file`);return v(r),r}var R=`
float hash3(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
`,z=`#version 300 es
precision highp float;
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in vec4 aColor;
layout(location = 4) in vec3 aBary;

uniform mat4 uProj;
uniform mat4 uModel;
uniform mat3 uNormalMat;
uniform vec4 uScreen;      // width, height, time, clock
uniform vec4 uRipples[4];  // x, y (0..1, y up), start, strength
uniform vec4 uFx;          // appear, morph, react, glitch

out vec3 vPos;
out vec3 vNormal;
out vec2 vUv;
out vec4 vColor;
out vec3 vBary;
out vec3 vObj;
${R}
// liquid surface: the mesh breathes along its normals
vec3 morph(vec3 p, vec3 n) {
  float t = uScreen.z;
  float k = noise3(p * 2.4 + vec3(0.0, t * 0.5, t * 0.3)) * 0.65 + noise3(p * 5.1 - t * 0.4) * 0.35;
  return p + n * (k - 0.45) * 0.3 * uFx.y;
}

void main() {
  vec3 p = aPos;
  vec3 n = aNormal;
  if (uFx.y > 0.0) {
    vec3 q = morph(p, n);
    // normal of the moved surface, from two neighbours
    vec3 t = normalize(abs(n.y) < 0.99 ? cross(n, vec3(0.0, 1.0, 0.0)) : cross(n, vec3(1.0, 0.0, 0.0)));
    vec3 b = cross(n, t);
    vec3 n2 = cross(morph(p + t * 0.01, n) - q, morph(p + b * 0.01, n) - q);
    n = length(n2) > 0.0 ? normalize(n2) : n;
    p = q;
  }

  // shockwaves from the sky: a bulge rides the ring across the model
  vec4 clip = uProj * (uModel * vec4(p, 1.0));
  float aspect = uScreen.x / uScreen.y;
  vec2 sp = clip.xy / clip.w * 0.5 * vec2(aspect, 1.0);
  float push = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 rp = uRipples[i];
    float age = uScreen.w - rp.z;
    if (rp.w > 0.0 && age > 0.0 && age < 3.0) {
      float w = length(sp - (rp.xy - 0.5) * vec2(aspect, 1.0)) - age * 0.85;
      push += exp(-w * w * 90.0) * (1.0 - age / 3.0) * rp.w;
    }
  }
  p += n * push * 0.08 * uFx.z;

  // hologram: slices jump sideways now and then
  if (uFx.w > 0.0) {
    float slice = floor(p.y * 22.0);
    float tick = floor(uScreen.w * 14.0);
    float g = step(0.94 - uFx.w * 0.2, hash3(vec3(slice, tick, 1.0)));
    p.x += g * (hash3(vec3(slice, tick, 7.0)) - 0.5) * 0.12 * uFx.w;
  }

  vec4 view = uModel * vec4(p, 1.0);
  vPos = view.xyz;
  vNormal = uNormalMat * n;
  vUv = aUv;
  vColor = aColor;
  vBary = aBary;
  vObj = aPos;
  gl_Position = uProj * view;
}
`,B=`#version 300 es
precision highp float;
in vec3 vPos;
in vec3 vNormal;
in vec2 vUv;
in vec4 vColor;
in vec3 vBary;
in vec3 vObj;
out vec4 outColor;

uniform vec4 uScreen;      // width, height, time, clock
uniform vec4 uRipples[4];
uniform vec4 uLights;      // sweep start, dark mix, roaming light, rim lights
uniform vec4 uMat;         // material, metallic, roughness, opacity
uniform vec4 uBase;        // base color (decoded), alpha
uniform vec4 uEmissive;    // emissive (decoded), alpha cutoff (< 0: none)
uniform vec4 uFx;          // appear, morph, react, glitch
uniform vec4 uTex;         // has base color, metal-rough, normal, emissive maps
uniform float uHasOcc;
uniform vec3 uLightPos;    // roaming light, view space
uniform vec3 uBg;
uniform vec3 uNeb0;
uniform vec3 uNeb1;
uniform vec3 uNeb2;
uniform vec3 uNeb3;
uniform vec3 uAur0;
uniform vec3 uAur1;
uniform vec3 uGlow;
uniform sampler2D uBackdrop;
uniform sampler2D uBaseTex;
uniform sampler2D uMrTex;
uniform sampler2D uNormalTex;
uniform sampler2D uEmissiveTex;
uniform sampler2D uOccTex;
${R}
float fbm3(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise3(p);
    p = p * 2.03 + vec3(3.1, 1.7, 4.3);
    a *= 0.5;
  }
  return v;
}

/** the sky behind the model, blurred by roughness (the frame is stored top row first) */
vec3 backdrop(vec2 uv, float lod) {
  uv = clamp(uv, 0.002, 0.998);
  vec3 c = textureLod(uBackdrop, vec2(uv.x, 1.0 - uv.y), lod).rgb;
  return c * c;
}

/** what a mirror sees: the sky around, plus soft studio lights tinted by the palette */
vec3 env(vec3 r, float rough) {
  float t = uScreen.z;
  vec2 uv = gl_FragCoord.xy / uScreen.xy + r.xy * 0.22;
  vec3 c = backdrop(uv, 1.0 + rough * 6.0) * mix(0.9, 1.5, uLights.y);
  float up = r.y * 0.5 + 0.5;
  c += mix(uNeb0, uNeb2, smoothstep(0.15, 0.95, up)) * 0.22;
  // a dark floor below the horizon gives metals their contrast
  c *= mix(0.25, 1.0, smoothstep(-0.55, 0.05, r.y));
  float soft = mix(1.0, 0.35, rough);
  float top = smoothstep(0.7, 0.7 + 0.12 / soft, r.y);
  float ang = atan(r.x, -r.z);
  float horizon = exp(-pow((r.y - 0.02) * 14.0 * soft, 2.0)) * (0.5 + 0.5 * sin(ang * 3.0 + t * 0.25));
  float left = smoothstep(-0.72, -0.86, r.x) * smoothstep(-0.1, 0.3, r.y);
  float right = smoothstep(0.72, 0.86, r.x) * smoothstep(0.5, 0.0, r.y);
  c += mix(uGlow, vec3(1.0), 0.5) * top * 1.7 * soft;
  c += mix(uAur0, uAur1, 0.5 + 0.5 * sin(ang * 2.0 - t * 0.2)) * horizon * 1.5;
  c += (uAur0 * left + uAur1 * right) * 1.4 * soft;
  return c;
}

vec3 brdf(vec3 N, vec3 V, vec3 L, vec3 albedo, float metal, float rough, vec3 f0) {
  float NoL = dot(N, L);
  if (NoL <= 0.0) return vec3(0.0);
  vec3 H = normalize(L + V);
  float NoH = max(dot(N, H), 0.0);
  float VoH = max(dot(V, H), 0.0);
  float NoV = max(dot(N, V), 1e-3);
  float a = rough * rough;
  float a2 = a * a;
  float d = NoH * NoH * (a2 - 1.0) + 1.0;
  float D = a2 / (3.14159 * d * d);
  float k = a * 0.5 + 0.0001;
  float G = 0.25 / ((NoV * (1.0 - k) + k) * (NoL * (1.0 - k) + k));
  vec3 F = f0 + (1.0 - f0) * pow(1.0 - VoH, 5.0);
  return ((1.0 - F) * (1.0 - metal) * albedo / 3.14159 + F * min(D * G, 60.0)) * NoL;
}

/** the roaming light, two aurora rim lights behind, a soft key from above, and a rim glow */
vec3 lights(vec3 N, vec3 V, vec3 albedo, float metal, float rough, vec3 f0) {
  vec3 toL = uLightPos - vPos;
  float d2 = dot(toL, toL);
  vec3 c = brdf(N, V, toL * inversesqrt(d2), albedo, metal, rough, f0) * uGlow * uLights.z * 10.0 / (1.0 + d2 * 0.35);
  c += brdf(N, V, normalize(vec3(-0.8, 0.35, -0.5)), albedo, metal, rough, f0) * uAur0 * uLights.w * 2.2;
  c += brdf(N, V, normalize(vec3(0.85, 0.5, -0.35)), albedo, metal, rough, f0) * uAur1 * uLights.w * 2.2;
  c += brdf(N, V, normalize(vec3(0.2, 1.0, 0.45)), albedo, metal, rough, f0) * mix(uNeb2, vec3(1.0), 0.3) * 0.9;
  float rim = pow(1.0 - max(dot(N, V), 0.0), 4.0);
  c += mix(uAur0, uAur1, N.x * 0.5 + 0.5) * rim * uLights.w * 0.8;
  return c;
}

/** normal maps without tangents: the frame comes from screen-space derivatives */
vec3 perturb(vec3 N, vec3 p, vec2 uv, vec3 m) {
  vec3 dp1 = dFdx(p);
  vec3 dp2 = dFdy(p);
  vec2 duv1 = dFdx(uv);
  vec2 duv2 = dFdy(uv);
  vec3 dp2perp = cross(dp2, N);
  vec3 dp1perp = cross(N, dp1);
  vec3 T = dp2perp * duv1.x + dp1perp * duv2.x;
  vec3 B = dp2perp * duv1.y + dp1perp * duv2.y;
  float inv = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-12));
  return normalize(mat3(T * inv, B * inv, N) * (m * 2.0 - 1.0));
}

void main() {
  float t = uScreen.z;
  float clock = uScreen.w;
  vec2 suv = gl_FragCoord.xy / uScreen.xy;
  float aspect = uScreen.x / uScreen.y;
  int mode = int(uMat.x + 0.5);

  // materialize: a noise front builds the model, with a burning edge
  float dn = noise3(vObj * 6.0) * 0.7 + noise3(vObj * 15.0) * 0.3;
  float ap = uFx.x * 1.3 - 0.15;
  if (dn > ap) discard;
  float edge = uFx.x < 1.0 ? 1.0 - smoothstep(0.0, 0.06, ap - dn) : 0.0;

  vec3 N = normalize(vNormal);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(-vPos);

  vec4 base = uBase * vColor;
  if (uTex.x > 0.5) {
    vec4 tb = texture(uBaseTex, vUv);
    base *= vec4(tb.rgb * tb.rgb, tb.a);
  }
  if (uEmissive.w >= 0.0 && base.a < uEmissive.w) discard;
  if (uTex.z > 0.5) N = perturb(N, vPos, vUv, texture(uNormalTex, vUv).xyz);
  float NoV = clamp(dot(N, V), 0.0, 1.0);
  float fres = pow(1.0 - NoV, 5.0);
  vec3 R = reflect(-V, N);

  vec3 col;
  float alpha = base.a;
  bool emissive = false;

  if (mode == 2) {
    // glass: the sky behind, bent per channel (dispersion), and reflections on top
    vec3 tr = refract(-V, N, 0.67);
    vec2 off = tr.xy * (0.05 + 0.12 * (1.0 - NoV));
    vec3 refr = vec3(
      backdrop(suv + off * 0.82, 0.6).r,
      backdrop(suv + off, 0.6).g,
      backdrop(suv + off * 1.18, 0.6).b);
    float F = 0.04 + 0.96 * fres;
    col = refr * base.rgb * mix(1.15, 1.6, uLights.y) * (1.0 - F) + env(R, 0.04) * F;
    col += lights(N, V, vec3(0.0), 0.0, 0.05, vec3(0.04));
    col += base.rgb * mix(uAur0, uAur1, N.y * 0.5 + 0.5) * pow(1.0 - NoV, 2.0) * 0.6;
    alpha = 1.0;
  } else if (mode == 3) {
    // hologram: fresnel shell, scanlines, a scanning band and some flicker
    vec3 hc = uBase.r < 0.0 ? mix(uAur0, uAur1, smoothstep(-0.5, 0.5, vObj.y)) : base.rgb;
    float rim = pow(1.0 - NoV, 3.0);
    float lines = smoothstep(0.35, 0.95, 0.5 + 0.5 * sin(gl_FragCoord.y * 0.85 - t * 10.0));
    float band = pow(0.5 + 0.5 * sin(suv.y * 7.0 - t * 2.2), 16.0);
    float flick = 0.82 + 0.18 * hash3(vec3(floor(clock * 24.0), 0.0, 3.0));
    col = hc * (0.03 + rim * 1.7 + lines * rim * 0.5 + lines * 0.05 + band * 0.45) * flick * (gl_FrontFacing ? 1.0 : 0.35);
    alpha = clamp(0.02 + rim * 0.3, 0.0, 0.5);
    emissive = true;
  } else if (mode == 5) {
    // neon wireframe: glowing edges, brighter corners, a faint fill
    float e = min(min(vBary.x, vBary.y), vBary.z);
    float fw = max(fwidth(e), 1e-4);
    float line = 1.0 - smoothstep(fw * 0.5, fw * 1.7, e);
    float corner = smoothstep(0.9, 1.0, max(max(vBary.x, vBary.y), vBary.z));
    float face = gl_FrontFacing ? 1.0 : 0.4;
    col = base.rgb * (line * 2.3 + corner * 2.2 + 0.04 + pow(1.0 - NoV, 3.0) * 0.3) * face;
    alpha = clamp(line * 0.85 + 0.07, 0.0, 1.0);
    emissive = true;
  } else if (mode == 6) {
    // nebula: the sky's own clouds, folded inside the model, under a glossy coat
    vec3 p = vObj * 2.3;
    vec3 q = vec3(fbm3(p + vec3(0.0, t * 0.07, 0.0)), fbm3(p + vec3(5.2, 1.3, -t * 0.05)), fbm3(p + vec3(1.7, 9.2, 4.1)));
    float n = fbm3(p + 2.6 * q);
    vec3 nc = mix(uNeb0, uNeb1, clamp(q.x * 1.7 - 0.2, 0.0, 1.0));
    nc = mix(nc, uNeb2, clamp(n * n * 2.0, 0.0, 1.0));
    nc = mix(nc, uNeb3, clamp(q.z * q.z * q.z * 2.2, 0.0, 1.0) * 0.6);
    float dens = smoothstep(0.28, 0.85, n);
    // the palette is dark on purpose (it is a background): lift it, inside the model it glows
    nc = mix(nc, sqrt(nc), 0.45);
    col = nc * base.rgb * (0.05 + dens * dens * 2.4);
    // stars: one point in a few cells of a 3D grid, where the surface passes close to it
    vec3 sp3 = vObj * 26.0;
    vec3 cell = floor(sp3);
    vec3 at = vec3(hash3(cell + 1.0), hash3(cell + 2.0), hash3(cell + 5.0)) * 0.6 + 0.2;
    float star = step(0.9, hash3(cell)) * smoothstep(0.16, 0.0, length(fract(sp3) - at));
    col += star * (0.6 + 0.4 * sin(t * 3.0 + hash3(cell + 3.0) * 30.0)) * 3.0 * (1.0 - dens);
    float F = 0.04 + 0.96 * fres;
    col = col * (1.0 - F) + env(R, 0.06) * F;
    col += lights(N, V, vec3(0.0), 0.0, 0.07, vec3(0.04));
    alpha = 1.0;
  } else {
    // physically based: the file's materials, chrome, or a thin-film coat
    float metal = uMat.y;
    float rough = uMat.z;
    if (uTex.y > 0.5) {
      vec4 mr = texture(uMrTex, vUv);
      rough *= mr.g;
      metal *= mr.b;
    }
    rough = clamp(rough, 0.03, 1.0);
    vec3 albedo = base.rgb;
    vec3 f0 = mix(vec3(0.04), albedo, metal);
    if (mode == 4) {
      float th = noise3(vObj * 3.0 + t * 0.08);
      vec3 film = 0.5 + 0.5 * cos(6.2832 * (NoV * 1.5 + th * 0.9 + vec3(0.0, 0.33, 0.67)));
      f0 = mix(f0, film * film, 0.92);
    }
    vec3 F = f0 + (max(vec3(1.0 - rough), f0) - f0) * fres;
    vec3 kd = (1.0 - F) * (1.0 - metal) * albedo;
    vec3 amb = mix(uNeb0, uNeb2, N.y * 0.5 + 0.5) * 0.7 + uBg * 0.4;
    float occ = uHasOcc > 0.5 ? texture(uOccTex, vUv).r : 1.0;
    col = (kd * amb + env(R, rough) * F) * occ;
    col += lights(N, V, albedo, metal, rough, f0);
    vec3 em = uEmissive.rgb;
    if (uTex.w > 0.5) {
      vec3 te = texture(uEmissiveTex, vUv).rgb;
      em *= te * te;
    }
    col += em;
  }

  // the sky's events light the model too: shockwave rings, light sweeps
  vec2 sp = (suv - 0.5) * vec2(aspect, 1.0);
  float ring = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 rp = uRipples[i];
    float age = clock - rp.z;
    if (rp.w > 0.0 && age > 0.0 && age < 3.0) {
      float w = length(sp - (rp.xy - 0.5) * vec2(aspect, 1.0)) - age * 0.85;
      ring += exp(-w * w * 380.0) * (1.0 - age / 3.0) * rp.w;
    }
  }
  float sweep = 0.0;
  float pa = clock - uLights.x;
  if (uLights.x > 0.0 && pa > 0.0 && pa < 1.6) {
    float x = suv.x + (suv.y - 0.5) * 0.35;
    sweep = exp(-pow((x - (pa * 1.1 - 0.2)) * 7.0, 2.0)) * (1.0 - pa / 1.6);
  }
  col += uGlow * (ring * 3.5 * (0.5 + uFx.z) + sweep * 2.0 + edge * 7.0);

  float o = uMat.w;
  if (emissive) {
    // premultiplied, with light beyond the coverage: adds up like light
    outColor = vec4(col * o, max(alpha, edge) * o);
  } else {
    outColor = vec4(col * alpha * o, alpha * o);
  }
}
`,V=`#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`,H=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTex;
uniform vec2 uTexel;
void main() {
  vec3 c = texture(uTex, vUv + uTexel * vec2(-1.0, -1.0)).rgb
    + texture(uTex, vUv + uTexel * vec2(1.0, -1.0)).rgb
    + texture(uTex, vUv + uTexel * vec2(-1.0, 1.0)).rgb
    + texture(uTex, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  c *= 0.25;
  float l = max(c.r, max(c.g, c.b));
  outColor = vec4(c * smoothstep(0.8, 2.2, l), 1.0);
}
`,U=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTex;
uniform vec2 uDir;
void main() {
  vec3 c = texture(uTex, vUv).rgb * 0.227027;
  c += (texture(uTex, vUv + uDir * 1.3846).rgb + texture(uTex, vUv - uDir * 1.3846).rgb) * 0.316216;
  c += (texture(uTex, vUv + uDir * 3.2308).rgb + texture(uTex, vUv - uDir * 3.2308).rgb) * 0.070270;
  outColor = vec4(c, 1.0);
}
`,W=`#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uScene;
uniform sampler2D uBloom;
uniform sampler2D uBloomWide;
uniform vec4 uPost;   // bloom, shafts, exposure
uniform vec2 uLight;  // roaming light, uv
void main() {
  vec4 s = texture(uScene, vUv);
  vec3 b = texture(uBloom, vUv).rgb + texture(uBloomWide, vUv).rgb * 1.6;
  vec3 shafts = vec3(0.0);
  if (uPost.y > 0.0) {
    vec2 dir = (vUv - uLight) * (0.6 / 32.0);
    vec2 p = vUv;
    float w = 1.0;
    for (int i = 0; i < 32; i++) {
      p -= dir;
      shafts += texture(uBloomWide, p).rgb * w;
      w *= 0.92;
    }
    shafts *= 0.065;
  }
  vec3 c = s.rgb + b * uPost.x + shafts * uPost.y;
  c = vec3(1.0) - exp(-c * uPost.z);
  outColor = vec4(sqrt(c), s.a);
}
`,G=30*Math.PI/180,K=Math.tan(G/2),q=8,J=5.4,Y=1.8,X=.8,Z={auto:0,chrome:1,glass:2,hologram:3,iridescent:4,wire:5,nebula:6},Q=e=>[e[0]*e[0],e[1]*e[1],e[2]*e[2]];function $(e,t,n){try{return e.getContext(t,n)}catch{return null}}var ee=class{canvas;emit;gl=null;off=null;view=null;scene;bright;blur;composite;white=null;sky=null;empty=null;hdr=!1;parallel=null;linked=!1;targets=null;failed=!1;assets=new Map;instances=[];leaving=[];seen=new Map;w=1;h=1;dpr=1;last=NaN;drawn=!1;onChange;constructor(e,t){this.canvas=e,this.emit=t,this.init()||this.fail(`WebGL 2 is not available for the 3D layer`)}get active(){return!this.failed&&[...this.instances,...this.leaving].some(e=>e.appear>0||e.cfg.reveal>0)}fail(e){this.failed=!0,this.gl=null,this.emit({type:`modelError`,key:`*`,message:e})}init(){let e={alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!1},t=null;if(typeof OffscreenCanvas<`u`){let n=new OffscreenCanvas(1,1);t=$(n,`webgl2`,e);let r=t?$(this.canvas,`bitmaprenderer`):null;t&&r?(this.off=n,this.view=r):t=null}if(t??=$(this.canvas,`webgl2`,e),!t)return!1;let n=this.off??this.canvas;return n.addEventListener(`webglcontextlost`,e=>{e.preventDefault(),this.gl=null}),n.addEventListener(`webglcontextrestored`,()=>{this.gl=t,this.targets=null;for(let e of this.assets.values())if(!(typeof e!=`object`||e instanceof Error)){e.textures=null;for(let t of[...e.prims,...e.lowPoly??[]])t.geo=t.wire=null}this.setup()||this.fail(`the 3D layer could not restart`)}),this.gl=t,this.setup()}program(e,t){let n=this.gl,r=(e,t)=>{let r=n.createShader(e);return n.shaderSource(r,t),n.compileShader(r),r},i=n.createProgram(),a=[r(n.VERTEX_SHADER,e),r(n.FRAGMENT_SHADER,t)];for(let e of a)n.attachShader(i,e);n.linkProgram(i);let o=new Map;return{p:i,shaders:a,u:e=>(o.has(e)||o.set(e,n.getUniformLocation(i,e)),o.get(e))}}compiled(){if(this.linked)return!0;let e=this.gl,t=[this.scene,this.bright,this.blur,this.composite],n=this.parallel;if(n&&!t.every(({p:t})=>e.getProgramParameter(t,n.COMPLETION_STATUS_KHR)))return!1;for(let{p:n,shaders:r}of t){if(e.getProgramParameter(n,e.LINK_STATUS)||e.isContextLost())continue;let t=r.map(t=>e.getShaderInfoLog(t)).join(`
`)||e.getProgramInfoLog(n);return console.warn(`[deep-sky]`,t),this.fail(`the 3D shaders did not compile`),!1}return e.useProgram(this.scene.p),[`uBackdrop`,`uBaseTex`,`uMrTex`,`uNormalTex`,`uEmissiveTex`,`uOccTex`].forEach((t,n)=>e.uniform1i(this.scene.u(t),n)),e.useProgram(this.composite.p),[`uScene`,`uBloom`,`uBloomWide`].forEach((t,n)=>e.uniform1i(this.composite.u(t),n)),this.linked=!0,!0}setup(){let e=this.gl;this.parallel=e.getExtension(`KHR_parallel_shader_compile`),this.linked=!1,this.scene=this.program(z,B),this.bright=this.program(V,H),this.blur=this.program(V,U),this.composite=this.program(V,W);let t=t=>{let n=e.createTexture();return e.bindTexture(e.TEXTURE_2D,n),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(t)),n};return this.white=t([255,255,255,255]),this.sky=t([8,10,24,255]),this.empty=e.createVertexArray(),this.hdr=!!(e.getExtension(`EXT_color_buffer_float`)??e.getExtension(`EXT_color_buffer_half_float`)),!0}place(e){this.instances.forEach((t,n)=>{e[n]?.key===t.cfg.key&&(t.cfg=e[n])})}configure(e){let t=this.instances;this.instances=e.map((e,n)=>{let r=t[n];return r&&r.cfg.key===e.key?(r.cfg=e,t[n]=null,r):{cfg:e,q:[0,0,0,1],w:[0,0,0],yaw:0,pitch:0,pop:0,popV:0,appear:0,phase:Math.random()*10,hits:[]}});for(let e of t)e&&e.appear>0&&this.leaving.push({...e,cfg:{...e.cfg,reveal:0}});for(let{key:t}of e){if(!t.startsWith(`shape:`)||this.assets.has(t))continue;let e=g(t.slice(6));v(e),this.assets.set(t,{prims:e.map(e=>({mesh:e,geo:null,wire:null})),images:[],textures:null,shape:t.slice(6),lowPoly:null})}this.warm()}mode(e,t){return e.cfg.material===Z.auto&&t.shape?Z.chrome:e.cfg.material}prims(e,t){if(t!==Z.wire||!e.shape)return e.prims;if(!e.lowPoly){let t=g(e.shape,!0);v(t),e.lowPoly=t.map(e=>({mesh:e,geo:null,wire:null}))}return e.lowPoly}warm(){if(this.gl){this.parallel||this.compiled();for(let e of this.instances){let t=this.ready(e.cfg.key);if(!t)continue;this.textures(t);let n=this.mode(e,t);for(let e of this.prims(t,n))n===Z.wire?e.wire??=this.upload(y(e.mesh)):e.geo??=this.upload(e.mesh)}}}load(e,t){if(this.assets.has(e))return;this.assets.set(e,`loading`);let n;try{n=L(t)}catch(t){let n=t instanceof Error?t:Error(String(t));this.assets.set(e,n),this.emit({type:`modelError`,key:e,message:n.message});return}Promise.all(t.images.map(e=>e&&typeof createImageBitmap==`function`?createImageBitmap(new Blob([e.data],{type:e.type}),{premultiplyAlpha:`none`,colorSpaceConversion:`none`}).catch(()=>null):null)).then(t=>{this.assets.set(e,{prims:n.map(e=>({mesh:e,geo:null,wire:null})),images:t,textures:null,shape:null,lowPoly:null}),this.warm(),this.onChange?.()})}resize(e,t,n){this.w=Math.max(1,e),this.h=Math.max(1,t),this.dpr=n}backdrop(e){let t=this.gl;t&&this.active&&(t.bindTexture(t.TEXTURE_2D,this.sky),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,e),t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE))}destroy(){this.gl?.getExtension(`WEBGL_lose_context`)?.loseContext(),this.gl=null,this.failed=!0}upload(e){let t=this.gl,n=t.createVertexArray();t.bindVertexArray(n);let r=(e,n,r)=>{n&&(t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,n,t.STATIC_DRAW),t.enableVertexAttribArray(e),t.vertexAttribPointer(e,r,t.FLOAT,!1,0,0))};return r(0,e.positions,3),r(1,e.normals,3),r(2,e.uvs,2),r(3,e.colors,4),r(4,e.bary,3),e.indices&&(t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ELEMENT_ARRAY_BUFFER,e.indices,t.STATIC_DRAW)),t.bindVertexArray(null),{vao:n,count:e.indices?e.indices.length:e.positions.length/3,indexed:!!e.indices}}textures(e){if(e.textures)return e.textures;let t=this.gl,n=t.getExtension(`EXT_texture_filter_anisotropic`);return e.textures=e.images.map(e=>{if(!e)return null;let r=t.createTexture();return t.bindTexture(t.TEXTURE_2D,r),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,e),t.generateMipmap(t.TEXTURE_2D),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),n&&t.texParameterf(t.TEXTURE_2D,n.TEXTURE_MAX_ANISOTROPY_EXT,8),r}),e.textures}renderTargets(e,t){let n=this.gl,r=this.targets;if(r&&r.w===e&&r.h===t)return r;if(r){n.deleteFramebuffer(r.msaa);for(let e of r.buffers)n.deleteRenderbuffer(e);for(let e of[r.scene,...r.bloom,...r.wide])n.deleteTexture(e.tex),n.deleteFramebuffer(e.fb);this.targets=null}let i=r=>{let i=r?n.RGBA16F:n.RGBA8,a=Math.min(4,n.getParameter(n.MAX_SAMPLES)),o=n.createFramebuffer();n.bindFramebuffer(n.FRAMEBUFFER,o);let s=n.createRenderbuffer();n.bindRenderbuffer(n.RENDERBUFFER,s),n.renderbufferStorageMultisample(n.RENDERBUFFER,a,i,e,t),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.RENDERBUFFER,s);let c=n.createRenderbuffer();n.bindRenderbuffer(n.RENDERBUFFER,c),n.renderbufferStorageMultisample(n.RENDERBUFFER,a,n.DEPTH_COMPONENT24,e,t),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,c);let l=n.checkFramebufferStatus(n.FRAMEBUFFER)===n.FRAMEBUFFER_COMPLETE,u=(e,t)=>{let a=n.createTexture();n.bindTexture(n.TEXTURE_2D,a),n.texImage2D(n.TEXTURE_2D,0,i,e,t,0,n.RGBA,r?n.HALF_FLOAT:n.UNSIGNED_BYTE,null),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_S,n.CLAMP_TO_EDGE),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_WRAP_T,n.CLAMP_TO_EDGE);let o=n.createFramebuffer();return n.bindFramebuffer(n.FRAMEBUFFER,o),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,a,0),l&&=n.checkFramebufferStatus(n.FRAMEBUFFER)===n.FRAMEBUFFER_COMPLETE,{tex:a,fb:o,w:e,h:t}},d=n=>[Math.max(1,Math.round(e/n)),Math.max(1,Math.round(t/n))],f={w:e,h:t,msaa:o,buffers:[s,c],scene:u(e,t),bloom:[u(...d(4)),u(...d(4))],wide:[u(...d(8)),u(...d(8))]};return n.bindFramebuffer(n.FRAMEBUFFER,null),l?f:null};return this.targets=this.hdr&&i(!0)||i(!1),!this.targets&&this.hdr&&(this.hdr=!1),this.targets}ready(e){let t=this.assets.get(e);return t&&typeof t==`object`&&!(t instanceof Error)?t:null}shockwaves(e,t){let n=e.ripples;for(let r=0;r<4;r++){let[i,a,o,s]=[n[r*4],n[r*4+1],n[r*4+2],n[r*4+3]];if(!(s<=0||this.seen.has(o))){this.seen.set(o,e.clock);for(let e of this.instances){let n=(e.cfg.x-i)*t,r=1-e.cfg.y-a,c=Math.hypot(n,r)||.001,l=e.cfg.react*s*Math.max(.15,1-c*.9);e.hits.push({at:o+c/.85,axis:[-r/c,n/c,0],force:l})}}}for(let[t,n]of this.seen)e.clock-n>5&&this.seen.delete(t)}step(e,t,n){let r=e.cfg;for(let n=e.hits.length-1;n>=0;n--){let r=e.hits[n];if(!(t.clock<r.at)){e.hits.splice(n,1);for(let t=0;t<3;t++)e.w[t]+=r.axis[t]*r.force*3.4;e.popV+=r.force*2.2}}e.q=k(e.q,[e.w[0],e.w[1]+r.spin,e.w[2]],n);let i=Math.exp(-n*1.3);for(let t=0;t<3;t++)e.w[t]*=i;e.popV+=(-e.pop*70-e.popV*6)*n,e.pop+=e.popV*n;let a=1-Math.exp(-n*3);e.yaw+=((t.light[0]-r.x)*r.follow*1.2-e.yaw)*a,e.pitch+=((1-r.y-t.light[1])*r.follow*.9-e.pitch)*a}render(e){let t=this.gl;if(!t||this.failed)return;let n=Math.max(1,Math.round(this.w*this.dpr)),r=Math.max(1,Math.round(this.h*this.dpr)),i=this.off??this.canvas;if((i.width!==n||i.height!==r)&&(i.width=n,i.height=r,this.off&&(this.canvas.width=n,this.canvas.height=r)),!this.compiled())return;let a=this.w/this.h,o=Number.isNaN(this.last)?0:Math.min(.1,Math.max(0,e.clock-this.last));this.last=e.clock,this.shockwaves(e,a);for(let t of[...this.instances,...this.leaving]){if(!this.ready(t.cfg.key))continue;e.animated&&this.step(t,e,o);let n=t.cfg.reveal,r=Math.min(o,1/30);t.appear=e.animated?t.appear<n?Math.min(n,t.appear+r/Y):Math.max(n,t.appear-r/X):n}this.leaving=this.leaving.filter(e=>e.appear>0);let s=[...this.instances,...this.leaving].filter(e=>e.appear>.001&&e.cfg.size>0&&this.ready(e.cfg.key));if(!s.length){this.drawn&&=(t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,n,r),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT),this.present(),!1);return}let c=this.renderTargets(n,r);if(!c){this.fail(`the 3D layer has no usable render target`);return}let l=this.scene,u=e.palette;t.bindFramebuffer(t.FRAMEBUFFER,c.msaa),t.viewport(0,0,n,r),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),t.enable(t.DEPTH_TEST),t.depthFunc(t.LEQUAL),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.useProgram(l.p),t.uniformMatrix4fv(l.u(`uProj`),!1,x(G,a,.1,50)),t.uniform4f(l.u(`uScreen`),n,r,e.time,e.clock),t.uniform4fv(l.u(`uRipples`),e.ripples),t.uniform4f(l.u(`uLights`),e.sweepAt,e.dark,e.glow,1);let d=K*J;t.uniform3f(l.u(`uLightPos`),(e.light[0]*2-1)*d*a,(e.light[1]*2-1)*d,-5.4),t.uniform3fv(l.u(`uBg`),Q(u.background)),u.nebula.forEach((e,n)=>t.uniform3fv(l.u(`uNeb${n}`),Q(e))),t.uniform3fv(l.u(`uAur0`),Q(u.aurora[0])),t.uniform3fv(l.u(`uAur1`),Q(u.aurora[1])),t.uniform3fv(l.u(`uGlow`),Q(u.glow)),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.sky);let f=K*q,p=0,m=0,h=[];for(let t of s){let n=this.ready(t.cfg.key),r=t.cfg,i=t.appear,o=r.size*2*f*(1+t.pop*.12),s=e.animated?Math.sin(e.time*.9+t.phase)*.035*r.float*o:0,c=e.animated?Math.sin(e.time*.6+t.phase)*.07*r.float:0,l=C(T(O(t.pitch,t.yaw,c),T(t.q,O(r.rotation[0],r.rotation[1],r.rotation[2]))),[(r.x*2-1)*f*a,(1-2*r.y)*f+s,-8],[o,o,o]);p=Math.max(p,r.glow),m=Math.max(m,r.rays);let u=this.mode(t,n),d=this.textures(n);for(let a of this.prims(n,u)){let n=()=>this.drawPrim(a,t,u,l,i,d,e),o=a.mesh.material;u===Z.hologram||u===Z.wire||r.opacity<1||u===Z.auto&&o.alphaMode===2?h.push(n):n()}}t.depthMask(!1);for(let e of h)e();t.depthMask(!0),t.bindVertexArray(null),t.disable(t.DEPTH_TEST),t.disable(t.BLEND),t.bindFramebuffer(t.READ_FRAMEBUFFER,c.msaa),t.bindFramebuffer(t.DRAW_FRAMEBUFFER,c.scene.fb),t.blitFramebuffer(0,0,n,r,0,0,n,r,t.COLOR_BUFFER_BIT,t.NEAREST);let g=(e,i,a,o)=>{t.bindFramebuffer(t.FRAMEBUFFER,a?a.fb:null),t.viewport(0,0,a?a.w:n,a?a.h:r),t.useProgram(e.p),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,i.tex),o(),t.bindVertexArray(this.empty),t.drawArrays(t.TRIANGLES,0,3)},[_,v]=c.bloom,[y,b]=c.wide;g(this.bright,c.scene,_,()=>t.uniform2f(this.bright.u(`uTexel`),1/n,1/r));let S=(e,n,r,i)=>g(this.blur,e,n,()=>t.uniform2f(this.blur.u(`uDir`),r/e.w,i/e.h));S(_,v,1,0),S(v,_,0,1),S(_,b,2,0),S(b,y,0,1),S(y,b,1.5,0),S(b,y,0,1.5);let w=.35+.65*e.dark;g(this.composite,c.scene,null,()=>{let n=this.composite.u;t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,_.tex),t.activeTexture(t.TEXTURE2),t.bindTexture(t.TEXTURE_2D,y.tex),t.uniform4f(n(`uPost`),p*w,m*w,1,0),t.uniform2f(n(`uLight`),e.light[0],e.light[1])}),this.present(),this.drawn=!0}drawPrim(e,t,n,r,i,a,o){let s=this.gl,c=this.scene,l=t.cfg,u=e.mesh.material,d=[...u.base],f=u.metallic,p=u.roughness,m=[0,0,0,-1],h=l.color&&Q(l.color),g=[!1,!1,!0,!1];switch(n){case Z.auto:h&&(d=[d[0]*h[0],d[1]*h[1],d[2]*h[2],d[3]]),m=[...u.emissive,u.alphaMode===1?u.alphaCutoff:-1],g=[!0,!0,!0,!0];break;case Z.chrome:d=[...h??[.92,.93,.96],1],f=1,p=.06;break;case Z.iridescent:d=[...h??[.7,.7,.75],1],f=1,p=.16;break;case Z.hologram:d=h?[...h,1]:[-1,-1,-1,1],g=[!1,!1,!1,!1];break;case Z.wire:d=[...h??Q(o.palette.grid),1],g=[!1,!1,!1,!1];break;default:d=[...h??[1,1,1],1],g=[!1,!1,n!==Z.glass,!1]}let _=(e,t,n)=>{let r=n&&t>=0?a[t]:null;return s.activeTexture(s.TEXTURE0+e),s.bindTexture(s.TEXTURE_2D,r??this.white),+!!r},v=[_(1,u.baseTex,g[0]),_(2,u.mrTex,g[1]),_(3,u.normalTex,g[2]),_(4,u.emissiveTex,g[3])],b=_(5,u.occlusionTex,n===Z.auto);s.uniformMatrix4fv(c.u(`uModel`),!1,r),s.uniformMatrix3fv(c.u(`uNormalMat`),!1,w(r)),s.uniform4f(c.u(`uMat`),n,f,p,l.opacity),s.uniform4fv(c.u(`uBase`),d),s.uniform4fv(c.u(`uEmissive`),m),s.uniform4f(c.u(`uFx`),i,l.morph,l.react,n===Z.hologram?.5:0),s.uniform4fv(c.u(`uTex`),v),s.uniform1f(c.u(`uHasOcc`),b);let x;n===Z.wire?(e.wire??=this.upload(y(e.mesh)),x=e.wire):(e.geo??=this.upload(e.mesh),x=e.geo,s.vertexAttrib3f(4,1,1,1)),s.bindVertexArray(x.vao),e.mesh.uvs||s.vertexAttrib2f(2,0,0),e.mesh.colors||s.vertexAttrib4f(3,1,1,1,1),x.indexed?s.drawElements(s.TRIANGLES,x.count,s.UNSIGNED_INT,0):s.drawArrays(s.TRIANGLES,0,x.count)}present(){this.off&&this.view&&this.view.transferFromImageBitmap(this.off.transferToImageBitmap())}};export{ee as ModelLayer};