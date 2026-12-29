// Seki 9 villa yerleşimi: parsel/plan kartı, Vali Konağı yön işareti, derin bağlantı
import * as T from './three.module.min.js';
import {
  $, lim, az, telefon, dusukMu, binAl, dokuYukle, WA,
  KURE, GUR, RUZ, parcaKur, camGeoKur, isikGeoKur,
  fotografla, urlParam, urlGuncelle, linkKopyala, swKayit, YOL, YOLS, YOLU, yolDoku
} from './ortak.js?s=20261229v18';
import { AGAC, yamaKur, kapakKur, kapakDugme, kuranglezKur, KUR } from './ek.js?s=20261229v18';

swKayit();
const cv = $('c'), eski = $('eski');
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
const kam = new T.PerspectiveCamera(40, 1, 0.5, 1500);

let top_ = 1, inen = 0;
const ilerle = () => { $('yb').style.width = Math.min(100, inen / top_ * 100) + '%'; };
const sayac = n => { inen += n; ilerle(); };
const doku = (u, o = {}) => dokuYukle(T, r, u, { ...o, onBytes: o.say ? sayac : null });

// ---------- gölgelendiriciler ----------
const U = { zaman: { value: 0 }, yans: { value: null }, uzak: { value: null }, gece: { value: 0 }, sil: { value: 0 }, gunes: { value: new T.Vector3(-0.623, 0.545, 0.561) } };
const M = o => new T.ShaderMaterial({ uniforms: { ...U, ...o.u }, vertexShader: o.v, fragmentShader: o.f, ...o.o });

