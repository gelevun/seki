// Seki ortak 3B, ağ, önbellek ve arayüz yardımcıları
export const VER = '20261229v18';
export const WA = '905075941877';
export const TEL = '0507 594 18 77';

export const $ = i => document.getElementById(i);
export const lim = (v, a, b) => Math.min(b, Math.max(a, v));
export const az = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const telefon = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 900;

export function dusukMu(r) {
  let d = false;
  try { d = sessionStorage.getItem('villa-dusuk') === '1'; } catch {}
  if (r && r.capabilities.maxTextureSize < 4096) d = true;
  return d;
}

export const TIP = {
  '|u1': Uint8Array,
  uint8: Uint8Array,
  uint16: Uint16Array,
  int16: Int16Array,
  uint32: Uint32Array,
  float32: Float32Array
};

// 3B dosyaların sıkıştırılmış eşi (.bin.gz) varsa o iner: indirme yarıdan az. Eski tarayıcı düz .bin alır
export async function al(u, onBytes) {
  if (u.endsWith('.bin') && typeof DecompressionStream !== 'undefined') {
    try {
      const b = await al(u + '.gz', onBytes);
      return await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    } catch (e) { console.warn(e); }
  }
  const sep = u.includes('?') ? '&' : '?';
  const q = await fetch(`${u}${sep}s=${VER}`);
  if (!q.ok) throw Error(`${u} ${q.status}`);
  if (!onBytes || !q.body?.getReader) {
    const b = await q.arrayBuffer();
    if (onBytes) onBytes(b.byteLength);
    return b;
  }
  const o = q.body.getReader();
  const p = [];
  let n = 0;
  for (;;) {
    const { done, value } = await o.read();
    if (done) break;
    p.push(value);
    n += value.length;
    onBytes(value.length);
  }
  const b = new Uint8Array(n);
  let k = 0;
  for (const x of p) { b.set(x, k); k += x.length; }
  return b.buffer;
}

// 8 bayt hizalı ikili kap: [u32 headerLen][JSON header + pad][raw binary]
export async function binAl(u, onBytes) {
  const ab = await al(u, onBytes);
  const hlen = new DataView(ab, 0, 4).getUint32(0, true);
  const j = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, hlen)));
  const off = 4 + hlen;
  return {
    j,
    ab,
    off,
    ar(k) {
      const q = j.d[k];
      return q ? new TIP[q[2]](ab, off + q[0], q[1]) : null;
    }
  };
}

export async function dokuYukle(T, r, u, o = {}) {
  const b = await al('v/' + u, o.onBytes);
  const im = await createImageBitmap(new Blob([b], { type: 'image/webp' }), {
    premultiplyAlpha: 'none',
    colorSpaceConversion: 'none'
  });
  const t = new T.Texture(im);
  t.flipY = false;
  t.colorSpace = T.NoColorSpace;
  t.wrapS = o.sar ? T.RepeatWrapping : T.ClampToEdgeWrapping;
  if (o.sarT) t.wrapT = T.RepeatWrapping;
  t.generateMipmaps = !o.duz;
  t.minFilter = o.duz ? T.LinearFilter : T.LinearMipmapLinearFilter;
  t.anisotropy = o.duz ? 1 : Math.min(telefon ? 4 : 8, r.capabilities.getMaxAnisotropy());
  t.needsUpdate = true;
  t.onUpdate = () => { im.close?.(); t.onUpdate = null; };
  r.initTexture(t);
  return t;
}

// Ortak GLSL parçaları
export const KAR = `vec3 iki(sampler2D a,sampler2D b,vec2 u,float g){return g<.002?texture2D(a,u).rgb:g>.998?texture2D(b,u).rgb:mix(texture2D(a,u).rgb,texture2D(b,u).rgb,g);}vec3 ikil(sampler2D a,sampler2D b,vec2 u,float l,float g){return g<.002?textureLod(a,u,l).rgb:g>.998?textureLod(b,u,l).rgb:mix(textureLod(a,u,l).rgb,textureLod(b,u,l).rgb,g);}`;
export const KURE = `vec2 kure(vec3 d){return vec2(.5+atan(-d.x,d.z)*.15915494,.5-asin(clamp(d.y,-1.,1.))*.31830989);}`;
export const GUR = `float hs2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float gur(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs2(i),hs2(i+vec2(1,0)),f.x),mix(hs2(i+vec2(0,1)),hs2(i+1.),f.x),f.y);}`;
export const RUZ = `float rz=sin(zaman*1.1+ip.x*1.7+ip.z)*.5+sin(zaman*2.3+p.x*3.+ip.x)*.3;w.x+=rz*.010*w.y;w.z+=rz*.007*w.y;`;

