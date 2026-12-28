// Seki hikâye motoru: 9 villalık yerleşim, Cycles önceden hesaplı yüzeyler, 3B kesit ve 360° panorama
import * as T from './three.module.min.js';
import {
  $, lim, az, telefon, dusukMu, binAl, dokuYukle,
  KAR, KURE, GUR, RUZ, parcaKur, camGeoKur, isikGeoKur, YOL, YOLS, YOLU, yolDoku
} from './ortak.js?s=20261228v17';
import { ekKur, AGAC } from './ek.js?s=20261228v17';

const cv = $('c');
let r;
try {
  r = new T.WebGLRenderer({ canvas: cv, antialias: true, stencil: true, powerPreference: 'high-performance' });
} catch (e) {
  document.documentElement.classList.add('uc-yok');
  throw e;
}
r.outputColorSpace = T.LinearSRGBColorSpace;
r.toneMapping = T.NoToneMapping;
r.autoClear = true;

const S = new T.Scene();
const kam = new T.PerspectiveCamera(40, 1, 0.5, 1500);

let top_ = 1, inen = 0;
const sayac = n => { inen += n; };
const doku = (u, o = {}) => dokuYukle(T, r, u, { ...o, onBytes: o.say ? sayac : null });

// ---------- gölgelendiriciler ----------
const U = {
  zaman: { value: 0 },
  yans: { value: null },
  uzak: { value: null },
  yans2: { value: null },
  uzak2: { value: null },
  gece: { value: 0 },
  sil: { value: 0 },
  isin: { value: 0 }, // seçili ev kararır, içinden geçen hatlar öne çıkar
  gunes: { value: new T.Vector3(-0.623, 0.545, 0.561) }
};
const KURE_K = KAR + KURE;
const M = o => new T.ShaderMaterial({ uniforms: { ...U, ...o.u }, vertexShader: o.v, fragmentShader: o.f, ...o.o });