function kati(harita) {
  return M({
    u: { h: { value: harita } },
    v: `attribute vec4 yn;varying vec2 u_;varying vec3 n_,w_;varying float g_;void main(){vec4 w=modelMatrix*vec4(position,1.);u_=uv;n_=mat3(modelMatrix)*yn.xyz;g_=yn.w;w_=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    f: `uniform sampler2D h,yans;varying vec2 u_;varying vec3 n_,w_;varying float g_;${KURE}void main(){vec3 c=texture2D(h,u_).rgb;if(g_>.01){vec3 v=normalize(w_-cameraPosition),n=normalize(n_);float k=clamp(-dot(v,n),0.,1.);float F=(.035+.75*pow(1.-k,5.))*g_;vec3 y=textureLod(yans,kure(reflect(v,n)),4.5*(1.-g_)).rgb;c=c*(1.-F*.6)+y*F*.8;}gl_FragColor=vec4(c,1.);}`
  });
}

const camM = M({
  v: `attribute vec4 yn;varying vec3 n_,w_;varying float d_;void main(){vec4 w=modelMatrix*vec4(position,1.);n_=mat3(modelMatrix)*yn.xyz;d_=yn.w;w_=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `uniform sampler2D yans;uniform float gece;varying vec3 n_,w_;varying float d_;${KURE}${GUR}void main(){vec3 v=normalize(w_-cameraPosition),n=normalize(n_);float on=-dot(v,n);if(on<0.)n=-n;vec2 q=vec2(w_.x+w_.z,w_.y);n=normalize(n+.010*vec3(gur(q*1.3)-.5,gur(q*1.1+7.)-.5,gur(q*1.2+3.)-.5));float k=clamp(-dot(v,n),0.,1.);float F=.04+.96*pow(1.-k,5.);F=1.-(1.-F)*(1.-F);
F=mix(F*.45,clamp(F*mix(1.55,1.25,gece),0.,1.),d_);if(on<0.)F*=.35;vec3 y=textureLod(yans,kure(reflect(v,n)),.0).rgb;float a=F+(1.-F)*mix(.03,.10,d_);gl_FragColor=vec4(y*F,a);}`,
  o: { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }
});

const suM = M({
  v: `varying vec3 w_;void main(){vec4 w=modelMatrix*vec4(position,1.);w_=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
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

// ---------- model ----------
let Mbin, Ybin, Gbin, J, YJ, secili = 'gun';
const hazir = {}, sahneler = new T.Group(), mat = {}, bitkiM = [], yaprak = {}, villalar = [];
S.add(sahneler);
const ar = k => Ybin.ar(k) || Mbin.ar(k);
const parca = (ad, OL = 60) => parcaKur(T, ar, ad, OL);

// Dış mutfak ve duş (ek_X: 4 numara, ek_Y: ötekiler), havuz kapağı
const KP = { value: 0.34 };
let Xbin, Bbin, donMat = null;
function donanimKur() {
  const mx = kati(null), my = kati(null);
  mx.side = my.side = T.DoubleSide;
  const v4 = villalar.find(v => v.id === 4);
  v4.o.add(new T.Mesh(parcaKur(T, Xbin.ar, 'X'), mx));
  const y = new T.Mesh(parcaKur(T, Bbin.ar, 'Y', 140), my);
  y.frustumCulled = false;
  const zx = yamaKur(T, M, [[7, 8.6, 14, 16.1, 0.022, 0, 0, 1, 1]]), zy = yamaKur(T, M, Bbin.j.zemin);
  v4.o.add(zx);
  const km = kapakKur(T, M, YJ.havuz, KP);
  const kg = kuranglezKur(T, M, KUR, 20);
  sahneler.add(y, zy, km, kg);
  donMat = { X: mx, Y: my, XZ: zx.material, YZ: zy.material, H: km.material, K: kg.material };
}

function bitkiler() {
  const TX = { mese1: 'oak', mese2: 'oak', disb1: 'ash', disb2: 'aspen', kavak: 'aspen', cali1: 'ash', cali2: 'aspen', cali3: 'pine', cam1: 'pine', ley: 'pine' };
  const L = {};
  for (const b of YJ.b) { const [k, , x, y, z, sx, sz] = b; (L[k + '1'] ??= []).push([x, z, -y, sx, sz, 1, 0]); }
  for (const v of YJ.villa) for (const b of J.b) if (b[1] === 'E') (L[b[0] + '1'] ??= []).push([v[3] ? v[1] + 12.25 - b[2] : v[1] + b[2], b[4] + v[5], v[2] - b[3], b[5], b[6], 0.5, 0]);
  for (const v of YJ.villa) {
    const [k, x, z, h] = AGAC[v[0]];
    (L[k + '1'] ??= []).push([v[1] + x, v[5], v[2] + z, h, h, 1, v[0]]);
  }
  for (const kl in L) {
    const k = kl.slice(0, -1), lod = +kl.at(-1), q = L[kl], n = q.length;
    const I = new Float32Array(n * 4), I2 = new Float32Array(n * 4);
    q.forEach((v, i) => { I.set([v[0], v[1], v[2], v[5]], i * 4); I2.set([v[3], v[4], Math.cos(v[6]), Math.sin(v[6])], i * 4); });
    const ia = new T.InstancedBufferAttribute(I, 4), ib = new T.InstancedBufferAttribute(I2, 4);
    const VS = `attribute vec4 a1,a2;attribute vec3 renk;uniform float zaman,sil;varying vec3 r_;varying vec2 u_;void main(){vec3 p=position;vec3 ip=a1.xyz;vec3 w=vec3(p.x*a2.z+p.z*a2.w,p.y,-p.x*a2.w+p.z*a2.z)*vec3(a2.x,a2.y,a2.x);if(a2.y>4.45&&(ip.z>25.||ip.z<-6.||abs(ip.x-6.)>28.)){float f=smoothstep(sil,sil+5.,distance(ip.xz,cameraPosition.xz));w*=f<.6?0.:f;}if(a2.y>3.2){float f=smoothstep(3.,8.5,distance(ip.xz,cameraPosition.xz));w*=f<.5?0.:f;}float yk=w.y;${RUZ}w+=ip;r_=renk*a1.w*mix(${/^(cali|ley)/.test(k) ? '.55' : /^uz/.test(k) ? '.55' : '.85'},1.,smoothstep(0.,${/^uz/.test(k) ? '.35' : '.8'},yk));u_=uv;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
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
      const tam = y.length / 9, m_ = Math.round(tam * (/^cali/.test(k) ? (telefon ? 0.32 : 0.5) : telefon ? 0.6 : 1));
      const bs = (tam / m_) ** 0.42, P = new Float32Array(m_ * 12), V = new Float32Array(m_ * 8), X = new Uint32Array(m_ * 6);
      for (let i = 0; i < m_; i++) {
        for (let j = 0; j < 4; j++) {
          const a = j === 0 || j === 3 ? -1 : 1, b = j < 2 ? -1 : 1;
          for (let c = 0; c < 3; c++) P[i * 12 + j * 3 + c] = (y[i * 9 + c] + (a * y[i * 9 + 3 + c] + b * y[i * 9 + 6 + c]) * bs) / 20000;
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
      m.frustumCulled = false; bitkiM.push({ g, k: `y${lod}_${k}_`, t: 4, m: m_ }); sahneler.add(m);
    }
  }
}

function bitkiRenk(k) {
  for (const b of bitkiM) {
    const s = ar(b.k + k);
    if (!s) continue;
    let a = s;
    if (b.t === 4) {
      a = new Uint8Array(b.m * 12);
      for (let i = 0; i < b.m; i++) for (let j = 0; j < 4; j++) for (let c = 0; c < 3; c++) a[(i * 4 + j) * 3 + c] = s[i * 3 + c];
    } else a = s.slice();
    b.g.setAttribute('renk', new T.BufferAttribute(a, 3, true));
  }
}

const yerH = { value: null }, alanH = { value: null };
const yerM = M({
  u: { h: yerH, ...YOLU },
  v: `varying vec2 u_;void main(){u_=vec2((position.x+12.)/132.,(position.z+6.)/86.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  f: `uniform sampler2D h;uniform float gece;varying vec2 u_;${GUR}${YOL}${YOLS}void main(){gl_FragColor=vec4(yolS(texture2D(h,u_).rgb,u_*vec2(132.,86.)-vec2(12.,6.),gece),1.);}`
});
const alanM = M({
  u: { h: alanH, ...YOLU },
  v: `varying vec2 u_,p_;void main(){p_=position.xz-vec2(54.,33.);u_=(position.xz+75.)/vec2(265.,225.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  f: `uniform sampler2D h;uniform float gece;varying vec2 u_,p_;${GUR}${YOL}${YOLS}void main(){float d=length(p_);vec3 o=textureLod(h,vec2(.13,.12),5.).rgb*(.90+.13*gur(p_*.021)+.09*gur(p_*.13));gl_FragColor=vec4(mix(yolS(texture2D(h,u_).rgb,p_+vec2(54.,33.),gece),o,smoothstep(94.,108.,d)),1.-smoothstep(190.,330.,d));}`,
  o: { transparent: true, depthWrite: false }
});

let isikR, parlak;
function kur() {
  mat.A = kati(null); mat.B = kati(null); mat.C = kati(null); mat.D = kati(null); mat.E = kati(null); mat.G = kati(null);
  const gA = parca('A'), gB = parca('B'), gT = parca('tul'), gM = parca('mob'), gE = parca('E');
  const dm = new T.Mesh(parca('D', 140), mat.D);
  dm.frustumCulled = false; sahneler.add(dm);
  // 1, 2 ve 6 numaranın girişindeki geri çekilmiş duvarlar ve korkuluklar
  const gd = new T.Mesh(parcaKur(T, Gbin.ar, 'G', 140), mat.G);
  gd.frustumCulled = false; sahneler.add(gd);
  const tm = M({
    u: { h: mat.B.uniforms.h },
    v: `varying vec2 u_;void main(){u_=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
    f: `uniform sampler2D h;varying vec2 u_;void main(){gl_FragColor=vec4(texture2D(h,u_).rgb,.66);}`,
    o: { transparent: true, depthWrite: false, side: T.DoubleSide }
  });
  const g = camGeoKur(T, ar), ig = isikGeoKur(T, ar);
  isikR = { value: [new T.Vector3(), new T.Vector3()] };
  const im = M({
    u: { r: isikR },
    v: `attribute float t;varying float t_;void main(){t_=t;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,
    f: `uniform vec3 r[2];varying float t_;void main(){gl_FragColor=vec4(t_<.5?r[0]:r[1],1.);}`
  });

  for (const [id, x, y, m, a, z0, kot] of YJ.villa) {
    const o = new T.Group();
    o.position.set(m ? x + 12.25 : x, z0, y);
    if (m) o.scale.x = -1;
    for (const [ge, ma, ro] of [[gA, mat.A, 0], [gB, mat.B, 0], [gM, mat.C, 0], [ig, im, 0], [gT, tm, 2], [g, camM, 4], [gE, mat.E, 0]]) {
      const q = new T.Mesh(ge, ma); q.renderOrder = ro; o.add(q);
    }
    sahneler.add(o); o.updateMatrixWorld(true);
    villalar.push({ id, kot, a, z0, ayna: !!m, y, m: new T.Vector3(x + 6.1, 3.2 + z0, y + 5.4), o });
  }

  const sp = [], si = [];
  YJ.havuz.forEach(([a, b, c, d, z], i) => {
    const h = z - 0.13;
    sp.push(a, h, d, c, h, d, c, h, b, a, h, b);
    si.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  });
  const sg = new T.BufferGeometry();
  sg.setAttribute('position', new T.BufferAttribute(new Float32Array(sp), 3));
  sg.setIndex(si);
  const sm = new T.Mesh(sg, suM); sm.renderOrder = 3; sm.frustumCulled = false; sahneler.add(sm);

  const cm = (k, o) => {
    const q = ar(k), f = new Float32Array(q.length);
    for (let i = 0; i < f.length; i++) f[i] = q[i] * o;
    const gg = new T.BufferGeometry();
    gg.setAttribute('position', new T.BufferAttribute(f, 3));
    return gg;
  };
  const zm = new T.Mesh(cm('yerg', 0.01), yerM);
  zm.material.side = T.DoubleSide; zm.frustumCulled = false; sahneler.add(zm);

  const LP = [];
  for (const [x, y, w, s] of [[7, 2.45, 6.3, 0.95], [7.35, 1.85, 6.95, 0.95], [7.1, 2.8, 7.6, 0.95], [9.4, 3.13, 9.9, 0.4], [11.5, 3.13, 9.9, 0.4], [1.2, 3.13, 11.85, 0.4], [2.9, 3.13, 11.85, 0.4], [4.6, 3.13, 11.85, 0.4]]) {
    for (const v of YJ.villa) LP.push(v[3] ? v[1] + 12.25 - x : v[1] + x, y + v[5], v[2] + w, s);
  }
  const pg = new T.InstancedBufferGeometry();
  pg.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
  pg.setIndex([0, 1, 2, 0, 2, 3]);
  pg.setAttribute('a1', new T.InstancedBufferAttribute(new Float32Array(LP), 4));
  pg.instanceCount = LP.length / 4;
  parlak = new T.Mesh(pg, M({
    v: `attribute vec4 a1;varying vec2 q_;void main(){q_=position.xy;vec4 v=viewMatrix*vec4(a1.xyz,1.);v.xy+=position.xy*a1.w*1.3;v.z+=.3;gl_Position=projectionMatrix*v;}`,
    f: `varying vec2 q_;void main(){float d=length(q_);float a=pow(max(1.-d,0.),2.4);gl_FragColor=vec4(vec3(1.,.72,.42)*a*.45,0.);}`,
    o: { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor }
  }));
  parlak.frustumCulled = false; parlak.renderOrder = 5; parlak.visible = false; sahneler.add(parlak);

  const gk = new T.Mesh(new T.SphereGeometry(10, 48, 32), gokM);
  gk.frustumCulled = false; gk.renderOrder = -2; sahneler.add(gk);
  const ag = cm('dg', 0.02);
  alanM.side = T.DoubleSide;
  const am = new T.Mesh(ag, alanM); am.renderOrder = -1; am.frustumCulled = false; sahneler.add(am);
  bitkiler();
  donanimKur();
}

const dusuk = dusukMu(r), az_ = telefon || dusuk ? 2 : 4;
const DOKU = k => ({
  A: `A${az_}_${k}.webp`, B: `B2_${k}.webp`, C: `C2_${k}.webp`, D: `D${az_}_${k}.webp`,
  E: `E${telefon || dusuk ? 1 : 2}_${k}.webp`,
  G: `ek_G${telefon || dusuk ? '_m' : ''}_${k}.webp`,
  X: `ek_X_m_${k}.webp`, Y: `ek_Y${telefon || dusuk ? '_m' : ''}_${k}.webp`,
  XZ: `ek_X_z_${k}.webp`, YZ: `ek_Y_z_${k}.webp`, H: `ek_H_${k}.webp`, K: `ek_K_${k}.webp`,
  uzak: `uzak_${k}.webp`, yans: `yans_${k}.webp`, yer: `yer_${k}.webp`, alan: `alan2_${k}.webp`
});

async function isikYukle(k, say) {
  if (hazir[k]) return hazir[k];
  const d = DOKU(k);
  const e = await Promise.all(Object.entries(d).map(async ([a, u]) => [a, await doku(u, { say, sar: a === 'uzak' || a === 'yans', duz: a === 'uzak' || a === 'K' })]));
  return hazir[k] = Object.fromEntries(e);
}

function isikUygula(k) {
  const d = hazir[k];
  for (const a of 'ABCDEG') mat[a].uniforms.h.value = d[a];
  for (const a in donMat) { const u = donMat[a].uniforms; u.h.value = d[a]; if (u.h2) u.h2.value = d[a]; }
  U.uzak.value = d.uzak; U.yans.value = d.yans; yerH.value = d.yer; alanH.value = d.alan;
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
const enBoy = () => innerWidth / innerHeight;
const EV0 = () => enBoy() < 0.75
  ? { h: new T.Vector3(44, 0, 20), a: -0.9, e: 0.9, u: 178 }
  : { h: new T.Vector3(46, 0, 31), a: -0.18, e: 0.62, u: enBoy() < 1.2 ? 132 : 90 };
let b0 = EV0();
const K = { h: b0.h.clone(), a: b0.a, e: b0.e, u: b0.u };
const H = { h: b0.h.clone(), a: b0.a, e: b0.e, u: b0.u };
let secV = null, dokunuldu = false, siyah = 0;

// Dar ekranda kart açılınca villa, üst çubukla kart arasındaki boşluğun ortasına kayar
let oy = 0.045, oyH = 0.045;
function kayma() {
  oyH = innerHeight > 520 ? 0.045 : 0.02;
  if (secV && vkart && innerWidth < 760) {
    const ust = vkart.getBoundingClientRect().top;
    if (ust > 60) oyH = 0.5 - (ust + 64) / 2 / innerHeight;
  }
}

const altE = () => lim(Math.asin(lim(12 / K.u, 0, 0.95)), 0.10, 1.2);
function disKam() {
  const e = Math.max(K.e, altE()), c = Math.cos(e);
  kam.position.set(K.h.x + Math.sin(K.a) * c * K.u, K.h.y + Math.sin(e) * K.u, K.h.z + Math.cos(K.a) * c * K.u);
  kam.fov = enBoy() < 0.75 ? 44 : 36;
  kam.lookAt(K.h);
  kam.setViewOffset(innerWidth, innerHeight, 0, innerHeight * oy, innerWidth, innerHeight);
}

const kapakAdim = kapakDugme($('kapak'), KP, 1);
function ciz() {
  if (!siyah) { siyah = 1; cv.style.background = '#000'; }
  disKam();
  kam.updateProjectionMatrix(); kam.updateMatrixWorld();
  for (const v of villalar) v.o.children[2].visible = v.m.distanceTo(kam.position) < (telefon ? 75 : 130);
  r.render(S, kam);
}

function git(v) {
  dokun(); ipucu(0); secV = v; b0 = EV0();
  if (!v) {
    H.h.copy(b0.h); Object.assign(H, { a: b0.a, e: b0.e, u: b0.u });
    urlGuncelle({ villa: null });
  } else {
    H.h.set(v.m.x, 1.5 + v.z0, v.m.z + 3.2);
    H.a = -0.36; H.e = v.m.z < 20 ? 0.80 : 0.52; H.u = enBoy() < 0.75 ? 44 : 33;
    urlGuncelle({ villa: v.id });
  }
  isaretle();
}

// ---------- arayüz & villa bilgi kartı ----------
const yer = $('yer'), D_ = [], NK = [];
function dugme(v) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = v ? v.id : 'Tümü';
  b.ariaLabel = v ? `${v.id} numaralı villa` : 'Bütün yerleşim';
  b.addEventListener('click', () => git(v));
  yer.append(b);
  D_.push([v, b]);
}

function dugmeler() {
  dugme(null);
  for (const v of [...villalar].sort((a, b) => a.id - b.id)) {
    dugme(v);
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = v.id;
    b.ariaLabel = `${v.id} numaralı villaya yaklaş`;
    b.className = 'yok';
    b.addEventListener('click', () => git(v));
    $('nk').append(b);
    NK.push([v, b]);
  }
  isaretle();
}

const vkart = $('vkart');
$('vk-kapat')?.addEventListener('click', () => git(null));
$('vk-paylas')?.addEventListener('click', e => linkKopyala(e.currentTarget));

function isaretle() {
  $('alt').textContent = secV ? `${secV.id} numaralı villa` : 'Dokuz villa, 392–427 m²';
  for (const [v, b] of D_) b.ariaCurrent = v === secV ? 'true' : 'false';
  if (!vkart) return;
  if (!secV) { vkart.hidden = true; kayma(); return; }
  const siraTxt = secV.y < 15 ? 'Kuzey sırası' : 'Güney sırası';
  $('vk-bas').textContent = `${secV.id} numaralı villa`;
  $('vk-sira').textContent = siraTxt;
  $('vk-parsel').textContent = `${secV.a.toFixed(1).replace('.', ',')} m²`;
  $('vk-plan').textContent = secV.ayna ? 'Aynalı 5+1' : 'Standart 5+1';
  $('vk-ek').textContent = `, ${$('vk-parsel').textContent} alan, ${$('vk-plan').textContent}`;
  $('vk-talep').href = `./?villa=${secV.id}#iletisim`;
  $('vk-wa').href = `https://wa.me/${WA}?text=${encodeURIComponent(`Merhaba, Seki projesindeki ${secV.id} numaralı villa hakkında bilgi almak istiyorum.`)}`;
  vkart.hidden = false;
  kayma();
}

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
    if (degis || secili === k) return;
    degis = true; dokun(); $(k).ariaBusy = 'true';
    const y = setTimeout(() => {
      top_ = telefon ? 3.5e6 : 5.5e6; inen = 0; ilerle();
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
const dokun = () => { dokunuldu = true; }, al_ = $('sahne');
al_.addEventListener('pointerdown', e => { if (!P.size) yol = 0; P.set(e.pointerId, [e.clientX, e.clientY]); onU = 0; onM = null; dokun(); });
al_.addEventListener('click', e => { if (yol > 9) { e.stopPropagation(); e.preventDefault(); } }, true);
al_.addEventListener('pointermove', e => {
  const q = P.get(e.pointerId);
  if (!q) return;
  const dx = e.clientX - q[0], dy = e.clientY - q[1];
  yol += Math.abs(dx) + Math.abs(dy);
  if (yol > 9 && !al_.hasPointerCapture(e.pointerId)) try { al_.setPointerCapture(e.pointerId); } catch {}
  q[0] = e.clientX; q[1] = e.clientY; ipucu(0);
  if (P.size === 1) {
    if (e.shiftKey || e.buttons === 2) kaydir(dx, dy);
    else { H.a -= dx * 0.0062; H.e = lim(H.e + dy * 0.0048, 0.10, 1.5); }
  } else if (P.size === 2) {
    const [a, b] = [...P.values()];
    const u = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (onU) { yakin(onU / u); if (onM) kaydir(m[0] - onM[0], m[1] - onM[1]); }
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
  if (s) { e.preventDefault(); dokun(); H.a += s[0] * 0.14; H.e = lim(H.e + s[1] * 0.08, 0.10, 1.5); }
  if (e.key === '+' || e.key === '=') yakin(0.9);
  if (e.key === '-') yakin(1.1);
  if (e.key === 'Escape') git(null);
});
function yakin(k) { H.u = lim(H.u * k, 19, 195); }
function kaydir(dx, dy) {
  const o = 2 * Math.tan(kam.fov * Math.PI / 360) * K.u / innerHeight, s = Math.sin(K.a), c = Math.cos(K.a), d = 1 / Math.max(0.35, Math.sin(Math.max(K.e, altE())));
  H.h.x = lim(H.h.x - dx * o * c - dy * o * s * d, -4, 108);
  H.h.z = lim(H.h.z + dx * o * s - dy * o * c * d, -2, 68);
}

// ---------- döngü ----------
let kal = 1, sur = [], w0 = 0, hazirMi = false, son = 0;
function boyut() {
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * kal);
  r.setSize(innerWidth, innerHeight, false);
  kam.aspect = enBoy();
  w0 = innerWidth * 1e4 + innerHeight;
  kayma();
}

const v3 = new T.Vector3();
const valiEl = $('vali-yon');
function noktalar() {
  $('kuzey').style.transform = `rotate(${K.a}rad)`;
  for (const [v, b] of NK) {
    v3.set(v.m.x, 8.6 + v.z0, v.m.z).project(kam);
    const x = (v3.x + 1) / 2 * innerWidth, y = (1 - v3.y) / 2 * innerHeight;
    const a = v3.z < 1 && x > 14 && x < innerWidth - 14 && y > 74 && y < innerHeight - 130 && K.u > 42;
    b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    b.classList.toggle('yok', !a);
  }
  if (valiEl) {
    v3.set(50, 9.5, -18).project(kam);
    const x = (v3.x + 1) / 2 * innerWidth, y = (1 - v3.y) / 2 * innerHeight;
    const a = v3.z < 1 && x > 60 && x < innerWidth - 60 && y > 72 && y < innerHeight - 160 && K.u > 50;
    valiEl.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
    valiEl.classList.toggle('yok', !a);
  }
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
  const y = 1 - Math.exp(-d * (az ? 60 : 7));
  if (!dokunuldu && !az) H.a = b0.a + Math.sin(performance.now() / 11000) * (enBoy() < 0.75 ? 0.12 : 0.28);
  K.h.lerp(H.h, y * 0.7);
  K.a += (H.a - K.a) * y;
  K.e += (H.e - K.e) * y;
  K.u += (H.u - K.u) * y * 0.7;
  oy += (oyH - oy) * y;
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
    top_ = telefon ? 6.5e6 : 8.2e6;
    boyut();
    const [m, y, g, x, b] = await Promise.all([
      binAl('v/model.bin', sayac),
      binAl('v/yer.bin', sayac),
      binAl('v/ek_G.bin', sayac),
      binAl('v/ek_X.bin', sayac),
      binAl('v/ek_Y.bin', sayac),
      Promise.all(['oak', 'ash', 'aspen', 'pine'].map(async n => { yaprak[n] = await doku(n + '.webp', { say: 1, sar: 1 }); })),
      isikYukle(basIsik, 1)
    ]);
    Mbin = m; Ybin = y; Gbin = g; Xbin = x; Bbin = b; J = m.j; YJ = y.j;
    kur();
    isikUygula(basIsik);
    dugmeler();
    await new Promise(res => setTimeout(res));
    const vid = Number(urlParam('villa'));
    const secilen = vid && villalar.find(v => v.id === vid);
    if (secilen) git(secilen);
    ciz();
    hazirMi = true;
    $('sahne').style.background = '#8fa9c2';
    $('yuk').classList.add('yok');
    if (!secilen) ipucu(telefon ? 'Çevirmek için sürükleyin, villa numarasına dokunun' : 'Çevirmek için sürükleyin, yaklaşmak için villa numarasına basın');
    requestAnimationFrame(kare);
  } catch (e) {
    console.error(e);
    $('yy').textContent = 'Yüklenemedi. Bağlantınızı kontrol edip sayfayı yenileyin.';
    $('yb').parentNode.style.display = 'none';
  }
})();