export function parcaKur(T, ar, ad, OL = 60) {
  const p = ar(ad + '_p');
  const n = p.length / 4;
  const P = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = p[i * 4 + k] / 65535 * OL - 30;
  const u = ar(ad + '_u');
  const V = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { V[i * 2] = u[i * 2] / 65535; V[i * 2 + 1] = 1 - u[i * 2 + 1] / 65535; }
  const nn = ar(ad + '_n');
  const N = new Float32Array(n * 4);
  const s = new Int8Array(nn.buffer, nn.byteOffset, nn.length);
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 3; k++) N[i * 4 + k] = s[i * 4 + k] / 127;
    N[i * 4 + 3] = nn[i * 4 + 3] / 254;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(P, 3));
  g.setAttribute('uv', new T.BufferAttribute(V, 2));
  g.setAttribute('yn', new T.BufferAttribute(N, 4));
  g.setIndex(new T.BufferAttribute(ar(ad + '_i'), 1));
  return g;
}

export function camGeoKur(T, ar) {
  const cp = ar('cam_p'), cn = ar('cam_n'), n = cp.length / 12;
  const g = new T.BufferGeometry();
  const yn = new Float32Array(n * 16);
  const ix = [];
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 4; j++) yn.set(cn.subarray(i * 4, i * 4 + 4), i * 16 + j * 4);
    ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  }
  g.setAttribute('position', new T.BufferAttribute(cp.slice(), 3));
  g.setAttribute('yn', new T.BufferAttribute(yn, 4));
  g.setIndex(ix);
  return g;
}

export function isikGeoKur(T, ar) {
  const ig = new T.BufferGeometry();
  ig.setAttribute('position', new T.BufferAttribute(ar('isik_p').slice(), 3));
  ig.setAttribute('t', new T.BufferAttribute(new Float32Array(ar('isik_t')), 1));
  return ig;
}

export function fotografla(cv, eski, cizFn, sure = 0.9) {
  cizFn();
  eski.width = cv.width;
  eski.height = cv.height;
  eski.getContext('2d').drawImage(cv, 0, 0);
  eski.style.transition = 'none';
  eski.style.opacity = 1;
  void eski.offsetWidth;
  eski.style.transition = az ? 'none' : `opacity ${sure}s`;
  requestAnimationFrame(() => requestAnimationFrame(() => { eski.style.opacity = 0; }));
}

export function urlParam(k) {
  return new URLSearchParams(location.search).get(k);
}

export function urlGuncelle(obj) {
  try {
    const u = new URL(location.href);
    for (const [k, v] of Object.entries(obj)) {
      if (v === null || v === undefined || v === '') u.searchParams.delete(k);
      else u.searchParams.set(k, String(v));
    }
    history.replaceState(null, '', u);
  } catch {}
}

export async function linkKopyala(btn, metin) {
  const orig = btn.textContent;
  try {
    await navigator.clipboard.writeText(metin || location.href);
    btn.textContent = 'Kopyalandı';
  } catch {
    btn.textContent = 'Bağlantı hazır';
  }
  setTimeout(() => { btn.textContent = orig; }, 2200);
}

