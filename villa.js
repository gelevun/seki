// Seki villa 3B + 360° iç mekân: Cycles önceden hesaplı yüzeyler, etiketli noktalar ve derin bağlantı
import * as T from './three.module.min.js';
import {
  $, lim, az, telefon, dusukMu, binAl, dokuYukle,
  KURE, GUR, RUZ, parcaKur, camGeoKur, isikGeoKur,
  fotografla, urlParam, urlGuncelle, linkKopyala, swKayit, YOL, YOLV, YOLU, yolDoku
} from './ortak.js?s=20261229v18';
import { yamaKur, kapakKur, kapakDugme, kuranglezKur, KURV } from './ek.js?s=20261229v18';

swKayit();
const cv = $('c'), eski = $('eski');
const PANO = [
  { id: 'galeri', ad: 'Yemek alanı ve galeri', kisa: 'Galeri', p: [7.2, 1.6, 5.0], yon: 0, egim: -0.03 },
  { id: 'salon', ad: 'Salon', kisa: 'Salon', p: [3.75, 1.55, 6.0], yon: 0.72, egim: -0.02 },
  { id: 'ust', ad: 'Üst kat', kisa: 'Üst kat', p: [7.2, 5.1, 3.95], yon: 0, egim: -0.16 },
  { id: 'yatak', ad: 'Yatak odası', kisa: 'Ebeveyn', p: [2.95, 5.05, 8.5], yon: -0.72, egim: -0.12 },
  { id: 'havuz', ad: 'Havuz başı, akşam', kisa: 'Havuz başı', p: [9.3, 1.6, 20.2], yon: 2.75, egim: 0.03, aks: 1 }
];

let r;
try {
  r = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  $('yy').textContent = 'Bu tarayıcı 3B gösterimi açamıyor';
  throw e;
}
r.outputColorSpace = T.LinearSRGBColorSpace;
r.toneMapping = T.NoToneMapping;
r.autoClear = true;

const S = new T.Scene();
const kam = new T.PerspectiveCamera(40, 1, 0.1, 900);

let top_ = 1, inen = 0;
const ilerle = () => { $('yb').style.width = Math.min(100, inen / top_ * 100) + '%'; };
const sayac = n => { inen += n; ilerle(); };
const doku = (u, o = {}) => dokuYukle(T, r, u, { ...o, onBytes: o.say ? sayac : null });

// ---------- gölgelendiriciler ----------
const U = { zaman: { value: 0 }, yans: { value: null }, uzak: { value: null }, gece: { value: 0 }, sil: { value: 0 }, gunes: { value: new T.Vector3(-0.623, 0.545, 0.561) } };
const M = o => new T.ShaderMaterial({ uniforms: { ...U, ...o.u }, vertexShader: o.v, fragmentShader: o.f, ...o.o });