// Kesit bodruma inerken terastaki eşyalar 1,55 m'ye kadar yerinde kalır: öne çıkan villanın (4) izi, dünya koordinatı
const DISKOT = '1.05', EVICI = `bool evIci(vec2 p){p-=vec2(29.068,34.291);return p.x>-.06&&p.x<12.31&&p.y<(p.x<5.86?11.16:p.x<8.6?8.76:9.11);}`;
function kati(k = {}) {
  return M({
    u: { h: { value: null }, h2: { value: null }, kesit: k.kesit ?? { value: 1e4 }, ac: k.ac ?? { value: 0 }, hk: { value: null } },
    v: `attribute vec4 yn;varying vec2 u_;varying vec3 n_,w_;varying float g_;void main(){vec4 w=modelMatrix*vec4(position,1.);u_=uv;n_=mat3(modelMatrix)*yn.xyz;g_=yn.w;w_=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    f: `uniform sampler2D h,h2,hk,yans,yans2;uniform float gece,kesit,ac,isin;varying vec2 u_;varying vec3 n_,w_;varying float g_;${KURE_K}${k.kesit ? EVICI : ''}void main(){${k.kesit ? `if(w_.y>kesit&&(w_.y>${DISKOT}||evIci(w_.xz)))discard;if(!gl_FrontFacing){gl_FragColor=vec4(.13,.14,.145,1.);return;}` : ''}vec3 c=iki(h,h2,u_,gece);${k.ic ? 'if(ac>.002)c=mix(c,texture2D(hk,u_).rgb,ac);' : ''}
if(g_>.01){vec3 v=normalize(w_-cameraPosition),n=normalize(n_);float q=clamp(-dot(v,n),0.,1.);float F=(.035+.75*pow(1.-q,5.))*g_;vec3 y=ikil(yans,yans2,kure(reflect(v,n)),4.5*(1.-g_),gece);c=c*(1.-F*.6)+y*F*.8;}${k.kesit ? 'if(isin>.002)c=mix(c,vec3(.035,.055,.07)+dot(c,vec3(.3,.5,.2))*vec3(.20,.27,.31),isin);' : ''}gl_FragColor=vec4(c,1.);}`,
    o: k.kesit ? { side: T.DoubleSide } : {}
  });
}

const camY = (k = {}) => M({
  u: { kesit: k.kesit ?? { value: 1e4 } },
  v: `attribute vec4 yn;varying vec3 n_,w_;varying float d_;void main(){vec4 w=modelMatrix*vec4(position,1.);n_=mat3(modelMatrix)*yn.xyz;d_=yn.w;w_=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `uniform sampler2D yans,yans2;uniform float gece,kesit;varying vec3 n_,w_;varying float d_;${KURE_K}${GUR}void main(){if(w_.y>kesit)discard;vec3 v=normalize(w_-cameraPosition),n=normalize(n_);float on=-dot(v,n);if(on<0.)n=-n;vec2 q=vec2(w_.x+w_.z,w_.y);n=normalize(n+.010*vec3(gur(q*1.3)-.5,gur(q*1.1+7.)-.5,gur(q*1.2+3.)-.5));float k=clamp(-dot(v,n),0.,1.);float F=.04+.96*pow(1.-k,5.);F=1.-(1.-F)*(1.-F);
F=mix(F*.45,clamp(F*mix(1.55,1.25,gece),0.,1.),d_);if(on<0.)F*=.35;vec3 y=ikil(yans,yans2,kure(reflect(v,n)),0.,gece);float a=F+(1.-F)*mix(.03,.10,d_);gl_FragColor=vec4(y*F,a);}`,
  o: { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }
});

const suM = M({
  v: `varying vec3 w_;void main(){vec4 w=modelMatrix*vec4(position,1.);w_=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  f: `uniform sampler2D yans,yans2;uniform float zaman,gece;uniform vec3 gunes;varying vec3 w_;${KURE_K}${GUR}
float yk(vec2 p){float t=zaman*.55;return gur(p*1.7+vec2(t,t*.6))*.6+gur(p*3.6-vec2(t*.8,-t))*.28+gur(p*8.+vec2(-t,t*1.4))*.10;}
void main(){vec3 v=normalize(w_-cameraPosition);float uz=length(w_-cameraPosition),g=.055/(1.+uz*.022);vec2 p=w_.xz;float e=.05,a=yk(p),b=yk(p+vec2(e,0)),c=yk(p+vec2(0,e));vec3 n=normalize(vec3((a-b)/e*g,1.,(a-c)/e*g));
float k=clamp(-dot(v,n),0.,1.);float F=clamp((.02+.98*pow(1.-k,5.))*1.6,0.,1.);vec3 R=reflect(v,n);R.y=abs(R.y);vec3 y=ikil(yans,yans2,kure(R),0.,gece);float s=pow(max(dot(R,gunes),0.),900.)*(1.-gece)*1.6;gl_FragColor=vec4(y*F+s,F+.03);}`,
  o: { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }
});

const gokM = M({
  v: `varying vec3 d_;void main(){d_=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  f: `uniform sampler2D uzak,uzak2;uniform float gece;varying vec3 d_;${KURE_K}void main(){vec2 u=kure(normalize(d_));gl_FragColor=vec4(ikil(uzak,uzak2,vec2(u.x,u.y/.625),0.,gece),1.);}`,
  o: { side: T.BackSide, depthWrite: false, depthTest: true }
});

const SECILI = 4, KES = { value: 1e4 }, AC = { value: 0 };

// ---------- model ----------
let Mbin, Ybin, Gbin, J, YJ;
const sahneler = new T.Group();
S.add(sahneler);
const ar = k => Ybin.ar(k) || Mbin.ar(k);
const parca = (ad, OL = 60) => parcaKur(T, ar, ad, OL);

const mat = {}, bitkiM = [], yaprak = {};

function bitkiler() {
  const TX = { mese1: 'oak', mese2: 'oak', disb1: 'ash', disb2: 'aspen', kavak: 'aspen', cali1: 'ash', cali2: 'aspen', cali3: 'pine', cam1: 'pine', ley: 'pine' };
  const L = {};
  for (const b of YJ.b) { const [k, , x, y, z, sx, sz] = b; (L[k + '1'] ??= []).push([x, z, -y, sx, sz, 1, 0]); }
  for (const v of YJ.villa) for (const b of J.b) if (b[1] === 'E') (L[b[0] + '1'] ??= []).push([v[3] ? v[1] + 12.25 - b[2] : v[1] + b[2], b[4] + v[5], v[2] - b[3], b[5], b[6], 0.5, 0]);
  // her bahçede teslim günü hazır bir ağaç; öne çıkan villada ayrıntılı hâli
  for (const v of YJ.villa) {
    const [k, x, z, h] = AGAC[v[0]];
    (L[k + (v[0] === SECILI ? '0' : '1')] ??= []).push([v[1] + x, v[5], v[2] + z, h, h, 1, v[0]]);
  }
  for (const kl in L) {
    const k = kl.slice(0, -1), lod = +kl.at(-1), q = L[kl], n = q.length;
    const I = new Float32Array(n * 4), I2 = new Float32Array(n * 4);
    q.forEach((v, i) => { I.set([v[0], v[1], v[2], v[5]], i * 4); I2.set([v[3], v[4], Math.cos(v[6]), Math.sin(v[6])], i * 4); });
    const ia = new T.InstancedBufferAttribute(I, 4), ib = new T.InstancedBufferAttribute(I2, 4);
    const VS = `attribute vec4 a1,a2;attribute vec3 renk,renk2;uniform float zaman,sil,gece;varying vec3 r_;varying vec2 u_;void main(){vec3 p=position;vec3 ip=a1.xyz;vec3 w=vec3(p.x*a2.z+p.z*a2.w,p.y,-p.x*a2.w+p.z*a2.z)*vec3(a2.x,a2.y,a2.x);if(a2.y>3.7&&(ip.z>25.||ip.z<-6.||abs(ip.x-6.)>28.)){float f=smoothstep(sil,sil+5.,distance(ip.xz,cameraPosition.xz));w*=f<.6?0.:f;}if(a2.y>3.2){float f=smoothstep(3.,8.5,distance(ip.xz,cameraPosition.xz));w*=f<.5?0.:f;}float yk=w.y;${RUZ}w+=ip;r_=mix(renk,renk2,gece)*a1.w*mix(${/^(cali|ley)/.test(k) ? '.55' : /^uz/.test(k) ? '.55' : '.85'},1.,smoothstep(0.,${/^uz/.test(k) ? '.35' : '.8'},yk));u_=uv;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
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
  const ad = k === 'aks' ? 'renk2' : 'renk';
  for (const b of bitkiM) {
    const s = ar(b.k + k);
    if (!s) continue;
    let a = s;
    if (b.t === 4) {
      a = new Uint8Array(b.m * 12);
      for (let i = 0; i < b.m; i++) for (let j = 0; j < 4; j++) for (let c = 0; c < 3; c++) a[(i * 4 + j) * 3 + c] = s[i * 3 + c];
    } else a = s.slice();
    b.g.setAttribute(ad, new T.BufferAttribute(a, 3, true));
  }
}

const yerH = { value: null }, alanH = { value: null }, yerH2 = { value: null }, alanH2 = { value: null };
const yerM = M({
  u: { h: yerH, h2: yerH2, ...YOLU },
  v: `varying vec2 u_;void main(){u_=vec2((position.x+12.)/132.,(position.z+6.)/86.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  f: `uniform sampler2D h,h2;uniform float gece;varying vec2 u_;${KAR}${GUR}${YOL}${YOLS}void main(){gl_FragColor=vec4(yolS(iki(h,h2,u_,gece),u_*vec2(132.,86.)-vec2(12.,6.),gece),1.);}`
});
const alanM = M({
  u: { h: alanH, h2: alanH2, ...YOLU },
  v: `varying vec2 u_,p_;void main(){p_=position.xz-vec2(54.,33.);u_=(position.xz+75.)/vec2(265.,225.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  f: `uniform sampler2D h,h2;uniform float gece;varying vec2 u_,p_;${KAR}${GUR}${YOL}${YOLS}void main(){float d=length(p_);vec3 o=ikil(h,h2,vec2(.13,.12),5.,gece)*(.90+.13*gur(p_*.021)+.09*gur(p_*.13));gl_FragColor=vec4(mix(yolS(iki(h,h2,u_,gece),p_+vec2(54.,33.),gece),o,smoothstep(94.,108.,d)),1.-smoothstep(190.,330.,d));}`,
  o: { transparent: true, depthWrite: false }
});

let isikR, parlak, donanim = null;
const villalar = [];

function kur() {
  mat.A = kati(); mat.B = kati(); mat.C = kati(); mat.D = kati(); mat.E = kati(); mat.G = kati();
  const kk = { kesit: KES, ac: AC };
  mat.A_ = kati(kk); mat.E_ = kati(kk); mat.B_ = kati({ ...kk, ic: 1 });
  const gA = parca('A'), gB = parca('B'), gT = parca('tul'), gM = parca('mob'), gE = parca('E');
  const dm = new T.Mesh(parca('D', 140), mat.D);
  dm.frustumCulled = false; sahneler.add(dm);
  // 1, 2 ve 6 numaranın girişindeki geri çekilmiş duvarlar ve korkuluklar
  const gd = new T.Mesh(parcaKur(T, Gbin.ar, 'G', 140), mat.G);
  gd.frustumCulled = false; sahneler.add(gd);
  const tul = k => M({
    u: { h: mat.B.uniforms.h, h2: mat.B.uniforms.h2, kesit: k },
    v: `varying vec2 u_;varying float y_;void main(){u_=uv;vec4 w=modelMatrix*vec4(position,1.);y_=w.y;gl_Position=projectionMatrix*viewMatrix*w;}`,
    f: `uniform sampler2D h,h2;uniform float gece,kesit;varying vec2 u_;varying float y_;${KAR}void main(){if(y_>kesit)discard;gl_FragColor=vec4(iki(h,h2,u_,gece),.66);}`,
    o: { transparent: true, depthWrite: false, side: T.DoubleSide }
  });
  const g = camGeoKur(T, ar), ig = isikGeoKur(T, ar);
  isikR = { value: [new T.Vector3(), new T.Vector3()] };
  const TUM = { value: 1e4 }, tm = tul(TUM), tm_ = tul(KES), camM = camY(), camM_ = camY({ kesit: KES });
  const imY = k => M({
    u: { r: isikR, kesit: k },
    v: `attribute float t;varying float t_,y_;void main(){t_=t;vec4 w=modelMatrix*vec4(position,1.);y_=w.y;gl_Position=projectionMatrix*viewMatrix*w;}`,
    f: `uniform vec3 r[2];uniform float kesit;varying float t_,y_;void main(){if(y_>kesit)discard;gl_FragColor=vec4(t_<.5?r[0]:r[1],1.);}`
  });
  const im = imY(TUM), im_ = imY(KES);

  for (const [id, x, y, m, a, z0, kot] of YJ.villa) {
    const o = new T.Group();
    o.position.set(m ? x + 12.25 : x, z0, y);
    if (m) o.scale.x = -1;
    const list = id === SECILI
      ? [[gA, mat.A_, 0], [gB, mat.B_, 0], [gM, mat.C, 0], [ig, im_, 0], [gT, tm_, 2], [g, camM_, 4], [gE, mat.E_, 0]]
      : [[gA, mat.A, 0], [gB, mat.B, 0], [gM, mat.C, 0], [ig, im, 0], [gT, tm, 2], [g, camM, 4], [gE, mat.E, 0]];
    for (const [ge, ma, ro] of list) { const q = new T.Mesh(ge, ma); q.renderOrder = ro; o.add(q); }
    sahneler.add(o); o.updateMatrixWorld(true);
    villalar.push({ id, kot, a, z0, m: new T.Vector3(x + 6.1, 3.2 + z0, y + 5.4), o });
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
  const sm = new T.Mesh(sg, suM);
  sm.renderOrder = 3; sm.frustumCulled = false; sahneler.add(sm);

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
    f: `varying vec2 q_;uniform float gece;void main(){float d=length(q_);float a=pow(max(1.-d,0.),2.4)*gece*gece;gl_FragColor=vec4(vec3(1.,.72,.42)*a*.45,0.);}`,
    o: { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor }
  }));
  parlak.frustumCulled = false; parlak.renderOrder = 5; parlak.visible = false; sahneler.add(parlak);

  const gk = new T.Mesh(new T.SphereGeometry(10, 48, 32), gokM);
  gk.frustumCulled = false; gk.renderOrder = -2; sahneler.add(gk);
  const ag = cm('dg', 0.02);
  alanM.side = T.DoubleSide;
  const am = new T.Mesh(ag, alanM);
  am.renderOrder = -1; am.frustumCulled = false; sahneler.add(am);
  bitkiler();
}

const EKSET = ['X'];
const dusuk = dusukMu(r);
const kucuk = telefon || dusuk, ek = kucuk ? '_m' : '';
const DOKU = k => ({
  A: `A${kucuk ? 2 : 4}_${k}.webp`,
  B: `B2_${k}.webp`,
  C: `C2_${k}.webp`,
  D: `D${kucuk ? 2 : 4}_${k}.webp`,
  E: `E${kucuk ? 1 : 2}_${k}.webp`,
  G: `ek_G${ek}_${k}.webp`,
  uzak: `uzak${ek}_${k}.webp`,
  yans: `yans_${k}.webp`,
  yer: `yer${ek}_${k}.webp`,
  alan: `alan2${ek}_${k}.webp`
});

const isikVar = {};
let gunIstek = null;

async function isikYukle(k, say) {
  if (isikVar[k]) return;
  const e = await Promise.all(Object.entries(DOKU(k)).map(async ([a, u]) => [a, await doku(u, { say, sar: a === 'uzak' || a === 'yans', duz: a === 'uzak' })]));
  const d = Object.fromEntries(e), n = k === 'aks' ? 'h2' : 'h';
  for (const a of 'ABCDEG') mat[a].uniforms[n].value = d[a];
  mat.E_.uniforms[n].value = d.E; mat.A_.uniforms[n].value = d.A; mat.B_.uniforms[n].value = d.B;
  if (k === 'aks') {
    U.uzak2.value = d.uzak; U.yans2.value = d.yans; yerH2.value = d.yer; alanH2.value = d.alan;
  } else {
    U.uzak.value = d.uzak; U.yans.value = d.yans; yerH.value = d.yer; alanH.value = d.alan;
    mat.B_.uniforms.hk.value = mat.B_.uniforms.hk.value ?? d.B;
  }
  isikVar[k] = true;
  if (!YOLU.yolv.value) yolDoku(T, r).catch(() => {});
  if (k === 'gun') doku('Bk_gun.webp').then(t => { mat.B_.uniforms.hk.value = t; }).catch(() => {});
}

// Gündüz dokuları yalnız kaydırma yaklaşınca indirilir (ilk açılışta ~4-5 MB tasarruf)
function gunHazirla() {
  if (isikVar.gun || gunIstek) return;
  gunIstek = isikYukle('gun', false).catch(e => { console.error(e); gunIstek = null; });
}

// ---------- 360 ----------
const PANO = {
  galeri: { p: [7.2, 1.6, 5.0], yon: 0, egim: -0.03 },
  salon: { p: [3.75, 1.55, 6.0], yon: 0.72, egim: -0.02 },
  ust: { p: [7.2, 5.1, 3.95], yon: 0, egim: -0.16 },
  yatak: { p: [2.95, 5.05, 8.5], yon: -0.72, egim: -0.12 },
  havuz: { p: [9.3, 1.6, 20.2], yon: 2.75, egim: 0.03 }
};
const PS = new T.Scene();
const pk = { a: { value: null }, b: { value: null }, g: { value: 0 } };
const pm = new T.Mesh(new T.SphereGeometry(5, 64, 40), new T.ShaderMaterial({
  uniforms: pk,
  vertexShader: `varying vec3 d_;void main(){d_=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader: `uniform sampler2D a,b;uniform float g;varying vec3 d_;${KURE_K}void main(){gl_FragColor=vec4(ikil(a,b,kure(normalize(d_)),0.,g),1.);}`,
  side: T.BackSide, depthTest: false, depthWrite: false
}));
pm.frustumCulled = false; PS.add(pm);
const pd = {};
const panoYukle = k => pd[k] ??= doku(`p_${k}.webp`, { sar: 1, duz: 1 }).catch(e => { delete pd[k]; throw e; });
let pn = null, bak = { y: 0, p: 0 }, bakH = { y: 0, p: 0 }, pgec = 1;

async function panoSec(k, ani) {
  const t = await panoYukle(k);
  const q = PANO[k];
  if (!pn || ani) { pk.a.value = pk.b.value = t; pk.g.value = 0; pgec = 1; }
  else { pk.a.value = pk.b.value; pk.b.value = t; pgec = 0; }
  pn = k;
  bakH = { y: q.yon, p: q.egim };
  bak = { y: q.yon + (ani ? 0 : 0.25), p: q.egim };
  if (pgec === 1) pk.a.value = t;
}

// ---------- kamera ----------
const kar = t => t * t * (3 - 2 * t);
const enBoy = () => innerWidth / innerHeight;
const dik = () => enBoy() < 0.8;
let DUR = [], K = null;
const ALAN = ['hx', 'hy', 'hz', 'a', 'e', 'u', 'f', 'g', 'k', 'ac', 'kx', 'ky', 'kp', 'st', 'bo'];

function duraklar(D) {
  DUR = D.map(d => {
    const q = { kx: 0, ky: 0, ac: 0, kp: .34, st: 0, bo: 0, k: 99, ...d, ...(dik() ? { kx: 0, ...d.d } : {}) };
    delete q.d;
    return q;
  });
}

function ara_(s) {
  let i = 0;
  while (i < DUR.length - 2 && s > DUR[i + 1].s) i++;
  const a = DUR[i], b = DUR[i + 1] ?? a;
  const t = kar(lim((s - a.s) / ((b.s - a.s) || 1), 0, 1));
  const o = {};
  for (const n of ALAN) {
    o[n] = n === 'u' || n === 'k'
      ? Math.exp(Math.log(a[n]) * (1 - t) + Math.log(b[n]) * t)
      : a[n] + (b[n] - a[n]) * t;
  }
  return o;
}

let sapma = 0, sapH = 0, hedefS = 0;
function kamKur(o) {
  const a = o.a + sapma, c = Math.cos(o.e);
  kam.position.set(o.hx + Math.sin(a) * c * o.u, o.hy + Math.sin(o.e) * o.u, o.hz + Math.cos(a) * c * o.u);
  kam.fov = o.f;
  kam.lookAt(o.hx, o.hy, o.hz);
  kam.setViewOffset(innerWidth, innerHeight, -innerWidth * o.kx, innerHeight * o.ky, innerWidth, innerHeight);
  const v = villalar.find(v => v.id === SECILI);
  KES.value = o.k > 60 ? 1e4 : v.z0 + o.k;
  AC.value = o.ac;
  if (donanim) { donanim.EK.kp.value = o.kp; donanim.EK.st.value = o.st; donanim.EK.bo.value = o.bo; donanim.ciz(); }
  U.isin.value = o.st * .92;
  U.gece.value = !isikVar.gun ? 1 : !isikVar.aks ? 0 : lim(o.g, 0, 1);
  const g = U.gece.value;
  isikR.value[0].set(0.97 + 0.03 * g, 0.95 - 0.01 * g, 0.90 - 0.10 * g);
  isikR.value[1].set(1, 0.96 - 0.01 * g, 0.88 - 0.06 * g);
  parlak.visible = g > 0.02;
  U.sil.value = Math.max(0, o.u - 9) * (1 - lim((o.e - 0.22) / 0.2, 0, 1));
}

let icerde = 0, siyah = 0;
function ciz() {
  if (!siyah) { siyah = 1; cv.style.background = '#000'; }
  if (icerde > 0.5 && pn) {
    kam.clearViewOffset();
    const y = bak.y, p = bak.p;
    kam.fov = innerWidth < innerHeight ? Math.min(92, Math.max(80, 2 * Math.atan(0.5543 * innerHeight / innerWidth) * 180 / Math.PI)) : 66;
    kam.position.set(0, 0, 0);
    kam.lookAt(-Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p));
    kam.updateProjectionMatrix(); kam.updateMatrixWorld();
    r.render(PS, kam);
    return;
  }
  kamKur(K);
  kam.updateProjectionMatrix(); kam.updateMatrixWorld();
  for (const v of villalar) v.o.children[2].visible = v.m.distanceTo(kam.position) < (telefon ? 60 : 130);
  r.render(S, kam);
}

let kal = 1, sur = [], w0 = 0, son = 0, hazirMi = false, gorunur = true;
function boyut() {
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * kal);
  r.setSize(innerWidth, innerHeight, false);
  kam.aspect = enBoy();
  w0 = innerWidth;
}

const v3 = new T.Vector3(), ISARET = [];
function isaretle() {
  for (const q of ISARET) {
    if (q.grup && !q.grup.acik) continue;
    v3.set(...q.p).project(kam);
    q.el.style.transform = `translate(${((v3.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - v3.y) / 2 * innerHeight).toFixed(1)}px) translate(-50%,-50%)`;
    q.el.style.visibility = v3.z < 1 ? 'visible' : 'hidden';
  }
}

function adim(d) {
  U.zaman.value += az ? 0 : d;
  const y = 1 - Math.exp(-d * (az ? 60 : 7.5));
  const h = ara_(hedefS);
  if (!K) K = { ...h };
  else for (const n of ALAN) K[n] += (h[n] - K[n]) * y;
  sapH *= Math.exp(-d * 0.6);
  sapma += (sapH - sapma) * y;
  if (pgec < 1) {
    pgec = Math.min(1, pgec + d / 0.7);
    pk.g.value = pgec;
    if (pgec === 1) { pk.a.value = pk.b.value; pk.g.value = 0; }
  }
  bak.y += (bakH.y - bak.y) * y;
  bak.p += (bakH.p - bak.p) * y;
  ciz();
  isaretle();
}

function kare(t) {
  requestAnimationFrame(kare);
  if (!hazirMi || !gorunur || document.hidden) { son = t; return; }
  const ham = t - son, d = Math.min(0.05, ham / 1000);
  son = t;
  if (innerWidth !== w0) boyut();
  adim(d);
  sur.push(ham);
  if (sur.length > 50) {
    sur.sort((a, b) => a - b);
    const o = sur[25]; sur = [];
    if (o > 30 && kal > 0.55) { kal = Math.max(0.55, kal * 0.85); boyut(); adim(0); }
  }
}

cv.addEventListener('webglcontextlost', e => {
  e.preventDefault();
  hazirMi = false;
  document.documentElement.classList.add('uc-yok');
  try { if (!dusuk) { sessionStorage.setItem('villa-dusuk', '1'); location.reload(); } } catch {}
});

export async function baslat() {
  top_ = telefon ? 5.2e6 : 6.6e6;
  boyut();
  const [m, y, g] = await Promise.all([
    binAl('v/model.bin', sayac),
    binAl('v/yer.bin', sayac),
    binAl('v/ek_G.bin', sayac),
    Promise.all(['oak', 'ash', 'aspen', 'pine'].map(async n => { yaprak[n] = await doku(n + '.webp', { say: 1, sar: 1 }); }))
  ]);
  Mbin = m; Ybin = y; Gbin = g; J = m.j; YJ = y.j;
  kur();
  bitkiRenk('gun');
  bitkiRenk('aks');
  await isikYukle('aks', 1);
  hazirMi = true;
  requestAnimationFrame(kare);
  ekKur({ r, U, M, kati, KES, villalar, havuz: YJ.havuz, secili: SECILI, kucuk, set: EKSET, bodrum: true }).then(e => { donanim = e; }).catch(console.error);
  return YJ;
}

export const M_ = {
  T, duraklar, ISARET, panoSec, panoYukle, PANO, telefon, az, dik, lim, gunHazirla,
  get villalar() { return villalar; },
  set s(v) { hedefS = v; },
  get s() { return hedefS; },
  set icerde(v) { icerde = v; },
  get icerde() { return icerde; },
  set gorunur(v) { gorunur = v; },
  cek(dx, dy) {
    if (icerde > 0.5) {
      const o = kam.fov * Math.PI / 180 / innerHeight;
      bakH.y -= dx * o;
      bakH.p = lim(bakH.p + dy * o, -1.2, 1.3);
    } else sapH = lim(sapH - dx * 0.004, -0.9, 0.9);
  },
  boyut, adim,
  get K() { return K; },
  set K(v) { K = v; },
  ilerleme: () => inen / top_,
  r, U, isikVar, kam,
  get ek() { return donanim; }
};