export function swKayit() {
  if (!('serviceWorker' in navigator)) return;
  const yerel = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (yerel) {
    navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
    if ('caches' in window) caches.keys().then(ks => ks.forEach(k => caches.delete(k))).catch(() => {});
    return;
  }
  if (location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

// Safari için <dialog closedby="any"> dışarı tıklayıp kapatma yedeği
export function dialogFallback() {
  if ('closedBy' in HTMLDialogElement.prototype) return;
  const disinda = (e, d) => {
    const r = d.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const d of document.querySelectorAll('dialog[closedby="any"]')) {
    let dis = false;
    d.addEventListener('pointerdown', e => { dis = disinda(e, d); });
    d.addEventListener('pointerup', e => { if (dis && disinda(e, d)) d.close(); });
  }
}

// Yol: asfalt, bordür ve kaldırım. Işık dokudaki renkten gelir, burada yüzey ayrıntısı eklenir.
// d: asfalt kenarına uzaklık (m, asfaltta eksi), n: kenardan dışarı yön, p: yer konumu (m)
export const YOLU = { asf: { value: null }, prk: { value: null }, yolv: { value: 0 } };
export const YOL = `uniform sampler2D asf,prk;uniform float yolv;
float cz(float x,float g,float w){return smoothstep(-w,w,g-abs(x));}
vec3 yolYuzey(vec3 b,vec2 p,float d,vec2 n,float gece){
vec2 t=vec2(-n.y,n.x);float a=dot(p,t),w=max((fwidth(p.x)+fwidth(p.y))*.45,.002),gz=1.-gece;
vec3 A=texture2D(asf,p*.625).rgb*2.,K=texture2D(prk,vec2(a,d-.15)*.625).rgb*2.;
if(yolv<.5||d>1.72)return b;
float m1=gur(p*.31+11.),m2=gur(p*1.7),m3=gur(p*.085+3.);
float s=.80+.07*m3+.05*m1+.03*m2;
s+=.035*(cz(d+1.55,.32,.35)+cz(d+3.05,.32,.35));
vec2 q=vec2(fract(a/31.+.37)*31.-15.5,d+2.55);float r=length(q);
if(n.x+n.y>0.){float ka=smoothstep(w,-w,r-.33);s=mix(s,.50+.10*step(.5,fract(q.x*9.))*step(.5,fract(q.y*9.))*clamp(.02/w,0.,1.),ka);s*=1.-.35*cz(r-.345,.02,w);s*=1.-.12*cz(r-.47,.10,.04);}
vec2 z=vec2(fract(a/26.+.61)*26.-13.,d+.24);float iq=max(abs(z.x)-.36,abs(z.y)-.17);
s=mix(s,.40+.22*step(.45,fract(z.x*14.)),smoothstep(w,-w,iq));s*=1.-.3*cz(iq,.02,w);
vec3 as_=b*A*vec3(.955,.985,1.035)*s;
as_=mix(as_,as_*vec3(1.10,1.05,.95),smoothstep(-.75,-.05,d)*(.35+.65*m2));
as_*=1.-.16*smoothstep(-.16,-.01,d);
float gu=dot(n,vec2(-.743,.669));
as_*=1.-.42*gz*smoothstep(.0,.12,gu)*smoothstep(-.19*gu-w-.012,-.19*gu+w,d);
float oy=fract(a);oy=min(oy,1.-oy);
vec3 bo=b*vec3(.93,.935,.94)*(.94+.08*hs2(vec2(mod(floor(a),211.),5.))+.05*(m2-.5))*mix(vec3(1.),A,.6);
bo*=1.-.30*(1.-smoothstep(.004,.006+w,oy))*clamp(.008/w,.0,1.);
bo*=mix(1.,mix(.66,1.02,clamp(-gu*1.4,0.,1.)*gz),smoothstep(.045+w,.03,d));
bo*=1.-.28*cz(d-.15,.006,w)*clamp(.01/w,.1,1.);
vec3 kd=b*K*vec3(.835,.825,.81)*(.93+.10*m1+.07*m2)*(1.-.10*smoothstep(1.25,1.65,d));
vec3 o=mix(as_,bo,smoothstep(-w,w,d));o=mix(o,kd,smoothstep(-w,w,d-.15));
return mix(o,b,smoothstep(1.66,1.72,d));}`;
// arsa sayfaları: ada çokgeninin kenarına uzaklık (0..1,65 kaldırım, sonra 7,4 m asfalt, sonra kaldırım)
export const YOLS = `const vec2 ADA[9]=vec2[9](vec2(20.20,-120.00),vec2(4.48,31.00),vec2(1.60,63.20),vec2(4.90,66.43),vec2(104.40,19.28),vec2(106.35,12.00),vec2(103.00,3.90),vec2(75.40,-56.00),vec2(24.00,-108.00));
vec3 yolS(vec3 b,vec2 p,float gece){float m=1e9,s=1.;vec2 y=vec2(1.,0.);vec2 B=ADA[8];
for(int i=0;i<9;i++){vec2 A=ADA[i],v=B-A,q=p-A;vec2 e=q-v*clamp(dot(q,v)/dot(v,v),0.,1.);float k=dot(e,e);if(k<m){m=k;y=e;}if((A.y>p.y)!=(B.y>p.y)&&p.x<v.x*q.y/v.y+A.x)s=-s;B=A;}
float d=s*sqrt(m)-5.35;return yolYuzey(b,p,abs(d)-3.7,normalize(y+vec2(1e-5,0.))*s*sign(d),gece);}`;
// tek villa sahnesi: önde ve arkada iki düz yol
export const YOLV = `vec3 yolV(vec3 b,vec2 p,float gece){float k=step(p.y,12.),c=mix(28.89,-4.46,k),g=mix(2.90,2.74,k),s=sign(p.y-c),d=abs(p.y-c)-g;if(k>.5&&s>0.&&d>0.)d=3.;return yolYuzey(b,p,d,vec2(0.,s),gece);}`;
export async function yolDoku(T, r) {
  const [a, b] = await Promise.all([dokuYukle(T, r, 'asf.webp', { sar: true, sarT: true }), dokuYukle(T, r, 'prk.webp', { sar: true, sarT: true })]);
  YOLU.asf.value = a; YOLU.prk.value = b; YOLU.yolv.value = 1;
}