function kati(harita, su) {
  return M({
    u: { h: { value: harita } },
    v: `attribute vec4 yn;varying vec2 u_;varying vec3 n_,w_;varying float g_;void main(){vec4 w=vec4(position,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
w=modelMatrix*w;u_=uv;n_=mat3(modelMatrix)*yn.xyz;g_=yn.w;w_=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    f: `uniform sampler2D h,yans;uniform float zaman;varying vec2 u_;varying vec3 n_,w_;varying float g_;${KURE}void main(){vec2 u=u_;${su ? `if(w_.y<-.14&&g_<.01){float a=zaman*.9;u+=vec2(sin(w_.x*3.1+a)+sin(w_.z*4.3-a*1.3),cos(w_.z*3.7+a*1.1)+sin(w_.x*5.1+a))*.00028*smoothstep(-.14,-.6,w_.y);}` : ''}
vec3 c=texture2D(h,u).rgb;if(g_>.01){vec3 v=normalize(w_-cameraPosition),n=normalize(n_);float k=clamp(-dot(v,n),0.,1.);float F=(.035+.75*pow(1.-k,5.))*g_;vec3 y=textureLod(yans,kure(reflect(v,n)),4.5*(1.-g_)).rgb;c=c*(1.-F*.6)+y*F*${su ? '1.' : '.8'};}gl_FragColor=vec4(c,1.);}`
  });
}

const camM = M({
  v: `attribute vec4 yn;varying vec3 n_,w_;varying float d_;void main(){vec4 w=vec4(position,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
w=modelMatrix*w;n_=mat3(modelMatrix)*yn.xyz;d_=yn.w;w_=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `uniform sampler2D yans;uniform float gece;varying vec3 n_,w_;varying float d_;${KURE}${GUR}void main(){vec3 v=normalize(w_-cameraPosition),n=normalize(n_);float on=-dot(v,n);if(on<0.)n=-n;vec2 q=vec2(w_.x+w_.z,w_.y);n=normalize(n+.010*vec3(gur(q*1.3)-.5,gur(q*1.1+7.)-.5,gur(q*1.2+3.)-.5));float k=clamp(-dot(v,n),0.,1.);float F=.04+.96*pow(1.-k,5.);F=1.-(1.-F)*(1.-F);
F=mix(F*.45,clamp(F*mix(1.55,1.25,gece),0.,1.),d_);if(on<0.)F*=.35;vec3 y=textureLod(yans,kure(reflect(v,n)),.0).rgb;float a=F+(1.-F)*mix(.03,.10,d_);gl_FragColor=vec4(y*F,a);}`,
  o: { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }
});

const suM = M({
  v: `varying vec3 w_;void main(){vec4 w=vec4(position,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
w=modelMatrix*w;w_=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `uniform sampler2D yans;uniform float zaman,gece;uniform vec3 gunes;varying vec3 w_;${KURE}${GUR}
float yk(vec2 p){float t=zaman*.55;return gur(p*1.7+vec2(t,t*.6))*.6+gur(p*3.6-vec2(t*.8,-t))*.28+gur(p*8.+vec2(-t,t*1.4))*.10;}
void main(){vec3 v=normalize(w_-cameraPosition);float uz=length(w_-cameraPosition),g=.055/(1.+uz*.022);vec2 p=w_.xz;float e=.05,a=yk(p),b=yk(p+vec2(e,0)),c=yk(p+vec2(0,e));vec3 n=normalize(vec3((a-b)/e*g,1.,(a-c)/e*g));
float k=clamp(-dot(v,n),0.,1.);float F=clamp((.02+.98*pow(1.-k,5.))*1.6,0.,1.);vec3 R=reflect(v,n);R.y=abs(R.y);vec3 y=textureLod(yans,kure(R),.0).rgb;float s=pow(max(dot(R,gunes),0.),900.)*(1.-gece)*1.6;gl_FragColor=vec4(y*F+s,F+.03);}`,
  o: { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }
});

const gokM = M({
  v: `varying vec3 d_;void main(){d_=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  f: `uniform sampler2D uzak;varying vec3 d_;${KURE}void main(){vec2 u=kure(normalize(d_));gl_FragColor=vec4(textureLod(uzak,vec2(u.x,u.y/.625),0.).rgb,1.);}`,
  o: { side: T.BackSide, depthWrite: false, depthTest: true }
});

const alanH = { value: null }, cimH = { value: null };
const alanM = M({
  u: { h: alanH, ...YOLU },
  v: `varying vec2 u_,p_;void main(){p_=position.xz-vec2(5.,10.);u_=(position.xz-vec2(-85.,-70.))/vec2(180.,160.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  f: `uniform sampler2D h;uniform float gece;varying vec2 u_,p_;${GUR}${YOL}${YOLV}void main(){gl_FragColor=vec4(yolV(texture2D(h,u_).rgb,p_+vec2(5.,10.),gece),1.-smoothstep(52.,74.,length(p_)));}`,
  o: { transparent: true, depthWrite: false }
});
const CIMUV = `vec2 cuv(vec2 p){return vec2((p.x+3.1)/18.45,(p.y+1.7)/26.);}`;
const cimM = M({
  u: { h: cimH },
  v: `${CIMUV}varying vec2 u_;void main(){u_=cuv(position.xz);vec4 w=vec4(position,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
w=modelMatrix*w;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `uniform sampler2D h;varying vec2 u_;void main(){gl_FragColor=vec4(texture2D(h,u_).rgb,1.);}`
});

// ---------- model ----------
let Mbin, J, secili = 'gun';
const hazir = {}, sahneler = new T.Group(), mat = {}, bitkiM = [], yaprak = {};
S.add(sahneler);
const ar = k => Mbin.ar(k);
const parca = ad => parcaKur(T, ar, ad, 60);
const komsuMat = () => [0, -18.25, 18.25].map(x => new T.Matrix4().makeTranslation(x, x ? -0.004 : 0, 0));

function coklu(g, m, n = 3) {
  const o = new T.InstancedMesh(g, m, n);
  komsuMat().slice(0, n).forEach((q, i) => o.setMatrixAt(i, q));
  o.frustumCulled = false; o.matrixAutoUpdate = false;
  sahneler.add(o);
  return o;
}

function bitkiler() {
  const TX = { mese1: 'oak', mese2: 'oak', disb1: 'ash', disb2: 'aspen', kavak: 'aspen', cali1: 'ash', cali2: 'aspen', cali3: 'pine', cam1: 'pine' };
  const L = {};
  for (const b of J.b) {
    const [k, c, x, y, z, sx, sz, ro] = b, uz = k.startsWith('uz');
    if (uz && x > 12 && Math.abs(y + 15) < .5) continue; // dış duşun tabanı
    const ek = (lod, dx, par) => (L[k + lod] ??= []).push([x + dx, z, -y, sx, sz, par, ro]);
    if (c === 'C') { if (Math.hypot(x - 5, y + 10) < 75) ek(1, 0, 1); }
    else {
      ek(0, 0, c === 'E' ? 0.5 : 1);
      if (c === 'B' && !uz) for (const d of [-18.25, 18.25]) ek(uz || J.d['y0_' + k] && !J.d['y1_' + k] ? 0 : /^(mese|disb)/.test(k) ? (J.d['y1_' + k] ? 1 : 0) : 1, d, 1);
    }
  }
  for (const kl in L) {
    const k = kl.slice(0, -1), lod = +kl.at(-1), q = L[kl], n = q.length;
    const I = new Float32Array(n * 4), I2 = new Float32Array(n * 4);
    q.forEach((v, i) => { I.set([v[0], v[1], v[2], v[5]], i * 4); I2.set([v[3], v[4], Math.cos(v[6]), Math.sin(v[6])], i * 4); });
    const ia = new T.InstancedBufferAttribute(I, 4), ib = new T.InstancedBufferAttribute(I2, 4);
    const VS = `attribute vec4 a1,a2;attribute vec3 renk;uniform float zaman,sil;varying vec3 r_;varying vec2 u_;void main(){vec3 p=position;vec3 ip=a1.xyz;vec3 w=vec3(p.x*a2.z+p.z*a2.w,p.y,-p.x*a2.w+p.z*a2.z)*vec3(a2.x,a2.y,a2.x);if(a2.y>4.45&&(ip.z>25.||ip.z<-6.||abs(ip.x-6.)>28.)){float f=smoothstep(sil,sil+5.,distance(ip.xz,cameraPosition.xz));w*=f<.6?0.:f;}if(a2.y>3.2){float f=smoothstep(3.,8.5,distance(ip.xz,cameraPosition.xz));w*=f<.5?0.:f;}float yk=w.y;${RUZ}w+=ip;r_=renk*a1.w*mix(${/^cali/.test(k) ? '.55' : /^uz/.test(k) ? '.55' : '.85'},1.,smoothstep(0.,${/^uz/.test(k) ? '.35' : '.8'},yk));u_=uv;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
    const d = ar(`d${lod}_${k}`);
    if (d) {
      const g = new T.InstancedBufferGeometry();
      const P = new Float32Array(d.length);
      for (let i = 0; i < d.length; i++) P[i] = d[i] / 20000;
      g.setAttribute('position', new T.BufferAttribute(P, 3));
      g.setIndex(new T.BufferAttribute(ar(`d${lod}_${k}_i`), 1));
      g.setAttribute('a1', ia); g.setAttribute('a2', ib);
      g.setAttribute('uv', new T.BufferAttribute(new Float32Array(d.length / 3 * 2), 2));
      g.instanceCount = n;
      const m = new T.Mesh(g, M({ v: VS, f: `varying vec3 r_;varying vec2 u_;void main(){gl_FragColor=vec4(r_,1.);}`, o: { side: T.DoubleSide } }));
      m.frustumCulled = false; bitkiM.push({ g, k: `d${lod}_${k}_`, t: 1 }); sahneler.add(m);
    }
    const y = ar(`y${lod}_${k}`);
    if (y) {
      const m_ = y.length / 9, P = new Float32Array(m_ * 12), V = new Float32Array(m_ * 8), X = new Uint32Array(m_ * 6);
      for (let i = 0; i < m_; i++) {
        for (let j = 0; j < 4; j++) {
          const a = j === 0 || j === 3 ? -1 : 1, b = j < 2 ? -1 : 1;
          for (let c = 0; c < 3; c++) P[i * 12 + j * 3 + c] = (y[i * 9 + c] + a * y[i * 9 + 3 + c] + b * y[i * 9 + 6 + c]) / 20000;
          V[i * 8 + j * 2] = (a + 1) / 2; V[i * 8 + j * 2 + 1] = 1 - (b + 1) / 2;
        }
        X.set([0, 1, 2, 0, 2, 3].map(v => v + i * 4), i * 6);
      }
      const g = new T.InstancedBufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(P, 3));
      g.setAttribute('uv', new T.BufferAttribute(V, 2));
      g.setIndex(new T.BufferAttribute(X, 1));
      g.setAttribute('a1', ia); g.setAttribute('a2', ib);
      g.instanceCount = n;
      const m = new T.Mesh(g, M({
        u: { h: { value: yaprak[TX[k]] } }, v: VS,
        f: `uniform sampler2D h;varying vec3 r_;varying vec2 u_;void main(){vec4 t=texture2D(h,u_);float a=t.a;a=clamp((a-.42)/max(fwidth(a),.0001)+.5,0.,1.);if(a<.05)discard;vec3 c=r_*mix(.50,1.12,t.r);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.86);c*=.72+.28*smoothstep(.42,.8,t.a);gl_FragColor=vec4(c,a);}`,
        o: { side: T.DoubleSide, alphaToCoverage: true }
      }));
      m.frustumCulled = false; bitkiM.push({ g, k: `y${lod}_${k}_`, t: 4 }); sahneler.add(m);
    }
  }
}

function bitkiRenk(k) {
  for (const b of bitkiM) {
    const s = ar(b.k + k);
    if (!s) continue;
    let a = s;
    if (b.t === 4) {
      a = new Uint8Array(s.length * 4);
      for (let i = 0; i < s.length / 3; i++) for (let j = 0; j < 4; j++) for (let c = 0; c < 3; c++) a[(i * 4 + j) * 3 + c] = s[i * 3 + c];
    } else a = s.slice();
    b.g.setAttribute('renk', new T.BufferAttribute(a, 3, true));
  }
}

function ot() {
  const o = ar('ot'), n = o.length / 2, sik = telefon ? 1 : 2, B = 16, V = [];
  let s = 7;
  const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < B; i++) {
    const x = (R() - 0.5) * 0.24, z = (R() - 0.5) * 0.24, a = R() * 6.283, h = 0.03 + R() * 0.03, w = 0.0042, e = (0.3 + R() * 0.7) * h * 0.8;
    V.push(x - Math.sin(a) * w, 0, z + Math.cos(a) * w, x + Math.sin(a) * w, 0, z - Math.cos(a) * w, x + Math.cos(a) * e, h, z + Math.sin(a) * e);
  }
  const g = new T.InstancedBufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(V), 3));
  const I = new Float32Array(n * sik * 4);
  let k = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < sik; j++) {
    I[k++] = o[i * 2] / 1000 + (j ? (R() - 0.5) * 0.2 : 0);
    I[k++] = o[i * 2 + 1] / 1000 + (j ? (R() - 0.5) * 0.2 : 0);
    const a = R() * 6.283;
    I[k++] = Math.cos(a); I[k++] = Math.sin(a);
  }
  g.setAttribute('a1', new T.InstancedBufferAttribute(I, 4));
  g.instanceCount = n * sik;
  const m = new T.Mesh(g, M({
    u: { h: cimH },
    v: `${CIMUV}attribute vec4 a1;uniform sampler2D h;uniform float zaman;varying vec3 r_;void main(){vec3 p=vec3(position.x*a1.z-position.z*a1.w,position.y,position.x*a1.w+position.z*a1.z);p.xz+=a1.xy;vec3 t=textureLod(h,cuv(p.xz),1.).rgb;r_=t*mix(.92,1.28,position.y/.05);gl_Position=projectionMatrix*viewMatrix*vec4(p.x,p.y-.072,p.z,1.);}`,
    f: `varying vec3 r_;void main(){gl_FragColor=vec4(r_,1.);}`,
    o: { side: T.DoubleSide }
  }));
  m.frustumCulled = false; sahneler.add(m);
}

// Dış mutfak ve duş (ek_V), havuz kapağı; komşu evlerde de aynısı
const KP = { value: 0.34 };
let Vbin, donMat = null;
function donanimKur() {
  const m = kati(null);
  m.side = T.DoubleSide;
  coklu(parcaKur(T, Vbin.ar, 'V'), m);
  const X = [0, -18.25, 18.25], [z] = Vbin.j.zemin;
  const zm = yamaKur(T, M, X.map(x => [z[0] + x, z[1], z[2] + x, ...z.slice(3)]));
  const km = kapakKur(T, M, X.map(x => [4.15 + x, 13.05, 11.15 + x, 16.55, 0]), KP);
  const kg = kuranglezKur(T, M, X.flatMap(x => KURV.map(q => [q[0] + x, q[1], q[2] + x, ...q.slice(3)])), 20, 18);
  sahneler.add(zm, km, kg);
  donMat = { V: m, VZ: zm.material, H: km.material, K: kg.material };
}

let isikR, parlak;
function kur() {
  const gA = parca('A'), gB = parca('B'), gC = parca('C'), gT = parca('tul'), gE = parca('E');
  mat.A = kati(null); mat.B = kati(null); mat.C = kati(null, 1); mat.E = kati(null);
  coklu(gA, mat.A); coklu(gB, mat.B); coklu(gC, mat.C); coklu(gE, mat.E);
  const tm = M({
    u: { h: mat.B.uniforms.h },
    v: `varying vec2 u_;void main(){u_=uv;vec4 w=vec4(position,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
w=modelMatrix*w;gl_Position=projectionMatrix*viewMatrix*w;}`,
    f: `uniform sampler2D h;varying vec2 u_;void main(){gl_FragColor=vec4(texture2D(h,u_).rgb,.66);}`,
    o: { transparent: true, depthWrite: false, side: T.DoubleSide }
  });
  coklu(gT, tm).renderOrder = 2;
  coklu(camGeoKur(T, ar), camM).renderOrder = 4;
  const sg = new T.BufferGeometry();
  sg.setAttribute('position', new T.BufferAttribute(new Float32Array([4.15, -0.13, 16.55, 11.15, -0.13, 16.55, 11.15, -0.13, 13.05, 4.15, -0.13, 13.05]), 3));
  sg.setIndex([0, 1, 2, 0, 2, 3]);
  coklu(sg, suM).renderOrder = 3;
  const cg = new T.BufferGeometry();
  cg.setAttribute('position', new T.BufferAttribute(ar('cim_p').slice(), 3));
  coklu(cg, cimM);
  isikR = { value: [new T.Vector3(), new T.Vector3()] };
  coklu(isikGeoKur(T, ar), M({
    u: { r: isikR },
    v: `attribute float t;varying float t_;void main(){t_=t;vec4 w=vec4(position,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
w=modelMatrix*w;gl_Position=projectionMatrix*viewMatrix*w;}`,
    f: `uniform vec3 r[2];varying float t_;void main(){gl_FragColor=vec4(t_<.5?r[0]:r[1],1.);}`
  }));

  const LP = [];
  for (const [x, y, z] of [[7, 2.45, 6.3], [7.35, 1.85, 6.95], [7.1, 2.8, 7.6]]) LP.push(x, y, z, 0.95);
  for (const [x, z] of [[9.4, 9.9], [10.45, 9.9], [11.5, 9.9], [1.2, 11.85], [2.9, 11.85], [4.6, 11.85]]) LP.push(x, 3.13, z, 0.38);
  const pg = new T.InstancedBufferGeometry();
  pg.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  pg.setIndex([0, 1, 2, 0, 2, 3]);
  const h = [];
  for (const dx of [0, -18.25, 18.25]) for (let i = 0; i < LP.length; i += 4) h.push(LP[i] + dx, LP[i + 1], LP[i + 2], LP[i + 3]);
  pg.setAttribute('a1', new T.InstancedBufferAttribute(new Float32Array(h), 4));
  pg.instanceCount = h.length / 4;
  parlak = new T.Mesh(pg, M({
    v: `attribute vec4 a1;varying vec2 q_;void main(){q_=position.xy;vec4 v=viewMatrix*vec4(a1.xyz,1.);v.xy+=position.xy*a1.w;v.z+=.25;gl_Position=projectionMatrix*v;}`,
    f: `varying vec2 q_;void main(){float d=length(q_);float a=pow(max(1.-d,0.),2.6);gl_FragColor=vec4(vec3(1.,.72,.42)*a*.42,0.);}`,
    o: { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor }
  }));
  parlak.frustumCulled = false; parlak.renderOrder = 5; parlak.visible = false; sahneler.add(parlak);

  const gk = new T.Mesh(new T.SphereGeometry(10, 48, 32), gokM);
  gk.frustumCulled = false; gk.renderOrder = -2; sahneler.add(gk);
  const ag = new T.BufferGeometry(), av = [];
  for (const [a, b, c, d] of [[-73, -68, 83, -1.62], [-73, 24.42, 83, 88], [-73, -1.62, -21.35, 24.42], [33.55, -1.62, 83, 24.42]]) av.push(a, -0.10, d, c, -0.10, d, c, -0.10, b, a, -0.10, d, c, -0.10, b, a, -0.10, b);
  ag.setAttribute('position', new T.BufferAttribute(new Float32Array(av), 3));
  const am = new T.Mesh(ag, alanM); am.renderOrder = -1; sahneler.add(am);
  bitkiler(); ot(); donanimKur();
}

const dusuk = dusukMu(r);
const DOKU = k => ({
  A: `A${dusuk ? 2 : 4}_${k}.webp`,
  B: `B${telefon || dusuk ? 2 : 4}_${k}.webp`,
  C: `C${telefon || dusuk ? 2 : 4}_${k}.webp`,
  E: `E2_${k}.webp`,
  uzak: `uzak_${k}.webp`,
  yans: `yans_${k}.webp`,
  cim: `cim_${k}.webp`,
  alan: `alan_${k}.webp`,
  V: `ek_V${telefon || dusuk ? '_m' : ''}_${k}.webp`, VZ: `ek_V_z_${k}.webp`, H: `ek_H_${k}.webp`, K: `ek_K_${k}.webp`
});

async function isikYukle(k, say) {
  if (hazir[k]) return hazir[k];
  const d = DOKU(k);
  const e = await Promise.all(Object.entries(d).map(async ([a, u]) => [a, await doku(u, { say, sar: a === 'uzak' || a === 'yans', duz: a === 'uzak' || a === 'K' })]));
  return hazir[k] = Object.fromEntries(e);
}

function isikUygula(k) {
  const d = hazir[k];
  for (const a of 'ABCE') mat[a].uniforms.h.value = d[a];
  for (const a in donMat) { const u = donMat[a].uniforms; u.h.value = d[a]; if (u.h2) u.h2.value = d[a]; }
  U.uzak.value = d.uzak; U.yans.value = d.yans; cimH.value = d.cim; alanH.value = d.alan;
  U.gece.value = k === 'aks' ? 1 : 0;
  parlak.visible = k === 'aks';
  isikR.value[0].set(...(k === 'aks' ? [1, 0.94, 0.80] : [0.97, 0.95, 0.90]));
  isikR.value[1].set(...(k === 'aks' ? [1, 0.95, 0.82] : [0.99, 0.96, 0.88]));
  bitkiRenk(k);
  for (const o in hazir) if (o !== k) { Object.values(hazir[o]).forEach(t => t.dispose()); delete hazir[o]; }
  secili = k;
  if (!YOLU.yolv.value) yolDoku(T, r).catch(() => {});
  $('gun').ariaPressed = $('aks').ariaPressed = 'false';
  $(k).ariaPressed = 'true';
  urlGuncelle({ isik: k === 'gun' ? null : k });
}

// ---------- kamera ----------
const EV0 = { h: new T.Vector3(6.3, 2.9, 8.6), a: -0.40, e: 0.155, u: 25 };
const K = { h: EV0.h.clone(), a: EV0.a, e: EV0.e, u: EV0.u };
const H = { h: EV0.h.clone(), a: EV0.a, e: EV0.e, u: EV0.u };
let kip = 'dis', pn = null, bak = { y: 0, p: 0, f: 70 }, bakH = { y: 0, p: 0, f: 70 }, ucus = null, dokunuldu = false;
const enBoy = () => innerWidth / innerHeight;
const disF = () => enBoy() < 0.75 ? 46 : enBoy() < 1.2 ? 42 : 36;
const uzakK = () => enBoy() < 0.75 ? 1.5 : enBoy() < 1.2 ? 1.1 : 1;

const yerK = e => {
  const c = Math.cos(e), s = Math.sin(K.a) * c, t = Math.cos(K.a) * c, y = Math.sin(e);
  let u = K.u * uzakK();
  const cik = Math.min(s > 0 ? (13.6 - K.h.x) / s : s < 0 ? (-1.4 - K.h.x) / s : 99, t > 0 ? (13.2 - K.h.z) / t : t < 0 ? (-1.6 - K.h.z) / t : 99, y > 0.001 ? (8.4 - K.h.y) / y : 99);
  u = Math.max(u, cik + 2.8);
  return [K.h.x + s * u, Math.max(0.7, K.h.y + y * u), K.h.z + t * u];
};

function disKam() {
  let e = K.e, p = yerK(e);
  for (let i = 0; i < 60 && e < 1.4 && p[1] < 11.5 && Math.abs(p[0] - 6.2) > 9.8 && Math.abs(p[0] - 6.2) < 27 && p[2] > -5 && p[2] < 15.5; i++) p = yerK(e += 0.02);
  kam.position.set(...p);
  U.sil.value = Math.max(0, kam.position.distanceTo(K.h) - 16);
  kam.up.set(0, 1, 0); kam.fov = disF(); kam.lookAt(K.h);
  const oy = innerHeight > 520 ? 0.045 : 0.02;
  kam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * oy, innerWidth, innerHeight);
}

// ---------- 360 ----------
const PS = new T.Scene();
const pk = { a: { value: null }, sa: { value: 1 } };
const pm = new T.Mesh(new T.SphereGeometry(5, 64, 40), new T.ShaderMaterial({
  uniforms: pk,
  vertexShader: `varying vec3 d_;void main(){d_=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader: `uniform sampler2D a;uniform float sa;varying vec3 d_;${KURE}void main(){gl_FragColor=vec4(textureLod(a,kure(normalize(d_)),0.).rgb,sa);}`,
  side: T.BackSide, transparent: true, depthTest: false, depthWrite: false
}));
pm.frustumCulled = false; PS.add(pm);
const pd = {};
const panoYukle = q => pd[q.id] ??= doku(`p_${q.id}.webp`, { sar: 1, duz: 1 }).catch(e => { delete pd[q.id]; throw e; });
const yum = t => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const panoF = () => {
  const o = enBoy();
  if (o < 1) return Math.min(92, Math.max(80, 2 * Math.atan(0.5543 / o) * 180 / Math.PI));
  return o < 1.2 ? 74 : 66;
};
const bakYon = (y, p) => new T.Vector3(-Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p));

let sira = 0;
async function git(q, hizli = false) {
  const s = ++sira;
  dokun(); ipucu(0);
  if (!q) {
    urlGuncelle({ bakis: null });
    if (kip !== 'pano') {
      H.h.copy(EV0.h); Object.assign(H, { a: EV0.a, e: EV0.e, u: EV0.u });
      return;
    }
    const o = pn;
    fotografla(cv, eski, ciz, 0.9);
    kip = 'dis'; pn = null; isaretle();
    H.h.copy(EV0.h); Object.assign(H, { a: EV0.a, e: EV0.e, u: EV0.u });
    K.h.set(o.p[0], o.p[1] + 1, o.p[2]); K.u = 13; K.a = H.a; K.e = 0.3;
    return;
  }
  if (pn === q) return;
  const y = setTimeout(() => {
    $('yy').textContent = 'Yükleniyor';
    $('yuk').classList.remove('yok');
    $('yb').parentNode.style.display = 'none';
  }, 350);
  let t;
  try { t = await panoYukle(q); }
  catch { clearTimeout(y); $('yuk').classList.add('yok'); ipucu('Bu görüntü yüklenemedi, tekrar dokunun'); return; }
  clearTimeout(y); $('yuk').classList.add('yok');
  if (s !== sira) return;
  urlGuncelle({ bakis: q.id });
  const var_ = () => {
    fotografla(cv, eski, ciz, 0.9);
    kip = 'pano'; pn = q; pk.a.value = t; pk.sa.value = 1;
    bakH = { y: q.yon, p: q.egim, f: panoF() };
    bak = { y: q.yon, p: q.egim, f: panoF() * (az ? 1 : 0.86) };
    isaretle();
    ipucu('Etrafınıza bakmak için sürükleyin');
  };
  if (kip === 'pano' || az || hizli) return var_();
  ucus = { t: 0, p0: kam.position.clone(), q0: kam.quaternion.clone(), f0: kam.fov, p1: new T.Vector3(...q.p), son: var_, q };
  isaretle(q);
}

// ---------- arayüz ----------
const yer = $('yer'), D = [];
function dugme(q, im) {
  const b = document.createElement('button'), i = document.createElement('i');
  i.style.backgroundImage = `url(${im})`;
  b.type = 'button';
  b.append(i, q ? q.ad : 'Dışarıdan');
  b.addEventListener('click', () => git(q));
  yer.append(b);
  D.push([q, b]);
}
dugme(null, 'poster_villa.webp');
{
  const a = document.createElement('a'), i = document.createElement('i');
  a.href = 'gez.html';
  i.style.backgroundImage = 'url(poster_gez.webp?s=20261229v18)';
  a.append(i, 'İçinde yürü');
  yer.append(a);
}

// Etiketli 3B hotspot noktaları
const NK = PANO.map(q => {
  dugme(q, `v/t_${q.id}.webp`);
  const b = document.createElement('button');
  b.type = 'button';
  b.ariaLabel = `${q.ad} — 360° incele`;
  b.className = 'yok';
  const lbl = document.createElement('span');
  lbl.textContent = q.kisa;
  b.append(lbl);
  b.addEventListener('click', () => git(q));
  $('nk').append(b);
  return [q, b];
});

function isaretle(z) {
  const s = z ?? (kip === 'pano' ? pn : null);
  for (const [q, b] of D) {
    b.ariaCurrent = q === s ? 'true' : 'false';
    if (q === s) {
      const x = b.offsetLeft - (yer.clientWidth - b.offsetWidth) / 2;
      yer.scrollTo({ left: x, behavior: az ? 'auto' : 'smooth' });
    }
  }
  const pano = kip === 'pano' || !!z;
  $('isik').classList.toggle('yok', pano);
  $('dis-don').hidden = !pano;
  $('sifirla').hidden = pano;
}

$('dis-don')?.addEventListener('click', () => git(null));
$('sifirla')?.addEventListener('click', () => {
  dokun();
  H.h.copy(EV0.h); Object.assign(H, { a: EV0.a, e: EV0.e, u: EV0.u });
});
$('tam-ekran')?.addEventListener('click', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
  else document.exitFullscreen?.().catch(() => {});
});
$('paylas-btn')?.addEventListener('click', e => linkKopyala(e.currentTarget));

let ipT;
function ipucu(m) {
  const e = $('ipucu');
  clearTimeout(ipT);
  if (!m) { e.classList.add('yok'); return; }
  e.textContent = m;
  e.classList.remove('yok');
  ipT = setTimeout(() => e.classList.add('yok'), 4200);
}

let degis = false;
for (const k of ['gun', 'aks']) {
  $(k).addEventListener('click', async () => {
    if (degis || secili === k || kip === 'pano') return;
    degis = true; dokun(); $(k).ariaBusy = 'true';
    const y = setTimeout(() => {
      top_ = telefon ? 5.5e6 : 7.5e6; inen = 0; ilerle();
      $('yy').textContent = 'Işık değişiyor';
      $('yb').parentNode.style.display = '';
      $('yuk').classList.remove('yok');
    }, 300);
    try {
      await isikYukle(k, true);
      fotografla(cv, eski, ciz, 0.9);
      isikUygula(k);
    } catch (e) {
      console.error(e);
      ipucu('Yüklenemedi, tekrar deneyin');
    } finally {
      clearTimeout(y);
      $(k).ariaBusy = 'false';
      $('yuk').classList.add('yok');
      degis = false;
    }
  });
}

// ---------- dokunma & klavye ----------
const P = new Map();
let onU = 0, onM = null, yol = 0;
const dokun = () => { dokunuldu = true; };
const al_ = $('sahne');

al_.addEventListener('pointerdown', e => {
  if (!P.size) yol = 0;
  P.set(e.pointerId, [e.clientX, e.clientY]);
  onU = 0; onM = null; dokun();
});
al_.addEventListener('click', e => { if (yol > 9) { e.stopPropagation(); e.preventDefault(); } }, true);
al_.addEventListener('pointermove', e => {
  const q = P.get(e.pointerId);
  if (!q || ucus) return;
  const dx = e.clientX - q[0], dy = e.clientY - q[1];
  yol += Math.abs(dx) + Math.abs(dy);
  if (yol > 9 && !al_.hasPointerCapture(e.pointerId)) try { al_.setPointerCapture(e.pointerId); } catch {}
  q[0] = e.clientX; q[1] = e.clientY; dokun(); ipucu(0);
  if (P.size === 1) {
    if (kip === 'pano') {
      const o = kam.fov * Math.PI / 180 / innerHeight;
      bakH.y -= dx * o;
      bakH.p = lim(bakH.p + dy * o, -1.25, 1.35);
    } else if (e.shiftKey || e.buttons === 2) kaydir(dx, dy);
    else { H.a -= dx * 0.0062; H.e = lim(H.e + dy * 0.0048, 0.03, 1.45); }
  } else if (P.size === 2) {
    const [a, b] = [...P.values()];
    const u = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (onU) { yakin(onU / u); if (kip === 'dis' && onM) kaydir(m[0] - onM[0], m[1] - onM[1]); }
    onU = u; onM = m;
  }
});
const bitir = e => { P.delete(e.pointerId); onU = 0; onM = null; };
al_.addEventListener('pointerup', bitir);
al_.addEventListener('pointercancel', bitir);
al_.addEventListener('contextmenu', e => e.preventDefault());
for (const g of ['gesturestart', 'gesturechange']) document.addEventListener(g, e => e.preventDefault());
al_.addEventListener('wheel', e => { e.preventDefault(); dokun(); yakin(Math.exp(lim(e.deltaY, -90, 90) * 0.0022)); }, { passive: false });

cv.addEventListener('keydown', e => {
  const s = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
  if (s) {
    e.preventDefault(); dokun();
    if (kip === 'pano') { bakH.y += s[0] * 0.14; bakH.p = lim(bakH.p + s[1] * 0.1, -1.25, 1.35); }
    else { H.a += s[0] * 0.14; H.e = lim(H.e + s[1] * 0.08, 0.03, 1.45); }
  }
  if (e.key === '+' || e.key === '=') yakin(0.9);
  if (e.key === '-') yakin(1.1);
  if (e.key === 'Escape') git(null);
});

function yakin(k) {
  if (kip === 'pano') bakH.f = lim(bakH.f * k, 30, 95);
  else H.u = lim(H.u * k, 7, 46);
}
function kaydir(dx, dy) {
  const o = 2 * Math.tan(kam.fov * Math.PI / 360) * K.u * uzakK() / innerHeight, s = Math.sin(K.a), c = Math.cos(K.a);
  H.h.x = lim(H.h.x - dx * o * c - dy * o * s * 0.7, -6, 18);
  H.h.z = lim(H.h.z + dx * o * s - dy * o * c * 0.7, -4, 22);
  H.h.y = lim(H.h.y + dy * o * 0.4 * Math.cos(K.e), 0.5, 6);
}

// ---------- döngü ----------
let kal = 1, sur = [], w0 = 0, hazirMi = false, son = 0, siyah = 0;
function boyut() {
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * kal);
  r.setSize(innerWidth, innerHeight, false);
  kam.aspect = enBoy();
  w0 = innerWidth * 1e4 + innerHeight;
}

const kapakAdim = kapakDugme($('kapak'), KP);
function ciz() {
  $('kapak').hidden = kip === 'pano';
  if (!siyah) { siyah = 1; cv.style.background = '#000'; }
  if (kip === 'pano') {
    kam.clearViewOffset(); kam.fov = bak.f; kam.position.set(0, 0, 0);
    kam.lookAt(bakYon(bak.y, bak.p));
    kam.updateProjectionMatrix(); kam.updateMatrixWorld();
    r.render(PS, kam);
  } else {
    if (!ucus) disKam();
    kam.updateProjectionMatrix(); kam.updateMatrixWorld();
    r.render(S, kam);
  }
}

const v3 = new T.Vector3();
const kesis = (a, b) => a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3];
// Etiket sağa sığmıyorsa sola geçer, orada da başka etikete değiyorsa yalnızca nokta kalır
function etiketYerles(acik) {
  const dolu = acik.map(([, x, y]) => [x - 11, x + 11, y - 11, y + 11]);
  acik.forEach(([b, x, y], i) => {
    const w = b.__w ||= b.lastChild.offsetWidth;
    if (!w) return;
    const yan = s => s ? [x - 17 - w, x - 17, y - 13, y + 13] : [x + 17, x + 17 + w, y - 13, y + 13];
    const olur = k => k[0] > 6 && k[1] < innerWidth - 6 && !dolu.some((d, j) => j !== i && kesis(k, d));
    let s = b.__s ?? 0;
    if (!olur(yan(s))) s = olur(yan(1 - s)) ? 1 - s : -1;
    if (s >= 0) dolu.push(yan(s));
    if (b.__c !== s) {
      b.__c = s; if (s >= 0) b.__s = s;
      b.classList.toggle('sola', s === 1); b.classList.toggle('salt', s < 0);
    }
  });
}
function noktalar() {
  const g = kip === 'dis' && !ucus && hazirMi, acik = [], ustS = innerWidth < 600 ? 116 : 74;
  for (const [q, b] of NK) {
    let a = false;
    if (g) {
      v3.set(...q.p).project(kam);
      const x = (v3.x + 1) / 2 * innerWidth, y = (1 - v3.y) / 2 * innerHeight;
      a = v3.z < 1 && x > 14 && x < innerWidth - 14 && y > ustS && y < innerHeight - 175 && (q.aks || Math.cos(K.a) > 0.15) && K.e < 1;
      if (q.id === 'yatak') a = a && K.a > -1.2;
      if (a) acik.push([b, x, y]);
      b.__x = x; b.__y = y;
    }
    b.classList.toggle('yok', !a);
  }
  etiketYerles(acik);
  if (g) for (const [, b] of NK) b.style.transform = `translate(${b.__x.toFixed(1)}px,${b.__y.toFixed(1)}px)${b.__c === 1 ? ' translateX(-100%)' : ''}`;
}

function kare(t) {
  requestAnimationFrame(kare);
  if (!hazirMi || document.hidden) { son = t; return; }
  const ham = t - son, d = Math.min(0.05, ham / 1000);
  son = t; kapakAdim(d);
  if (innerWidth * 1e4 + innerHeight !== w0) boyut();
  adim(d);
  sur.push(ham);
  if (sur.length > 50) {
    sur.sort((a, b) => a - b);
    const o = sur[25]; sur = [];
    if (o > 30 && kal > 0.6) { kal = Math.max(0.6, kal * 0.85); boyut(); adim(0); }
  }
}

function adim(d) {
  U.zaman.value += az ? 0 : d;
  const y = 1 - Math.exp(-d * (az ? 60 : 9));
  if (ucus) {
    ucus.t = Math.min(1, ucus.t + d / 1.5);
    const e = yum(ucus.t);
    kam.clearViewOffset();
    kam.position.lerpVectors(ucus.p0, ucus.p1, e);
    const m = new T.Matrix4().lookAt(ucus.p1, ucus.p1.clone().add(bakYon(ucus.q.yon, ucus.q.egim)), new T.Vector3(0, 1, 0));
    const q1 = new T.Quaternion().setFromRotationMatrix(m);
    const gec = v3.subVectors(ucus.p1, ucus.p0).normalize();
    const m2 = new T.Matrix4().lookAt(new T.Vector3(), gec, new T.Vector3(0, 1, 0));
    const qy = new T.Quaternion().setFromRotationMatrix(m2);
    kam.quaternion.copy(ucus.q0).slerp(qy, Math.min(1, e * 2)).slerp(q1, Math.max(0, e * 2 - 1));
    kam.fov = ucus.f0 + (panoF() - ucus.f0) * e;
    ciz();
    if (ucus.t >= 0.93) { const f = ucus.son; f(); ucus = null; }
    noktalar();
    return;
  }
  if (!dokunuldu && !az) H.a = EV0.a + Math.sin(performance.now() / 9000) * 0.30;
  K.h.lerp(H.h, y * 0.8);
  K.a += (H.a - K.a) * y;
  K.e += (H.e - K.e) * y;
  K.u += (H.u - K.u) * y * (K.u < 14 && H.u > 20 ? 0.35 : 1);
  bak.y += (bakH.y - bak.y) * y * 1.4;
  bak.p += (bakH.p - bak.p) * y * 1.4;
  bak.f += (bakH.f - bak.f) * y * 0.5;
  ciz();
  noktalar();
}

cv.addEventListener('webglcontextlost', e => {
  e.preventDefault(); hazirMi = false;
  $('yy').textContent = 'Görüntü durdu, sayfayı yenileyin';
  $('yb').parentNode.style.display = 'none';
  $('yuk').classList.remove('yok');
  try { if (!dusuk) { sessionStorage.setItem('villa-dusuk', '1'); location.reload(); } } catch {}
});

(async () => {
  try {
    const basIsik = urlParam('isik') === 'aks' ? 'aks' : 'gun';
    top_ = telefon ? 5.1e6 : 7.1e6;
    boyut();
    const [m, vb] = await Promise.all([
      binAl('v/model.bin', sayac),
      binAl('v/ek_V.bin', sayac),
      Promise.all(['oak', 'ash', 'aspen', 'pine'].map(async n => { yaprak[n] = await doku(n + '.webp', { say: 1, sar: 1 }); })),
      isikYukle(basIsik, 1)
    ]);
    Mbin = m; Vbin = vb; J = m.j;
    kur();
    isikUygula(basIsik);
    await new Promise(res => setTimeout(res));
    disKam(); ciz();
    hazirMi = true; isaretle();
    $('sahne').style.background = '#8fa9c2';
    $('yuk').classList.add('yok');
    const bakisId = urlParam('bakis');
    const hedefPano = bakisId && PANO.find(q => q.id === bakisId);
    if (hedefPano) git(hedefPano, true);
    else ipucu(telefon ? 'Çevirmek için sürükleyin, iki parmakla yaklaştırın' : 'Çevirmek için sürükleyin, tekerlekle yaklaştırın');
    requestAnimationFrame(kare);
  } catch (e) {
    console.error(e);
    $('yy').textContent = 'Yüklenemedi. Bağlantınızı kontrol edip sayfayı yenileyin.';
    $('yb').parentNode.style.display = 'none';
  }
})();
