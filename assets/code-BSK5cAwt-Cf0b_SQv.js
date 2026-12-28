var e=`"use strict";(()=>{var I=()=>({base:[1,1,1,1],metallic:1,roughness:1,emissive:[0,0,0],baseTex:-1,mrTex:-1,normalTex:-1,emissiveTex:-1,occlusionTex:-1,alphaMode:0,alphaCutoff:.5}),Me=()=>({...I(),metallic:1,roughness:.12}),F=Math.PI*2;function W(s,t,e,r){return{positions:new Float32Array(s),normals:new Float32Array(t),uvs:e&&new Float32Array(e),colors:null,indices:r&&new Uint32Array(r),material:Me()}}function O(s,t,e){let r=[],o=[],n=[],a=[];for(let l=0;l<=t;l++)for(let i=0;i<=s;i++){let c=e(i/s,l/t);r.push(c[0],c[1],c[2]),o.push(c[3],c[4],c[5]),n.push(i/s,l/t)}for(let l=0;l<t;l++)for(let i=0;i<s;i++){let c=l*(s+1)+i,u=c+s+1;a.push(c,c+1,u,c+1,u+1,u)}return we(W(r,o,n,a))}function we(s){let{positions:t,normals:e,indices:r}=s;if(!r)return s;for(let o=0;o<r.length;o+=3){let[n,a,l]=[r[o]*3,r[o+1]*3,r[o+2]*3],i=t[a]-t[n],c=t[a+1]-t[n+1],u=t[a+2]-t[n+2],f=t[l]-t[n],h=t[l+1]-t[n+1],m=t[l+2]-t[n+2],v=c*m-u*h,g=u*f-i*m,p=i*h-c*f;v*(e[n]+e[a]+e[l])+g*(e[n+1]+e[a+1]+e[l+1])+p*(e[n+2]+e[a+2]+e[l+2])<0&&(r[o+1]=l/3,r[o+2]=a/3)}return s}function q(s,t){let e=[],r=[],o=[0,1,2].map(n=>s.reduce((a,l)=>a+l[n],0)/s.length);for(let[n,a,l]of t){let[i,c,u]=[s[n],s[a],s[l]],f=[c[0]-i[0],c[1]-i[1],c[2]-i[2]],h=[u[0]-i[0],u[1]-i[1],u[2]-i[2]],m=[f[1]*h[2]-f[2]*h[1],f[2]*h[0]-f[0]*h[2],f[0]*h[1]-f[1]*h[0]],v=[0,1,2].map(p=>(i[p]+c[p]+u[p])/3-o[p]);m[0]*v[0]+m[1]*v[1]+m[2]*v[2]<0&&([a,l]=[l,a],[c,u]=[u,c],m=m.map(p=>-p));let g=Math.hypot(m[0],m[1],m[2])||1;for(let p of[i,c,u])e.push(p[0],p[1],p[2]),r.push(m[0]/g,m[1]/g,m[2]/g)}return W(e,r,null,null)}function C(s,t=96,e=64){return O(t,e,(r,o)=>{let n=r*F,a=o*Math.PI,l=Math.sin(a)*Math.cos(n),i=Math.cos(a),c=Math.sin(a)*Math.sin(n);return[l*s,i*s,c*s,l,i,c]})}function Ae(s,t,e){return O(e?32:128,e?12:48,(r,o)=>{let n=r*F,a=o*F,l=Math.cos(a)*Math.cos(n),i=Math.cos(a)*Math.sin(n),c=Math.sin(a);return[s*Math.cos(n)+t*l,s*Math.sin(n)+t*i,t*c,l,i,c]})}function Re(s){let r=n=>{let a=.5*(2+Math.cos(3*n));return[a*Math.cos(2*n),a*Math.sin(2*n),.5*Math.sin(3*n)]};return O(s?128:320,s?8:40,(n,a)=>{let l=n*F,i=r(l),c=r(l+.01),u=[c[0]-i[0],c[1]-i[1],c[2]-i[2]],f=[c[0]+i[0],c[1]+i[1],c[2]+i[2]],h=[u[1]*f[2]-u[2]*f[1],u[2]*f[0]-u[0]*f[2],u[0]*f[1]-u[1]*f[0]];f=[h[1]*u[2]-h[2]*u[1],h[2]*u[0]-h[0]*u[2],h[0]*u[1]-h[1]*u[0]];let m=Math.hypot(h[0],h[1],h[2]),v=Math.hypot(f[0],f[1],f[2]),g=-Math.cos(a*F),p=Math.sin(a*F),d=[0,1,2].map(x=>g*f[x]/v+p*h[x]/m);return[i[0]+.26*d[0],i[1]+.26*d[1],i[2]+.26*d[2],d[0],d[1],d[2]]})}function Fe(){let s=[[0,1.05,0],[0,-.7,0]];for(let e=0;e<2;e++)for(let r=0;r<6;r++){let o=r/6*F+e*.08,n=.36+e*.02;s.push([Math.cos(o)*n,e?-.3:.42,Math.sin(o)*n])}let t=[];for(let e=0;e<6;e++){let r=(e+1)%6,[o,n,a,l]=[2+e,2+r,8+e,8+r];t.push([0,o,n],[o,a,n],[n,a,l],[1,l,a])}return q(s,t)}function _e(){let s=(1+Math.sqrt(5))/2,t=[[-1,s,0],[1,s,0],[-1,-s,0],[1,-s,0],[0,-1,s],[0,1,s],[0,-1,-s],[0,1,-s],[s,0,-1],[s,0,1],[-s,0,-1],[-s,0,1]];return q(t,[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]])}function Ne(){let s=[];for(let e=0;e<8;e++)s.push([e&1?.5:-.5,e&2?.5:-.5,e&4?.5:-.5]);return q(s,[[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]].flatMap(([e,r,o,n])=>[[e,r,o],[e,o,n]]))}function De(s,t,e){return O(e?48:160,e?2:1,(r,o)=>{let n=r*F,a=s+(t-s)*o;return[Math.cos(n)*a,0,Math.sin(n)*a,0,1,0]})}function Ue(s){let t=[],e=[],r=[],o=[];for(let n of s){let a=t.length/3;if(t.push(...n.positions),e.push(...n.normals),n.uvs)r.push(...n.uvs);else for(let l=0;l<n.positions.length/3;l++)r.push(0,0);if(n.indices)for(let l of n.indices)o.push(l+a);else for(let l=0;l<n.positions.length/3;l++)o.push(l+a)}return W(t,e,r,o)}function Pe(s,t){let e=Math.cos(t),r=Math.sin(t);for(let o of[s.positions,s.normals])for(let n=0;n<o.length;n+=3){let a=o[n],l=o[n+1];o[n]=a*e-l*r,o[n+1]=a*r+l*e}return s}function j(s,t=!1){switch(s){case"knot":return[Re(t)];case"torus":return[Ae(.36,.15,t)];case"crystal":return[Fe()];case"gem":return[_e()];case"planet":return[Pe(Ue([t?C(.42,20,12):C(.42),De(.56,.86,t)]),.38)];case"cube":return[Ne()];default:return[t?C(.5,22,14):C(.5)]}}function ee(s,t){let e=new Float32Array(s.length),r=t?t.length:s.length/3;for(let o=0;o<r;o+=3){let[n,a,l]=t?[t[o],t[o+1],t[o+2]]:[o,o+1,o+2],i=s,c=i[a*3]-i[n*3],u=i[a*3+1]-i[n*3+1],f=i[a*3+2]-i[n*3+2],h=i[l*3]-i[n*3],m=i[l*3+1]-i[n*3+1],v=i[l*3+2]-i[n*3+2],g=u*v-f*m,p=f*h-c*v,d=c*m-u*h;for(let x of[n,a,l])e[x*3]+=g,e[x*3+1]+=p,e[x*3+2]+=d}for(let o=0;o<e.length;o+=3){let n=Math.hypot(e[o],e[o+1],e[o+2])||1;e[o]/=n,e[o+1]/=n,e[o+2]/=n}return e}function L(s){let t=[1/0,1/0,1/0],e=[-1/0,-1/0,-1/0];for(let n of s){let a=n.positions;for(let l=0;l<a.length;l+=3)for(let i=0;i<3;i++)a[l+i]<t[i]&&(t[i]=a[l+i]),a[l+i]>e[i]&&(e[i]=a[l+i])}if(!isFinite(t[0]))return;let r=[0,1,2].map(n=>(t[n]+e[n])/2),o=1/(Math.max(e[0]-t[0],e[1]-t[1],e[2]-t[2])||1);for(let n of s){let a=n.positions;for(let l=0;l<a.length;l+=3)for(let i=0;i<3;i++)a[l+i]=(a[l+i]-r[i])*o}}function B(s){let t=s.indices?s.indices.length:s.positions.length/3,e=n=>s.indices?s.indices[n]:n,r=(n,a)=>{let l=new Float32Array(t*a);for(let i=0;i<t;i++){let c=e(i);for(let u=0;u<a;u++)l[i*a+u]=n[c*a+u]}return l},o=new Float32Array(t*3);for(let n=0;n<t;n++)o[n*3+n%3]=1;return{positions:r(s.positions,3),normals:r(s.normals,3),uvs:s.uvs&&r(s.uvs,2),colors:s.colors&&r(s.colors,4),bary:o,count:t}}var Q=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);function te(s,t,e,r){let o=1/Math.tan(s/2),n=1/(e-r),a=new Float32Array(16);return a[0]=o/t,a[5]=o,a[10]=(r+e)*n,a[11]=-1,a[14]=2*r*e*n,a}function re(s,t){let e=new Float32Array(16);for(let r=0;r<4;r++)for(let o=0;o<4;o++){let n=0;for(let a=0;a<4;a++)n+=s[a*4+o]*t[r*4+a];e[r*4+o]=n}return e}function V(s,t,e){let[r,o,n,a]=s,l=r+r,i=o+o,c=n+n,u=r*l,f=r*i,h=r*c,m=o*i,v=o*c,g=n*c,p=a*l,d=a*i,x=a*c;return new Float32Array([(1-(m+g))*e[0],(f+x)*e[0],(h-d)*e[0],0,(f-x)*e[1],(1-(u+g))*e[1],(v+p)*e[1],0,(h+d)*e[2],(v-p)*e[2],(1-(u+m))*e[2],0,t[0],t[1],t[2],1])}function z(s){let[t,e,r,,o,n,a,,l,i,c]=s,u=n*c-a*i,f=-(o*c-a*l),h=o*i-n*l,v=1/(t*u+e*f+r*h||1);return new Float32Array([u*v,f*v,h*v,-(e*c-r*i)*v,(t*c-r*l)*v,-(t*i-e*l)*v,(e*a-r*n)*v,-(t*a-r*o)*v,(t*n-e*o)*v])}function N(s,t){let[e,r,o,n]=s,[a,l,i,c]=t;return[n*a+e*c+r*i-o*l,n*l-e*i+r*c+o*a,n*i+e*l-r*a+o*c,n*c-e*a-r*l-o*i]}function Le(s){let t=Math.hypot(s[0],s[1],s[2],s[3])||1;return[s[0]/t,s[1]/t,s[2]/t,s[3]/t]}function G(s,t){let e=Math.sin(t/2);return[s[0]*e,s[1]*e,s[2]*e,Math.cos(t/2)]}function K(s,t,e){return N(G([0,0,1],e),N(G([0,1,0],t),G([1,0,0],s)))}function oe(s,t,e){let r=Math.hypot(t[0],t[1],t[2]);if(r<1e-6)return s;let o=[t[0]/r,t[1]/r,t[2]/r];return Le(N(G(o,r*e),s))}var ae={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16},Be={5120:[1,(s,t)=>s.getInt8(t),127],5121:[1,(s,t)=>s.getUint8(t),255],5122:[2,(s,t)=>s.getInt16(t,!0),32767],5123:[2,(s,t)=>s.getUint16(t,!0),65535],5125:[4,(s,t)=>s.getUint32(t,!0),1],5126:[4,(s,t)=>s.getFloat32(t,!0),1]},ke=["KHR_materials_emissive_strength","KHR_texture_transform","KHR_materials_unlit"];function k(s,t,e,r){let o=s.accessors?.[e];if(!o)throw new Error(\`invalid glTF: accessor \${e} is missing\`);let n=ae[o.type]??1,a=new r(o.count*n),l=Be[o.componentType];if(o.bufferView===void 0||!l)return a;let[i,c,u]=l,f=s.bufferViews?.[o.bufferView],h=f&&t[f.buffer];if(!h)throw new Error(\`invalid glTF: no data for accessor \${e}\`);let m=new DataView(h),v=f.byteStride||n*i,g=(f.byteOffset??0)+(o.byteOffset??0),p=o.normalized&&a instanceof Float32Array?u:1;for(let d=0;d<o.count;d++){let x=g+d*v;for(let M=0;M<n;M++){let w=c(m,x+M*i);a[d*n+M]=p===1?w:Math.max(w/p,-1)}}return a}function ne(s,t){let e=I(),r=t===void 0?null:s.materials?.[t];if(!r)return e;let o=r.pbrMetallicRoughness??{},n=u=>{let f=u&&s.textures?.[u.index],h=f?.source??f?.extensions?.EXT_texture_webp?.source;return typeof h=="number"?h:-1};if(o.baseColorFactor){let[u,f,h,m]=o.baseColorFactor;e.base=[u,f,h,m]}e.metallic=o.metallicFactor??1,e.roughness=o.roughnessFactor??1;let a=r.extensions?.KHR_materials_emissive_strength?.emissiveStrength??1,[l,i,c]=r.emissiveFactor??[0,0,0];return e.emissive=[l*a,i*a,c*a],e.baseTex=n(o.baseColorTexture),e.mrTex=n(o.metallicRoughnessTexture),e.normalTex=n(r.normalTexture),e.emissiveTex=n(r.emissiveTexture),e.occlusionTex=n(r.occlusionTexture),e.emissiveTex>=0&&e.emissive.every(u=>u===0)&&(e.emissive=[a,a,a]),e.alphaMode=r.alphaMode==="MASK"?1:r.alphaMode==="BLEND"?2:0,e.alphaCutoff=r.alphaCutoff??.5,r.extensions?.KHR_materials_unlit&&(e.metallic=0,e.roughness=1),e}function se(s,t,e,r){if((e.mode??4)!==4||e.attributes?.POSITION===void 0)return null;let o=e.attributes,n=k(s,t,o.POSITION,Float32Array),a=e.indices===void 0?null:k(s,t,e.indices,Uint32Array),l=o.NORMAL===void 0?null:k(s,t,o.NORMAL,Float32Array),i=o.TEXCOORD_0===void 0?null:k(s,t,o.TEXCOORD_0,Float32Array),c=null;if(o.COLOR_0!==void 0){let m=k(s,t,o.COLOR_0,Float32Array),v=ae[s.accessors[o.COLOR_0].type];c=new Float32Array(m.length/v*4).fill(1);for(let g=0;g<m.length/v;g++)for(let p=0;p<v;p++)c[g*4+p]=m[g*v+p]}let u=r;for(let m=0;m<n.length;m+=3){let[v,g,p]=[n[m],n[m+1],n[m+2]];n[m]=u[0]*v+u[4]*g+u[8]*p+u[12],n[m+1]=u[1]*v+u[5]*g+u[9]*p+u[13],n[m+2]=u[2]*v+u[6]*g+u[10]*p+u[14]}let f=z(u);if(f[0]*(f[4]*f[8]-f[5]*f[7])-f[3]*(f[1]*f[8]-f[2]*f[7])+f[6]*(f[1]*f[5]-f[2]*f[4])<0){a??=Uint32Array.from({length:n.length/3},(m,v)=>v);for(let m=0;m+2<a.length;m+=3)[a[m+1],a[m+2]]=[a[m+2],a[m+1]]}if(l)for(let m=0;m<l.length;m+=3){let[v,g,p]=[l[m],l[m+1],l[m+2]],d=f[0]*v+f[3]*g+f[6]*p,x=f[1]*v+f[4]*g+f[7]*p,M=f[2]*v+f[5]*g+f[8]*p,w=Math.hypot(d,x,M)||1;l[m]=d/w,l[m+1]=x/w,l[m+2]=M/w}else{let m=B({positions:n,normals:n,uvs:i,colors:c,indices:a,material:I()});return{positions:m.positions,normals:ee(m.positions,null),uvs:m.uvs,colors:m.colors,indices:null,material:ne(s,e.material)}}return{positions:n,normals:l,uvs:i,colors:c,indices:a,material:ne(s,e.material)}}function Se(s){return s.matrix?Float32Array.from(s.matrix):V(s.rotation??[0,0,0,1],s.translation??[0,0,0],s.scale??[1,1,1])}function ie(s){let t=s.gltf,e=(t.extensionsRequired??[]).filter(a=>!ke.includes(a));if(e.length)throw new Error(\`unsupported glTF extension \${e.join(", ")} (export without compression)\`);let r=[],o=(a,l,i)=>{let c=t.nodes?.[a];if(!c||i>64)return;let u=re(l,Se(c));for(let f of t.meshes?.[c.mesh]?.primitives??[]){let h=se(t,s.buffers,f,u);h&&r.push(h)}for(let f of c.children??[])o(f,u,i+1)},n=t.scenes?.[t.scene??0];if(n)for(let a of n.nodes??[])o(a,Q(),0);else for(let a of t.meshes??[])for(let l of a.primitives??[]){let i=se(t,s.buffers,l,Q());i&&r.push(i)}if(!r.length)throw new Error("no triangles in this glTF file");return L(r),r}var le=\`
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
\`,ce=\`#version 300 es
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
\${le}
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
\`,ue=\`#version 300 es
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
\${le}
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
\`,X=\`#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
\`,fe=\`#version 300 es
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
\`,me=\`#version 300 es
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
\`,he=\`#version 300 es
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
\`;var be=30*Math.PI/180,pe=Math.tan(be/2),J=8,ve=J-2.6,Ce=1.8,Ie=.8,E={auto:0,chrome:1,glass:2,hologram:3,iridescent:4,wire:5,nebula:6},_=s=>[s[0]*s[0],s[1]*s[1],s[2]*s[2]];function Y(s,t,e){try{return s.getContext(t,e)}catch{return null}}var H=class{constructor(t,e){this.canvas=t;this.emit=e;this.init()||this.fail("WebGL 2 is not available for the 3D layer")}canvas;emit;gl=null;off=null;view=null;scene;bright;blur;composite;white=null;sky=null;empty=null;hdr=!1;parallel=null;linked=!1;targets=null;failed=!1;assets=new Map;instances=[];leaving=[];seen=new Map;w=1;h=1;dpr=1;last=NaN;drawn=!1;onChange;get active(){return this.failed?!1:[...this.instances,...this.leaving].some(t=>t.appear>0||t.cfg.reveal>0)}fail(t){this.failed=!0,this.gl=null,this.emit({type:"modelError",key:"*",message:t})}init(){let t={alpha:!0,premultipliedAlpha:!0,antialias:!1,depth:!1,stencil:!1,preserveDrawingBuffer:!1},e=null;if(typeof OffscreenCanvas<"u"){let o=new OffscreenCanvas(1,1);e=Y(o,"webgl2",t);let n=e?Y(this.canvas,"bitmaprenderer"):null;e&&n?(this.off=o,this.view=n):e=null}if(e??=Y(this.canvas,"webgl2",t),!e)return!1;let r=this.off??this.canvas;return r.addEventListener("webglcontextlost",o=>{o.preventDefault(),this.gl=null}),r.addEventListener("webglcontextrestored",()=>{this.gl=e,this.targets=null;for(let o of this.assets.values())if(!(typeof o!="object"||o instanceof Error)){o.textures=null;for(let n of[...o.prims,...o.lowPoly??[]])n.geo=n.wire=null}this.setup()||this.fail("the 3D layer could not restart")}),this.gl=e,this.setup()}program(t,e){let r=this.gl,o=(i,c)=>{let u=r.createShader(i);return r.shaderSource(u,c),r.compileShader(u),u},n=r.createProgram(),a=[o(r.VERTEX_SHADER,t),o(r.FRAGMENT_SHADER,e)];for(let i of a)r.attachShader(n,i);r.linkProgram(n);let l=new Map;return{p:n,shaders:a,u:i=>(l.has(i)||l.set(i,r.getUniformLocation(n,i)),l.get(i))}}compiled(){if(this.linked)return!0;let t=this.gl,e=[this.scene,this.bright,this.blur,this.composite],r=this.parallel;if(r&&!e.every(({p:o})=>t.getProgramParameter(o,r.COMPLETION_STATUS_KHR)))return!1;for(let{p:o,shaders:n}of e){if(t.getProgramParameter(o,t.LINK_STATUS)||t.isContextLost())continue;let a=n.map(l=>t.getShaderInfoLog(l)).join(\`
\`)||t.getProgramInfoLog(o);return console.warn("[deep-sky]",a),this.fail("the 3D shaders did not compile"),!1}return t.useProgram(this.scene.p),["uBackdrop","uBaseTex","uMrTex","uNormalTex","uEmissiveTex","uOccTex"].forEach((o,n)=>t.uniform1i(this.scene.u(o),n)),t.useProgram(this.composite.p),["uScene","uBloom","uBloomWide"].forEach((o,n)=>t.uniform1i(this.composite.u(o),n)),this.linked=!0,!0}setup(){let t=this.gl;this.parallel=t.getExtension("KHR_parallel_shader_compile"),this.linked=!1,this.scene=this.program(ce,ue),this.bright=this.program(X,fe),this.blur=this.program(X,me),this.composite=this.program(X,he);let e=r=>{let o=t.createTexture();return t.bindTexture(t.TEXTURE_2D,o),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array(r)),o};return this.white=e([255,255,255,255]),this.sky=e([8,10,24,255]),this.empty=t.createVertexArray(),this.hdr=!!(t.getExtension("EXT_color_buffer_float")??t.getExtension("EXT_color_buffer_half_float")),!0}place(t){this.instances.forEach((e,r)=>{t[r]?.key===e.cfg.key&&(e.cfg=t[r])})}configure(t){let e=this.instances;this.instances=t.map((r,o)=>{let n=e[o];return n&&n.cfg.key===r.key?(n.cfg=r,e[o]=null,n):{cfg:r,q:[0,0,0,1],w:[0,0,0],yaw:0,pitch:0,pop:0,popV:0,appear:0,phase:Math.random()*10,hits:[]}});for(let r of e)r&&r.appear>0&&this.leaving.push({...r,cfg:{...r.cfg,reveal:0}});for(let{key:r}of t){if(!r.startsWith("shape:")||this.assets.has(r))continue;let o=j(r.slice(6));L(o),this.assets.set(r,{prims:o.map(n=>({mesh:n,geo:null,wire:null})),images:[],textures:null,shape:r.slice(6),lowPoly:null})}this.warm()}mode(t,e){return t.cfg.material===E.auto&&e.shape?E.chrome:t.cfg.material}prims(t,e){if(e!==E.wire||!t.shape)return t.prims;if(!t.lowPoly){let r=j(t.shape,!0);L(r),t.lowPoly=r.map(o=>({mesh:o,geo:null,wire:null}))}return t.lowPoly}warm(){if(this.gl){this.parallel||this.compiled();for(let t of this.instances){let e=this.ready(t.cfg.key);if(!e)continue;this.textures(e);let r=this.mode(t,e);for(let o of this.prims(e,r))r===E.wire?o.wire??=this.upload(B(o.mesh)):o.geo??=this.upload(o.mesh)}}}load(t,e){if(this.assets.has(t))return;this.assets.set(t,"loading");let r;try{r=ie(e)}catch(o){let n=o instanceof Error?o:new Error(String(o));this.assets.set(t,n),this.emit({type:"modelError",key:t,message:n.message});return}Promise.all(e.images.map(o=>o&&typeof createImageBitmap=="function"?createImageBitmap(new Blob([o.data],{type:o.type}),{premultiplyAlpha:"none",colorSpaceConversion:"none"}).catch(()=>null):null)).then(o=>{this.assets.set(t,{prims:r.map(n=>({mesh:n,geo:null,wire:null})),images:o,textures:null,shape:null,lowPoly:null}),this.warm(),this.onChange?.()})}resize(t,e,r){this.w=Math.max(1,t),this.h=Math.max(1,e),this.dpr=r}backdrop(t){let e=this.gl;!e||!this.active||(e.bindTexture(e.TEXTURE_2D,this.sky),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,t),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE))}destroy(){this.gl?.getExtension("WEBGL_lose_context")?.loseContext(),this.gl=null,this.failed=!0}upload(t){let e=this.gl,r=e.createVertexArray();e.bindVertexArray(r);let o=(n,a,l)=>{a&&(e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,a,e.STATIC_DRAW),e.enableVertexAttribArray(n),e.vertexAttribPointer(n,l,e.FLOAT,!1,0,0))};return o(0,t.positions,3),o(1,t.normals,3),o(2,t.uvs,2),o(3,t.colors,4),o(4,t.bary,3),t.indices&&(e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,t.indices,e.STATIC_DRAW)),e.bindVertexArray(null),{vao:r,count:t.indices?t.indices.length:t.positions.length/3,indexed:!!t.indices}}textures(t){if(t.textures)return t.textures;let e=this.gl,r=e.getExtension("EXT_texture_filter_anisotropic");return t.textures=t.images.map(o=>{if(!o)return null;let n=e.createTexture();return e.bindTexture(e.TEXTURE_2D,n),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,o),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),r&&e.texParameterf(e.TEXTURE_2D,r.TEXTURE_MAX_ANISOTROPY_EXT,8),n}),t.textures}renderTargets(t,e){let r=this.gl,o=this.targets;if(o&&o.w===t&&o.h===e)return o;if(o){r.deleteFramebuffer(o.msaa);for(let a of o.buffers)r.deleteRenderbuffer(a);for(let a of[o.scene,...o.bloom,...o.wide])r.deleteTexture(a.tex),r.deleteFramebuffer(a.fb);this.targets=null}let n=a=>{let l=a?r.RGBA16F:r.RGBA8,i=Math.min(4,r.getParameter(r.MAX_SAMPLES)),c=r.createFramebuffer();r.bindFramebuffer(r.FRAMEBUFFER,c);let u=r.createRenderbuffer();r.bindRenderbuffer(r.RENDERBUFFER,u),r.renderbufferStorageMultisample(r.RENDERBUFFER,i,l,t,e),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,u);let f=r.createRenderbuffer();r.bindRenderbuffer(r.RENDERBUFFER,f),r.renderbufferStorageMultisample(r.RENDERBUFFER,i,r.DEPTH_COMPONENT24,t,e),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.DEPTH_ATTACHMENT,r.RENDERBUFFER,f);let h=r.checkFramebufferStatus(r.FRAMEBUFFER)===r.FRAMEBUFFER_COMPLETE,m=(p,d)=>{let x=r.createTexture();r.bindTexture(r.TEXTURE_2D,x),r.texImage2D(r.TEXTURE_2D,0,l,p,d,0,r.RGBA,a?r.HALF_FLOAT:r.UNSIGNED_BYTE,null),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE);let M=r.createFramebuffer();return r.bindFramebuffer(r.FRAMEBUFFER,M),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,x,0),h&&=r.checkFramebufferStatus(r.FRAMEBUFFER)===r.FRAMEBUFFER_COMPLETE,{tex:x,fb:M,w:p,h:d}},v=p=>[Math.max(1,Math.round(t/p)),Math.max(1,Math.round(e/p))],g={w:t,h:e,msaa:c,buffers:[u,f],scene:m(t,e),bloom:[m(...v(4)),m(...v(4))],wide:[m(...v(8)),m(...v(8))]};return r.bindFramebuffer(r.FRAMEBUFFER,null),h?g:null};return this.targets=this.hdr&&n(!0)||n(!1),!this.targets&&this.hdr&&(this.hdr=!1),this.targets}ready(t){let e=this.assets.get(t);return e&&typeof e=="object"&&!(e instanceof Error)?e:null}shockwaves(t,e){let r=t.ripples;for(let o=0;o<4;o++){let[n,a,l,i]=[r[o*4],r[o*4+1],r[o*4+2],r[o*4+3]];if(!(i<=0||this.seen.has(l))){this.seen.set(l,t.clock);for(let c of this.instances){let u=(c.cfg.x-n)*e,f=1-c.cfg.y-a,h=Math.hypot(u,f)||.001,m=c.cfg.react*i*Math.max(.15,1-h*.9);c.hits.push({at:l+h/.85,axis:[-f/h,u/h,0],force:m})}}}for(let[o,n]of this.seen)t.clock-n>5&&this.seen.delete(o)}step(t,e,r){let o=t.cfg;for(let l=t.hits.length-1;l>=0;l--){let i=t.hits[l];if(!(e.clock<i.at)){t.hits.splice(l,1);for(let c=0;c<3;c++)t.w[c]+=i.axis[c]*i.force*3.4;t.popV+=i.force*2.2}}t.q=oe(t.q,[t.w[0],t.w[1]+o.spin,t.w[2]],r);let n=Math.exp(-r*1.3);for(let l=0;l<3;l++)t.w[l]*=n;t.popV+=(-t.pop*70-t.popV*6)*r,t.pop+=t.popV*r;let a=1-Math.exp(-r*3);t.yaw+=((e.light[0]-o.x)*o.follow*1.2-t.yaw)*a,t.pitch+=((1-o.y-e.light[1])*o.follow*.9-t.pitch)*a}render(t){let e=this.gl;if(!e||this.failed)return;let r=Math.max(1,Math.round(this.w*this.dpr)),o=Math.max(1,Math.round(this.h*this.dpr)),n=this.off??this.canvas;if((n.width!==r||n.height!==o)&&(n.width=r,n.height=o,this.off&&(this.canvas.width=r,this.canvas.height=o)),!this.compiled())return;let a=this.w/this.h,l=Number.isNaN(this.last)?0:Math.min(.1,Math.max(0,t.clock-this.last));this.last=t.clock,this.shockwaves(t,a);for(let b of[...this.instances,...this.leaving]){if(!this.ready(b.cfg.key))continue;t.animated&&this.step(b,t,l);let T=b.cfg.reveal,y=Math.min(l,1/30);b.appear=t.animated?b.appear<T?Math.min(T,b.appear+y/Ce):Math.max(T,b.appear-y/Ie):T}this.leaving=this.leaving.filter(b=>b.appear>0);let i=[...this.instances,...this.leaving].filter(b=>b.appear>.001&&b.cfg.size>0&&this.ready(b.cfg.key));if(!i.length){this.drawn&&(e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,r,o),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),this.present(),this.drawn=!1);return}let c=this.renderTargets(r,o);if(!c){this.fail("the 3D layer has no usable render target");return}let u=this.scene,f=t.palette;e.bindFramebuffer(e.FRAMEBUFFER,c.msaa),e.viewport(0,0,r,o),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.useProgram(u.p),e.uniformMatrix4fv(u.u("uProj"),!1,te(be,a,.1,50)),e.uniform4f(u.u("uScreen"),r,o,t.time,t.clock),e.uniform4fv(u.u("uRipples"),t.ripples),e.uniform4f(u.u("uLights"),t.sweepAt,t.dark,t.glow,1);let h=pe*ve;e.uniform3f(u.u("uLightPos"),(t.light[0]*2-1)*h*a,(t.light[1]*2-1)*h,-ve),e.uniform3fv(u.u("uBg"),_(f.background)),f.nebula.forEach((b,T)=>e.uniform3fv(u.u(\`uNeb\${T}\`),_(b))),e.uniform3fv(u.u("uAur0"),_(f.aurora[0])),e.uniform3fv(u.u("uAur1"),_(f.aurora[1])),e.uniform3fv(u.u("uGlow"),_(f.glow)),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,this.sky);let m=pe*J,v=0,g=0,p=[];for(let b of i){let T=this.ready(b.cfg.key),y=b.cfg,U=b.appear,S=y.size*2*m*(1+b.pop*.12),ge=t.animated?Math.sin(t.time*.9+b.phase)*.035*y.float*S:0,de=t.animated?Math.sin(t.time*.6+b.phase)*.07*y.float:0,xe=N(K(b.pitch,b.yaw,de),N(b.q,K(y.rotation[0],y.rotation[1],y.rotation[2]))),ye=V(xe,[(y.x*2-1)*m*a,(1-2*y.y)*m+ge,-J],[S,S,S]);v=Math.max(v,y.glow),g=Math.max(g,y.rays);let P=this.mode(b,T),Te=this.textures(T);for(let $ of this.prims(T,P)){let Z=()=>this.drawPrim($,b,P,ye,U,Te,t),Ee=$.mesh.material;P===E.hologram||P===E.wire||y.opacity<1||P===E.auto&&Ee.alphaMode===2?p.push(Z):Z()}}e.depthMask(!1);for(let b of p)b();e.depthMask(!0),e.bindVertexArray(null),e.disable(e.DEPTH_TEST),e.disable(e.BLEND),e.bindFramebuffer(e.READ_FRAMEBUFFER,c.msaa),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,c.scene.fb),e.blitFramebuffer(0,0,r,o,0,0,r,o,e.COLOR_BUFFER_BIT,e.NEAREST);let d=(b,T,y,U)=>{e.bindFramebuffer(e.FRAMEBUFFER,y?y.fb:null),e.viewport(0,0,y?y.w:r,y?y.h:o),e.useProgram(b.p),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,T.tex),U(),e.bindVertexArray(this.empty),e.drawArrays(e.TRIANGLES,0,3)},[x,M]=c.bloom,[w,A]=c.wide;d(this.bright,c.scene,x,()=>e.uniform2f(this.bright.u("uTexel"),1/r,1/o));let R=(b,T,y,U)=>d(this.blur,b,T,()=>e.uniform2f(this.blur.u("uDir"),y/b.w,U/b.h));R(x,M,1,0),R(M,x,0,1),R(x,A,2,0),R(A,w,0,1),R(w,A,1.5,0),R(A,w,0,1.5);let D=.35+.65*t.dark;d(this.composite,c.scene,null,()=>{let b=this.composite.u;e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,x.tex),e.activeTexture(e.TEXTURE2),e.bindTexture(e.TEXTURE_2D,w.tex),e.uniform4f(b("uPost"),v*D,g*D,1,0),e.uniform2f(b("uLight"),t.light[0],t.light[1])}),this.present(),this.drawn=!0}drawPrim(t,e,r,o,n,a,l){let i=this.gl,c=this.scene,u=e.cfg,f=t.mesh.material,h=[...f.base],m=f.metallic,v=f.roughness,g=[0,0,0,-1],p=u.color&&_(u.color),d=[!1,!1,!0,!1];switch(r){case E.auto:p&&(h=[h[0]*p[0],h[1]*p[1],h[2]*p[2],h[3]]),g=[...f.emissive,f.alphaMode===1?f.alphaCutoff:-1],d=[!0,!0,!0,!0];break;case E.chrome:h=[...p??[.92,.93,.96],1],m=1,v=.06;break;case E.iridescent:h=[...p??[.7,.7,.75],1],m=1,v=.16;break;case E.hologram:h=p?[...p,1]:[-1,-1,-1,1],d=[!1,!1,!1,!1];break;case E.wire:h=[...p??_(l.palette.grid),1],d=[!1,!1,!1,!1];break;default:h=[...p??[1,1,1],1],d=[!1,!1,r!==E.glass,!1]}let x=(R,D,b)=>{let T=b&&D>=0?a[D]:null;return i.activeTexture(i.TEXTURE0+R),i.bindTexture(i.TEXTURE_2D,T??this.white),T?1:0},M=[x(1,f.baseTex,d[0]),x(2,f.mrTex,d[1]),x(3,f.normalTex,d[2]),x(4,f.emissiveTex,d[3])],w=x(5,f.occlusionTex,r===E.auto);i.uniformMatrix4fv(c.u("uModel"),!1,o),i.uniformMatrix3fv(c.u("uNormalMat"),!1,z(o)),i.uniform4f(c.u("uMat"),r,m,v,u.opacity),i.uniform4fv(c.u("uBase"),h),i.uniform4fv(c.u("uEmissive"),g),i.uniform4f(c.u("uFx"),n,u.morph,u.react,r===E.hologram?.5:0),i.uniform4fv(c.u("uTex"),M),i.uniform1f(c.u("uHasOcc"),w);let A;r===E.wire?(t.wire??=this.upload(B(t.mesh)),A=t.wire):(t.geo??=this.upload(t.mesh),A=t.geo,i.vertexAttrib3f(4,1,1,1)),i.bindVertexArray(A.vao),t.mesh.uvs||i.vertexAttrib2f(2,0,0),t.mesh.colors||i.vertexAttrib4f(3,1,1,1,1),A.indexed?i.drawElements(i.TRIANGLES,A.count,i.UNSIGNED_INT,0):i.drawArrays(i.TRIANGLES,0,A.count)}present(){this.off&&this.view&&this.view.transferFromImageBitmap(this.off.transferToImageBitmap())}};self.deepSkyModels=(s,t)=>new H(s,t);})();
`;export{e as modelsWorker};