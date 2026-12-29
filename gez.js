// Seki içinde yürü: Cycles ışık + gerçek zamanlı ayna/parke yansıması, oda adları, rehberli tur anlatımı, native <dialog> kat planı
import * as T from './three.module.min.js';
import {
  $, lim, az, telefon, dusukMu, binAl, dokuYukle,
  KURE, GUR, RUZ, parcaKur, camGeoKur, isikGeoKur,
  fotografla, urlParam, urlGuncelle, swKayit, dialogFallback, YOL, YOLV, YOLU, yolDoku
} from './ortak.js?s=20261229v18';
import { yamaKur, kapakKur, kapakDugme, kuranglezKur, KURV } from './ek.js?s=20261229v18';

swKayit();
dialogFallback();

// Kat planı SVG'lerini tek kaynaktan klonla (4× HTML tekrarı yerine tek kaynak)
{
  const tz = $('tpl-pz'), tu = $('tpl-pu'), tb = $('tpl-pb');
  if (tz && tu) {
    const okSvg = r => `<g class="ok"><path d="M0 0L-62 -150A162 162 0 0 1 62 -150Z" fill="#0d7f86" opacity=".28"/><circle r="${r}" fill="#0d7f86" stroke="#fff" stroke-width="12"/></g>`;
    const kurSvg = (tpl, id, cls, r, okId, vb = '-14 -14 1253 1290') => {
      const s = tpl.content.firstElementChild.cloneNode(true);
      s.id = id;
      s.setAttribute('class', cls);
      s.setAttribute('viewBox', vb);
      s.insertAdjacentHTML('beforeend', okSvg(r));
      if (okId) s.querySelector('.ok').id = okId;
      return s;
    };
    const mini = $('mini'), VB = '-190 -14 1625 1150';
    mini.append(kurSvg(tz, 'pz', 'pl mn', 46, 'oz'));
    const pu = kurSvg(tu, 'pu', 'pl mn', 46, 'ou');
    pu.hidden = true;
    const pb = kurSvg(tb, 'pb', 'pl mn', 46, 'ob', VB);
    pb.hidden = true;
    mini.append(pu, pb);
    $('plan-z').append(kurSvg(tz, 'bz', 'pl bu', 30));
    $('plan-u').append(kurSvg(tu, 'bu', 'pl bu', 30));
    $('plan-b').append(kurSvg(tb, 'bb', 'pl bu', 30, null, VB));
  }
}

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
const kam = new T.PerspectiveCamera(60, 1, 0.045, 900);

let top_ = 1, inen = 0;
const ilerle = () => { $('yb').style.width = Math.min(100, inen / top_ * 100) + '%'; };
const sayac = n => { inen += n; ilerle(); };
const doku = (u, o = {}) => dokuYukle(T, r, u, { ...o, onBytes: o.say ? sayac : null });

// ---------- gölgelendiriciler ----------
const U = { disK: { value: 1 }, zaman: { value: 0 }, yans: { value: null }, uzak: { value: null }, gece: { value: 0 }, sil: { value: 0 }, gunes: { value: new T.Vector3(-0.623, 0.545, 0.561) } };
const M = o => new T.ShaderMaterial({ uniforms: { ...U, ...o.u }, vertexShader: o.v, fragmentShader: o.f, ...o.o });

function kati(harita, su) {
  return M({
    u: { h: { value: harita } },
    v: `attribute vec4 yn;varying vec2 u_;varying vec3 n_,w_;varying float g_;void main(){vec4 w=vec4(position,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
w=modelMatrix*w;u_=uv;n_=mat3(modelMatrix)*yn.xyz;g_=yn.w;w_=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    f: `uniform sampler2D h,yans;uniform float zaman,disK;varying vec2 u_;varying vec3 n_,w_;varying float g_;${KURE}void main(){${KOVA.replace('!(w_.x<9.262&&n_.x<-.5||w_.x<9.2495&&n_.y>.5)&&','')}vec2 u=u_;${su ? `if(w_.y<-.14&&g_<.01){float a=zaman*.9;u+=vec2(sin(w_.x*3.1+a)+sin(w_.z*4.3-a*1.3),cos(w_.z*3.7+a*1.1)+sin(w_.x*5.1+a))*.00028*smoothstep(-.14,-.6,w_.y);}` : ''}
vec3 c=texture2D(h,u).rgb;c=c*disK/(1.+c*(disK-1.));if(g_>.01){vec3 v=normalize(w_-cameraPosition),n=normalize(n_);float k=clamp(-dot(v,n),0.,1.);float F=(.035+.75*pow(1.-k,5.))*g_;vec3 y=textureLod(yans,kure(reflect(v,n)),4.5*(1.-g_)).rgb;c=c*(1.-F*.6)+y*F*${su ? '1.' : '.8'};}gl_FragColor=vec4(c,1.);}`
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

// ---------- dış model ----------
let Mbin, Ibin, J, IJ, secili = 'gun';
const hazir = {}, sahneler = new T.Group(), mat = {}, bitkiM = [], BITKI = [], yaprak = {};
S.add(sahneler);
const ar = k => Mbin.ar(k);
const ia_ = k => Ibin.ar(k);
const parca = ad => parcaKur(T, ar, ad, 60);
const komsuMat = () => [0, -18.25, 18.25].map(x => new T.Matrix4().makeTranslation(x, x ? -0.004 : 0, 0));

function coklu(g, m, n = 3) {
  const o = new T.InstancedMesh(g, m, n);
  komsuMat().slice(0, n).forEach((q, i) => o.setMatrixAt(i, q));
  o.frustumCulled = false; o.matrixAutoUpdate = false; sahneler.add(o);
  return o;
}
function komsu(g, m) {
  const o = new T.InstancedMesh(g, m, 2);
  [1, 2].forEach((k, i) => o.setMatrixAt(i, komsuMat()[k]));
  o.frustumCulled = false; o.matrixAutoUpdate = false; sahneler.add(o);
  return o;
}

const IC_KES = `if(wd_.x>.02&&wd_.x<12.23&&wd_.y<6.95&&wd_.y>-.02&&wd_.z>.02&&wd_.z<12.58&&!(wd_.z>11.08&&wd_.y<3.2)&&!(wd_.x>5.8&&wd_.x<8.95&&wd_.z<1.5)&&!(wd_.x>5.8&&wd_.z>8.72&&(wd_.y<3.18&&wd_.z>9.05||wd_.x<8.65||wd_.z>10.68))&&!(wd_.y<1.&&wd_.z>4.3&&wd_.z<5.1&&wd_.x>7.3&&wd_.x<8.8))discard;`;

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
    const VS = `attribute vec4 a1,a2;attribute vec3 renk;uniform float zaman,sil;varying vec3 r_,wd_;varying vec2 u_;void main(){vec3 p=position;vec3 ip=a1.xyz;vec3 w=vec3(p.x*a2.z+p.z*a2.w,p.y,-p.x*a2.w+p.z*a2.z)*vec3(a2.x,a2.y,a2.x);if(a2.y>4.45&&(ip.z>25.||ip.z<-6.||abs(ip.x-6.)>28.)){float f=smoothstep(sil,sil+5.,distance(ip.xz,cameraPosition.xz));w*=f<.6?0.:f;}float yk=w.y;${RUZ}w+=ip;r_=renk*a1.w*mix(${/^cali/.test(k) ? '.55' : /^uz/.test(k) ? '.55' : '.85'},1.,smoothstep(0.,${/^uz/.test(k) ? '.35' : '.8'},yk));u_=uv;wd_=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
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
      const m = new T.Mesh(g, M({ v: VS, f: `varying vec3 r_,wd_;varying vec2 u_;void main(){${IC_KES}gl_FragColor=vec4(r_,1.);}`, o: { side: T.DoubleSide } }));
      m.frustumCulled = false; BITKI.push(m); bitkiM.push({ g, k: `d${lod}_${k}_`, t: 1 }); sahneler.add(m);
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
        f: `uniform sampler2D h;varying vec3 r_,wd_;varying vec2 u_;void main(){${IC_KES}vec4 t=texture2D(h,u_);float a=t.a;a=clamp((a-.42)/max(fwidth(a),.0001)+.5,0.,1.);if(a<.05)discard;vec3 c=r_*mix(.50,1.12,t.r);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.86);c*=.72+.28*smoothstep(.42,.8,t.a);gl_FragColor=vec4(c,a);}`,
        o: { side: T.DoubleSide, alphaToCoverage: true }
      }));
      m.frustumCulled = false; BITKI.push(m); bitkiM.push({ g, k: `y${lod}_${k}_`, t: 4 }); sahneler.add(m);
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
  m.frustumCulled = false; BITKI.push(m); sahneler.add(m);
}

// Dış mutfak ve duş (ek_V), havuz kapağı; komşu evlerde de aynısı
const KP = { value: 0.34 };
let Vbin, Bbin, donMat = null;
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
const GIZLE = [];
function kur() {
  const gA = parca('A'), gB = parca('B'), gC = parca('C'), gT = parca('tul'), gE = parca('E');
  mat.A = kati(null); mat.B = kati(null); mat.C = kati(null, 1); mat.E = kati(null);
  coklu(gA, mat.A); komsu(gB, mat.B); coklu(gC, mat.C); coklu(gE, mat.E);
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
  komsu(gT, tm).renderOrder = 2;
  komsu(camGeoKur(T, ar), camM).renderOrder = 4;
  const sg = new T.BufferGeometry();
  sg.setAttribute('position', new T.BufferAttribute(new Float32Array([4.15, -0.13, 16.55, 11.15, -0.13, 16.55, 11.15, -0.13, 13.05, 4.15, -0.13, 13.05]), 3));
  sg.setIndex([0, 1, 2, 0, 2, 3]);
  { const o = coklu(sg, suM); o.renderOrder = 3; GIZLE.push(o); }
  const cg = new T.BufferGeometry();
  cg.setAttribute('position', new T.BufferAttribute(ar('cim_p').slice(), 3));
  coklu(cg, cimM);
  isikR = { value: [new T.Vector3(), new T.Vector3()] };
  komsu(isikGeoKur(T, ar), M({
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
  for (const dx of [0, -18.25, 18.25]) for (let i = dx ? 0 : 12; i < LP.length; i += 4) h.push(LP[i] + dx, LP[i + 1], LP[i + 2], LP[i + 3]);
  for (const [x, y, z, b] of [[7.22, 1.93, 6.38, 0.62], [7.22, 2.13, 7.08, 0.8], [7.22, 1.84, 7.8, 0.55], [0.3, 1.75, 7.45, 0.5], [1.05, 1.6, 4.92, 0.7]]) h.push(x, y, z, b);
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
  A: `A${telefon || dusuk ? 2 : 4}_${k}.webp`, B: `B2_${k}.webp`,
  I0: `I0${telefon || dusuk ? '_m' : ''}_${k}.webp`, I1: `I1${telefon || dusuk ? '_m' : ''}_${k}.webp`,
  C: `C${telefon || dusuk ? 2 : 4}_${k}.webp`, E: `E2_${k}.webp`,
  uzak: `uzak_${k}.webp`, yans: `yans_${k}.webp`, cim: `cim_${k}.webp`, alan: `alan_${k}.webp`,
  V: `ek_V${telefon || dusuk ? '_m' : ''}_${k}.webp`, VZ: `ek_V_z_${k}.webp`, H: `ek_H_${k}.webp`, K: `ek_K_${k}.webp`, IB: `IB${telefon || dusuk ? '_m' : ''}_${k}.webp`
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

// ---------- iç mekân ----------
const G = {
  poz: { value: 3.4 }, egri: { value: null }, kat: { value: null }, parke: { value: null },
  kup: { value: null }, kupP: { value: new T.Vector3() }, kA: { value: new T.Vector3() }, kB: { value: new T.Vector3(1, 1, 1) },
  ay: { value: null }, ayM: { value: new T.Matrix4() }, ayD: { value: new T.Vector3(0, 0, 2) }, aktif: { value: -1 }
};
const TON = () => {
  const [n, a, b] = IJ.d.lutn;
  return `uniform sampler3D egri;vec3 ton(vec3 c){vec3 s=clamp((log2(max(c,vec3(1e-6)))-(${a.toFixed(2)}))/${(b - a).toFixed(2)},0.,1.);return texture(egri,(s*${(n - 1).toFixed(1)}+.5)/${n.toFixed(1)}).rgb;}`;
};
const IV = `attribute vec4 yn,rk;varying vec2 u_;varying vec3 n_,w_,r_;varying float g_;flat varying int k_;void main(){u_=uv;n_=yn.xyz;g_=yn.w;w_=position;r_=rk.rgb;k_=int(rk.a*255.+.5);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
const KUPS = `uniform samplerCube kup;uniform vec3 kupP,kA,kB;vec3 kupBak(vec3 w,vec3 R,float l){vec3 iR=1./(R+vec3(equal(R,vec3(0.)))*1e-5),m=max((kB-w)*iR,(kA-w)*iR);float d=max(min(m.x,min(m.y,m.z)),0.);return textureLod(kup,w+R*d-kupP,l).rgb;}`;
// Zemin kattan bodruma inen merdivenin kovası: buradaki eski kiler ve döşeme çizilmez
const KOVA = `if(w_.z>.206&&w_.x>9.2&&w_.x<12.049&&w_.y>-.5&&(w_.x>11.05&&w_.z<2.996&&w_.y<2.004||w_.x<=11.05&&w_.z<1.2&&w_.y<1.28||!(w_.x<9.262&&n_.x<-.5||w_.x<9.2495&&n_.y>.5)&&w_.x<10.225&&w_.z<3.48&&w_.y<(3.765-w_.z)*.614-.27))discard;`;
// Bodrum takımının üst kata çıkan merdivenin içine taşan kısmı
const KOVA_B = `if(w_.x<9.262&&w_.y>-.004&&w_.z>2.9&&w_.z<3.6&&n_.x<.5)discard;if(w_.x<10.245&&w_.z<3.6&&(w_.z>1.2?w_.y>(3.765-w_.z)*.614-.255:w_.y>1.305))discard;`;
const icM = (h, tul, kova) => M({
  u: { ...G, isik: h }, v: IV,
  f: `uniform sampler2D isik,parke,ay;uniform highp sampler2DArray kat;uniform mat4 ayM;uniform vec3 ayD;uniform float poz,gece;varying vec2 u_;varying vec3 n_,w_,r_;varying float g_;flat varying int k_;${TON()}${KUPS}
float ha(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){${kova === 1 ? KOVA : kova ? KOVA_B : ''}vec3 n=normalize(n_),an=abs(n),v=normalize(w_-cameraPosition);vec2 q=an.y>.7?w_.xz:an.x>an.z?vec2(w_.z,-w_.y):vec2(w_.x,-w_.y);int k=k_&15;vec3 t=vec3(1.);
if(k==6)t=texture(parke,w_.xz/vec2(3.8,2.66)).rgb*2.;else if(k!=7&&k<13){const float O[13]=float[13](1.2,1.2,.32,.5,1.7,3.6,1.,1.,.35,1.2,1.6,.3,1.);if((k==1||k==9)&&(k_&16)==0)q=q.yx;t=texture(kat,vec3(q/O[k],float(k<7?k:k-2))).rgb*2.;}
vec3 p=pow(texture(isik,u_).rgb,vec3(2.2));vec3 L=p/max(1.-p,vec3(.012))*.5;vec3 c=ton(pow(r_,vec3(2.2))*t*L*poz);if(k==15)c=r_;if(k==14)c=mix(vec3(.80,.89,.98),vec3(.055,.075,.13),gece);
${tul ? 'gl_FragColor=vec4(c,.62);}' : `if(g_>.01){float kk=clamp(-dot(v,n),0.,1.);vec3 y;float F;
if(k==6&&n.y>.9&&ayD.y>.5&&abs(w_.y-ayD.x)<.03){vec4 a=ayM*vec4(w_,1.);vec2 s=a.xy/a.w;vec2 e=exp2(ayD.z)/vec2(textureSize(ay,0));y=(textureLod(ay,s,ayD.z).rgb*2.+textureLod(ay,s+e*vec2(.8,.3),ayD.z).rgb+textureLod(ay,s-e*vec2(.8,.3),ayD.z).rgb+textureLod(ay,s+e*vec2(-.3,.8),ayD.z).rgb+textureLod(ay,s-e*vec2(-.3,.8),ayD.z).rgb)/6.;F=(.05+.60*pow(1.-kk,3.6))*mix(.72,1.12,t.g*.5+.0);}
else{F=(.035+.72*pow(1.-kk,5.))*g_;y=kupBak(w_,reflect(v,n),5.*(1.-g_));}
c=c*(1.-F*.65)+y*F;}
gl_FragColor=vec4(c+(ha(gl_FragCoord.xy)-.5)/255.,1.);}`}`,
  o: tul ? { transparent: true, depthWrite: false, side: T.DoubleSide } : {}
});

function icParca(ad, al_ = ia_) {
  const g = parcaKur(T, al_, ad, 60);
  g.setAttribute('rk', new T.BufferAttribute(al_(ad + '_r').slice(), 4, true));
  g.computeBoundingSphere();
  return g;
}

const IH = { I0: { value: null }, I1: { value: null }, IB: { value: null } }, KATI = [], AYNA = [];
let aynaMesh, bodrumM;

// ---------- insan figürleri: gerçek boyda ölçek (ikisi de 1,75 m erkek) ----------
const INSAN = [[8.22, 0.98, -0.022], [2.95, 4.92, 0.006]];
const INSAN_KAY = [1.71, -5.0];   // salondaki figür: kitaplığın önü
async function insanKur() {
  const { ar } = await binAl('v/insan.bin');
  const p = ar('p'), n = p.length / 4, k = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) k[i * 3 + j] = p[i * 4 + j] / 65535 * 60 - 30;
  for (let i = 0; i < n; i++) if (k[i * 3] < 5 && k[i * 3 + 2] > 5) { k[i * 3] += INSAN_KAY[0]; k[i * 3 + 2] += INSAN_KAY[1]; }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(k, 3));
  for (const [a, b] of [['renk', 'c'], ['lg', 'g'], ['la', 'a']]) g.setAttribute(a, new T.BufferAttribute(ar(b).slice(), 4, true));
  g.setIndex(new T.BufferAttribute(ar('i').slice(), 1));
  sahneler.add(new T.Mesh(g, M({
    u: G,
    v: `attribute vec4 renk,lg,la;uniform float gece;varying vec3 r_,l_;void main(){r_=pow(renk.rgb,vec3(2.2));vec3 p=pow(mix(lg.rgb,la.rgb,gece),vec3(2.2));l_=p/max(1.-p,vec3(.012))*.5;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    f: `uniform float poz;varying vec3 r_,l_;${TON()}void main(){gl_FragColor=vec4(ton(r_*l_*poz),1.);}`
  })));
  // ayak altı temas gölgesi
  for (const [x, z, y] of INSAN) {
    const m = new T.Mesh(new T.PlaneGeometry(1.1, 0.9).rotateX(-Math.PI / 2).translate(x, y, z), M({
      v: `varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      f: `varying vec2 q;void main(){float d=dot(q,q);gl_FragColor=vec4(0.,0.,0.,.62*exp(-d*5.5)*smoothstep(1.,.6,d));}`,
      o: { transparent: true, depthWrite: false }
    }));
    m.renderOrder = 1; sahneler.add(m);
  }
}

function icKur() {
  for (const k of ['I0', 'I1']) {
    const m = new T.Mesh(icParca(k), icM(IH[k], 0, k === 'I0' ? 1 : 0));
    sahneler.add(m); KATI.push(m);
    const t = new T.Mesh(icParca(k + 't'), icM(IH[k], 1));
    t.renderOrder = 2; sahneler.add(t);
  }
  bodrumM = new T.Mesh(icParca('IB', k => Bbin.ar(k)), icM(IH.IB, 0, 2));
  sahneler.add(bodrumM); KATI.push(bodrumM);
  const cm = new T.Mesh(camGeoKur(T, ia_), camM);
  cm.renderOrder = 4; sahneler.add(cm); GIZLE.push(cm);
  sahneler.add(new T.Mesh(isikGeoKur(T, ia_), M({
    u: { r: isikR },
    v: `attribute float t;varying float t_;void main(){t_=t;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    f: `uniform vec3 r[2];varying float t_;void main(){gl_FragColor=vec4(t_<.5?r[0]:r[1],1.);}`
  })));
  const kat_ = k => Float32Array.from([...ia_(k), ...(Bbin.ar(k) ?? [])]);
  const ap = kat_('ayna_p'), an = kat_('ayna_n'), m = an.length / 3;
  const ag = new T.BufferGeometry(), id = new Float32Array(m * 4), nr = new Float32Array(m * 12), ax = [];
  for (let i = 0; i < m; i++) {
    const N = new T.Vector3(an[i * 3], an[i * 3 + 1], an[i * 3 + 2]);
    const Q = [0, 1, 2, 3].map(j => new T.Vector3(ap[i * 12 + j * 3], ap[i * 12 + j * 3 + 1], ap[i * 12 + j * 3 + 2]));
    const c = Q.reduce((a, q) => a.add(q), new T.Vector3()).multiplyScalar(0.25);
    AYNA.push({ n: N, c, Q, b: bolge(c.x + N.x * 0.3, c.z + N.z * 0.3, c.y > 3.4 ? 1 : c.y < 0 ? -1 : 0) });
    for (let j = 0; j < 4; j++) { id[i * 4 + j] = i; nr.set([N.x, N.y, N.z], i * 12 + j * 3); }
    ax.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  }
  ag.setAttribute('position', new T.BufferAttribute(ap.slice(), 3));
  ag.setAttribute('id', new T.BufferAttribute(id, 1));
  ag.setAttribute('nr', new T.BufferAttribute(nr, 3));
  ag.setIndex(ax);
  aynaMesh = new T.Mesh(ag, M({
    u: G,
    v: `attribute float id;attribute vec3 nr;varying float i_;varying vec3 w_,n_;void main(){i_=id;w_=position;n_=nr;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    f: `uniform sampler2D ay;uniform mat4 ayM;uniform float aktif;varying float i_;varying vec3 w_,n_;${KUPS}void main(){vec3 c;if(abs(i_-aktif)<.5){vec4 a=ayM*vec4(w_,1.);c=textureLod(ay,a.xy/a.w,0.).rgb;}else c=kupBak(w_,reflect(normalize(w_-cameraPosition),n_),1.);gl_FragColor=vec4(c*.95+.006,1.);}`,
    o: { side: T.DoubleSide }
  }));
  sahneler.add(aynaMesh);
}

// ---------- odalar: [x0,z0,x1,z1,kat,m2,gunduz pozu,aksam pozu,oda adı] ----------
const BP = 2.1, BA = 1.6;   // bodrum pozu: gündüz, akşam
const BOL = [
  [0.2, 0.2, 3.9, 4.05, 0, '13,8', 2.37, 1.25, 'Zemin yatak odası'],
  [3.9, 0.2, 5.6, 2.95, 0, '4,3', 2.22, 0.95, 'Zemin banyo'],
  [10.25, 1.2, 12.05, 3.05, 0, '', 2.5, 1.1, 'Bodrum merdiveni'],
  [5.6, 1.6, 7.8, 2.95, 0, '2,5', 2.37, 1.10, 'Rüzgarlık'],
  [3.9, 2.95, 10.3, 4.35, 0, '9,6', 2.37, 1.15, 'Giriş holü'],
  [0.2, 4.05, 5.72, 10.95, 0, '36,2', 1.97, 1.20, 'Salon'],
  [5.72, 4.35, 8.72, 8.62, 0, '10', 2.12, 1.10, 'Yemek ve galeri'],
  [8.72, 4.35, 12.05, 8.9, 0, '16,3', 2.17, 1.10, 'Mutfak'],
  [10.3, 3.05, 12.05, 4.35, 0, '16,3', 2.25, 1.10, 'Mutfak'],
  [0.2, 0.2, 5.6, 2.95, 1, '14,4', 2.17, 1.25, 'Yatak odası 1'],
  [5.6, 0.2, 9.1, 2.05, 1, '6,2', 2.22, 0.95, 'Ortak banyo'],
  [5.6, 2.05, 6.85, 2.95, 1, '6,2', 2.22, 0.95, 'Ortak banyo'],
  [0.2, 2.95, 4.25, 6.45, 1, '13,5', 2.12, 1.25, 'Yatak odası 2'],
  [2.05, 6.45, 5.6, 11.35, 1, '16,6', 2.02, 1.25, 'Ebeveyn yatak odası'],
  [0.2, 6.45, 2.05, 8.45, 1, '3,4', 2.17, 0.95, 'Ebeveyn banyosu'],
  [0.2, 8.45, 2.05, 11.35, 1, '5', 2.37, 1.15, 'Giyinme odası'],
  [10.2, 4.45, 12.05, 6.42, 1, '3,4', 2.27, 0.95, 'Yatak odası 3 banyosu'],
  [8.7, 4.45, 12.05, 10.55, 1, '15,4', 2.07, 1.25, 'Yatak odası 3'],
  [4.05, 2.95, 12.05, 6.45, 1, '13,5', 2.17, 1.15, 'Üst hol'],
  // bodrum: ölçüler bodrum.json
  [0.25, 4.1, 5.6, 10.85, -1, '35,9', BP, BA, 'Aile odası'],
  [0.25, 0.25, 3.85, 4, -1, '13,5', 3.0, 2.4, 'Seçenek odası (örnek: sinema)'],
  [3.95, 0.25, 5.6, 2.9, -1, '4,3', BP, BA, 'Banyo'],
  [8.75, 4.45, 12, 8.8, -1, '13,8', BP, BA, 'Çok amaçlı oda'],
  [5.7, 6, 8.65, 8.45, -1, '7,2', 3.6, 2.8, 'Teknik oda'],
  [5.7, 1.75, 7.75, 2.9, -1, '2,4', BP, BA, 'Kiler'],
  [10.35, 3.1, 12, 4.35, -1, '2,1', BP, BA, 'Çamaşır odası'],
  [3.95, 3, 5.6, 4, -1, '11,9', 2.5, 1.9, 'Hol'],
  [5.6, 3, 10.25, 4.35, -1, '11,9', 2.5, 1.9, 'Hol'],
  [5.7, 4.35, 8.65, 5.9, -1, '11,9', 2.5, 1.9, 'Hol']
];
const bolge = (x, z, k) => BOL.findIndex(b => b[4] === k && x >= b[0] && x < b[2] && z >= b[1] && z < b[3]);
const evde = (x, z) => x > 0 && x < 12.25 && z > 1.5 && z < 8.7 || x > 0 && x < 5.8 && z > 0 && z < 11.1 || x > 9 && x < 12.25 && z > 0 && z < 8.7 || x > 8.65 && x < 12.25 && z > 8 && z < 9.05;
const balkonda = () => P.k === 1 && P.z > 11.4;
const icte_ = () => P.k > 1 || P.k < 0 || (P.k === 1 ? !balkonda() : evde(P.x, P.z));

// Derin bağlantı oda başlangıç noktaları (?oda=salon vb.)
const ODA_NOKTA = {
  giris: { x: 6.75, z: -2.9, k: 0, y: 0 },
  salon: { x: 5.29, z: 4.8, k: 0, y: 0.65 },
  mutfak: { x: 9.05, z: 4.96, k: 0, y: -0.44 },
  galeri: { x: 7.2, z: 5.0, k: 0, y: 0 },
  zeminoda: { x: 3.1, z: 3.4, k: 0, y: 2.3 },
  ebeveyn: { x: 5.13, z: 6.82, k: 1, y: 0.52 },
  balkon: { x: 4.45, z: 12.0, k: 1, y: -0.5 },
  oda1: { x: 4.3, z: 2.3, k: 1, y: 1.9 },
  oda2: { x: 3.44, z: 5.94, k: 1, y: 2.36 },
  oda3: { x: 11.7, z: 7.45, k: 1, y: 0.6 },
  usthol: { x: 8.2, z: 3.8, k: 1, y: 0.2 },
  havuz: { x: 9.3, z: 19.9, k: 0, y: 2.85 },
  bodrum: { x: 5.9, z: 3.65, k: -1, y: -1.57 },
  aile: { x: 4.95, z: 9.2, k: -1, y: 2.2 },
  cokamacli: { x: 9.35, z: 5.3, k: -1, y: -0.95 },
  secenek: { x: 3.4, z: 3.5, k: -1, y: 2.35 }
};

// ---------- yansımalar ----------
const kupler = {}, KK = new T.CubeCamera(0.05, 900, new T.WebGLCubeRenderTarget(4));
const bosKup = new T.WebGLCubeRenderTarget(4);
let bosD = 0, bIx = -2;
function bosDoldur() {
  if (bosD) return;
  bosD = 1;
  const e = new T.Color(); r.getClearColor(e);
  const a = r.getClearAlpha();
  r.setClearColor(0xc9c3b6, 1);
  for (let i = 0; i < 6; i++) { r.setRenderTarget(bosKup, i); r.clear(); }
  r.setRenderTarget(null); r.setClearColor(e, a);
}
const gizle = a => { for (const o of GIZLE) o.visible = !a; };
const disPoz = () => secili === 'gun' ? 0.7 : 2.0;

function kupKur(i) {
  bosDoldur();
  const k = secili + i;
  if (!kupler[k]) {
    const b = i >= 0 ? BOL[i] : null, y = b ? kot(b[4]) : 0;
    const c = b ? new T.Vector3((b[0] + b[2]) / 2, y + 1.6, (b[1] + b[3]) / 2) : new T.Vector3(8.5, 2.2, 12);
    if (i === 5) c.set(4.6, 1.6, 6.6);
    if (i === 7) c.set(9, 1.7, 8.45);
    if (i === 8) c.set(11.5, 1.6, 3.8);
    if (i === 6) c.set(8.4, 2.6, 8.3);
    if (i === 18) c.set(8.3, 5.1, 3.7);
    if (i === 13) c.set(2.75, 5.1, 7.4);
    if (i === 17) c.set(11.2, 5.1, 8.7);
    if (i === 9) c.set(3.6, 5.1, 1.8);
    if (i === 0) c.set(2.8, 1.6, 1.4);
    if (i === 12) c.set(2.9, 5.1, 5.4);
    if (i === 10) c.set(6.6, 5.1, 1.3);
    if (i === 15) c.set(1.4, 5.1, 9.4);
    const t = new T.WebGLCubeRenderTarget(telefon ? 96 : 160, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
    const e = [G.ayD.value.y, G.poz.value, G.aktif.value];
    G.ayD.value.y = 0; G.aktif.value = -1; G.kup.value = bosKup.texture;
    G.poz.value = 2 ** (b ? b[secili === 'gun' ? 6 : 7] : disPoz());
    KK.renderTarget = t; KK.position.copy(c);
    for (const o of BITKI) o.visible = false;
    KK.update(r, S);
    for (const o of BITKI) o.visible = true;
    [G.ayD.value.y, G.poz.value, G.aktif.value] = e;
    const y1 = b ? (i === 6 ? 6.7 : y + (b[4] < 0 ? 2.8 : 3.2)) : 30;
    kupler[k] = { t, c, a: new T.Vector3(b ? b[0] : -3, y, b ? b[1] : -2), b: new T.Vector3(b ? b[2] : 15, y1, b ? b[3] : 24) };
  }
  const q = kupler[k];
  G.kup.value = q.t.texture; G.kupP.value.copy(q.c); G.kA.value.copy(q.a); G.kB.value.copy(q.b);
}

let ayRT = null;
const vk = new T.PerspectiveCamera(), pl = new T.Plane(), q4 = new T.Vector4(), c4 = new T.Vector4(), m4 = new T.Matrix4();
function ayBoy() {
  const w = Math.max(2, Math.round(cv.width / 2)), h = Math.max(2, Math.round(cv.height / 2));
  if (ayRT) ayRT.dispose();
  ayRT = new T.WebGLRenderTarget(w, h, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, samples: telefon ? 0 : 4 });
  G.ay.value = ayRT.texture;
}

function yansit(p, n) {
  const cP = kam.position, v = new T.Vector3().subVectors(p, cP);
  if (v.dot(n) > 0) return false;
  v.reflect(n).negate().add(p);
  m4.extractRotation(kam.matrixWorld);
  const l = new T.Vector3(0, 0, -1).applyMatrix4(m4).add(cP);
  const h = new T.Vector3().subVectors(p, l).reflect(n).negate().add(p);
  vk.position.copy(v); vk.up.set(0, 1, 0).applyMatrix4(m4).reflect(n);
  vk.lookAt(h); vk.updateMatrixWorld(); vk.projectionMatrix.copy(kam.projectionMatrix);
  G.ayM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(vk.projectionMatrix).multiply(vk.matrixWorldInverse);
  pl.setFromNormalAndCoplanarPoint(n, p).applyMatrix4(vk.matrixWorldInverse);
  c4.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant);
  const e = vk.projectionMatrix.elements;
  q4.set((Math.sign(c4.x) + e[8]) / e[0], (Math.sign(c4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
  c4.multiplyScalar(2 / c4.dot(q4));
  e[2] = c4.x; e[6] = c4.y; e[10] = c4.z + 1 - 0.003; e[14] = c4.w;
  const a = G.ayD.value.y, b = G.aktif.value;
  G.ayD.value.y = 0; G.aktif.value = -1; G.ay.value = null;
  gizle(1); aynaMesh.visible = false;
  for (const o of BITKI) o.visible = false;
  r.setRenderTarget(ayRT); r.render(S, vk); r.setRenderTarget(null);
  for (const o of BITKI) o.visible = true;
  aynaMesh.visible = true; gizle(0);
  G.ay.value = ayRT.texture; G.ayD.value.y = a; G.aktif.value = b;
  return true;
}

const YUK = new T.Vector3(0, 1, 0), fr = new T.Frustum(), pv = new T.Vector3();
let yansimaAcik = true, siyah = 0;

const kapakAdim = kapakDugme($('kapak'), KP);
const oda_ = () => bolge(P.x, P.z, P.k > 1 ? 0 : P.k);
const MAT_ = new Set(['Banyo', 'Kiler', 'Çamaşır odası', 'Teknik oda']);   // bodrumda parkesiz odalar
function ciz() {
  $('kapak').hidden = P.k !== 0 || P.z < 8.8;
  if (!siyah) { siyah = 1; cv.style.background = '#000'; }
  kam.updateProjectionMatrix(); kam.updateMatrixWorld();
  const ic = icte_(), i = P.k > 1 ? -1 : oda_(), bi = ic ? i : -1;
  bodrumM.visible = P.k < 0 || P.k === 3 || P.k === 0 && ic && P.x > 5.8;
  if (bi !== bIx && (bi >= 0 || !ic)) { bIx = bi; kupKur(bi); }
  let ak = -1;
  if (yansimaAcik) {
    fr.setFromProjectionMatrix(m4.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse));
    AYNA.forEach((a, j) => {
      if (a.b !== i || !ic) return;
      pv.subVectors(kam.position, a.c);
      if (pv.dot(a.n) > 0.02 && pv.length() < 5 && (fr.containsPoint(a.c) || a.Q.some(q => fr.containsPoint(q)))) ak = j;
    });
  }
  G.aktif.value = ak; G.ayD.value.y = 0;
  if (yansimaAcik) {
    if (ak >= 0) yansit(AYNA[ak].c, AYNA[ak].n);
    else if (ic && P.k < 2 && ![1, 2, 10, 11, 14, 16].includes(i) && !(P.k < 0 && (i < 0 || MAT_.has(BOL[i][8])))) {
      const h = kot(P.k);
      G.ayD.value.set(h, yansit(pv.set(kam.position.x, h, kam.position.z), YUK) ? 1 : 0, telefon ? 1.6 : 2);
    }
  }
  r.render(S, kam);
}

// ---------- yürüme haritası & A* ----------
let H0, H1, HB;
const R_ = 0.19;
function edt(f, w, h) {
  const I = 1e9, d = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) d[i] = f[i] ? 0 : I;
  const n = Math.max(w, h), v = new Int32Array(n), z = new Float32Array(n + 1), g = new Float32Array(n);
  const bir = (o, s, m) => {
    for (let i = 0; i < m; i++) g[i] = d[o + i * s];
    let k = 0; v[0] = 0; z[0] = -I; z[1] = I;
    for (let q = 1; q < m; q++) {
      let s2;
      for (;;) { s2 = ((g[q] + q * q) - (g[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); if (s2 <= z[k] && k > 0) k--; else break; }
      k++; v[k] = q; z[k] = s2; z[k + 1] = I;
    }
    k = 0;
    for (let q = 0; q < m; q++) { while (z[k + 1] < q) k++; d[o + q * s] = (q - v[k]) ** 2 + g[v[k]]; }
  };
  for (let x = 0; x < w; x++) bir(x, w, h);
  for (let y = 0; y < h; y++) bir(y * w, 1, w);
  return d;
}

// dış mutfağın ve duş perdesinin gövdesi, bodrum merdiveninin ilk basamağından sonrası (içinden yürünmez)
const DISKUTU = [[12.03, 10.12, 12.76, 12.88], [13.14, 14.25, 13.29, 15.75], [11, 1.2, 12.1, 2.6]];
function harita(ad, J_ = IJ, al_ = ia_) {
  const [x0, y0, w, h] = J_.d.g[ad], c = J_.d.g.c, b = al_(ad);
  const f = new Uint8Array(w * h), t = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) { f[i] = b[i >> 3] >> (7 - (i & 7)) & 1; t[i] = 1 - f[i]; }
  for (let i = 0; i < w; i++) f[i] = f[(h - 1) * w + i] = 1;
  const a = edt(f, w, h), e = edt(t, w, h), s = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) s[i] = (f[i] ? -(Math.sqrt(e[i]) - 0.5) : Math.sqrt(a[i]) - 0.5) / c;
  const H = {
    x0, y0, w, h, c, s,
    al(x, z) { return ad === 'g0' ? Math.min(this.al0(x, z), ...INSAN.map(q => Math.hypot(x - q[0], z - q[1]) - 0.24), ...DISKUTU.map(q => Math.hypot(Math.max(q[0] - x, x - q[2], 0), Math.max(q[1] - z, z - q[3], 0)))) : this.al0(x, z); },
    al0(x, z) {
      const u = Math.min(w - 1.001, Math.max(0, (x - x0) * c - 0.5));
      const v = Math.min(h - 1.001, Math.max(0, (z - y0) * c - 0.5));
      const i = u | 0, j = v | 0, fx = u - i, fy = v - j, k = j * w + i;
      return (s[k] * (1 - fx) + s[k + 1] * fx) * (1 - fy) + (s[k + w] * (1 - fx) + s[k + w + 1] * fx) * fy;
    }
  };
  const W = Math.floor(w / 2), Y = Math.floor(h / 2), er = new Uint8Array(W * Y);
  const b0 = { g0: [9.73, 3.95], g1: [11.55, 3.45], gb: [9.73, 3.9] }[ad];
  const i0 = Math.floor((b0[1] - y0) * 10) * W + Math.floor((b0[0] - x0) * 10);
  const q = [i0]; er[i0] = 1;
  while (q.length) {
    const i = q.pop(), x = i % W, z = i / W | 0;
    for (const [u, v] of [[x + 1, z], [x - 1, z], [x, z + 1], [x, z - 1]]) {
      if (u < 0 || v < 0 || u >= W || v >= Y) continue;
      const n = v * W + u;
      if (!er[n] && H.al(x0 + (u + 0.5) / 10, y0 + (v + 0.5) / 10) >= R_ - 0.02) { er[n] = 1; q.push(n); }
    }
  }
  H.er = er;
  H.ok = (x, z) => { const u = Math.floor((x - x0) * 10), v = Math.floor((z - y0) * 10); return u >= 0 && v >= 0 && u < W && v < Y && !!er[v * W + u]; };
  return H;
}
const HR = k => k === 1 ? H1 : k < 0 ? HB : H0, kot = k => [-3.15, 0, 3.5][k + 1];

// ---------- merdiven & yürüyen ----------
const MB = [[9.44, 0.42, 10.03, 3.76], [9.44, 0.42, 11.86, 1.0], [11.24, 0.42, 11.86, 3.25]];
const mh = (x, z) => x > 11.051 && z > 1.005
  ? lim(2.275 + (z - 1.005) / 0.285 * 0.175, 2.275, 3.5)
  : x < 10.22 && z > 1.2 ? lim((3.765 - z) / 0.285 * 0.175, 0, 1.575) : lim(1.575 + (x - 9.943) / 0.277 * 0.175, 1.575, 2.275);
const MY = [[9.73, 3.95], [9.73, 3.4], [9.73, 1.1], [9.80, 0.74], [10.05, 0.70], [11.25, 0.70], [11.50, 0.80], [11.55, 1.1], [11.55, 3.0], [11.55, 3.45]];
// Bodrum merdiveni: üst kata çıkanın aynısı, altında. MER: P.k 2 zemin-üst, 3 bodrum-zemin; Y alttan üste yol
const MB3 = [[9.44, 0.44, 10.03, 3.62], [9.44, 0.44, 11.86, 1.0], [11.24, 0.44, 11.86, 2.95]];
const mh3 = (x, z) => -3.15 + (x > 11.051 && z > 1.005
  ? lim(2.275 + (z - 1.02) / 0.36 * 0.175, 2.275, 3.15)
  : x < 10.22 && z > 1.2 ? lim((3.62 - z) / 0.285 * 0.175, 0, 1.575) : lim(1.575 + (x - 9.943) / 0.277 * 0.175, 1.575, 2.275));
const MY3 = [[9.73, 3.85], [9.73, 3.4], [9.73, 1.1], [9.80, 0.74], [10.05, 0.70], [11.25, 0.70], [11.50, 0.80], [11.55, 1.1], [11.55, 2.85], [11.52, 3.3]];
const MER = { 2: { alt: 0, ust: 1, Y: MY, B: MB, h: mh }, 3: { alt: -1, ust: 0, Y: MY3, B: MB3, h: mh3 } };
const kat_ = () => P.k > 1 ? (P.hs > (P.k === 2 ? 1.75 : -1.575) ? MER[P.k].ust : MER[P.k].alt) : P.k;
const BASLA = { x: 6.75, z: -2.9, k: 0, y: 0 };
const P = { x: BASLA.x, z: BASLA.z, k: 0, h: 0, hs: 0 };
let ya = 0, yaH = 0, eg = -0.03, egH = -0.03, hizX = 0, hizZ = 0, adimF = 0, yurHiz = 0;

function it(dx, dz) {
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.035));
  let oldu = false;
  for (let i = 0; i < n; i++) {
    let x = P.x + dx / n, z = P.z + dz / n;
    if (P.k > 1) {
      const { B: MB, h: mh } = MER[P.k];
      if (!MB.some(b => x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3])) {
        let en = 9, bx = P.x, bz = P.z;
        if (P.k === 3 && z > 3.62 && x < 10.3 && P.hs < -2.6) { P.k = -1; P.x = x; P.z = z; oldu = true; continue; }
        if (P.k === 3 && z > 2.95 && x > 11 && P.hs > -0.4) { P.k = 0; P.x = x; P.z = Math.max(z, 3.01); oldu = true; continue; }
        if (P.k === 2 && z > 3.76 && x < 10.3 && P.hs < 1) { P.k = 0; P.x = x; P.z = z; oldu = true; continue; }
        if (P.k === 2 && z > 3.25 && x > 11 && P.hs > 3) { P.k = 1; P.x = x; P.z = z; oldu = true; continue; }
        for (const b of MB) {
          const u = lim(x, b[0], b[2]), v = lim(z, b[1], b[3]), d = Math.hypot(u - x, v - z);
          if (d < en && Math.abs(mh(u, v) - P.hs) < 0.4) { en = d; bx = u; bz = v; }
        }
        x = bx; z = bz;
      }
      if (Math.abs(mh(x, z) - P.hs) < 0.5) { P.x = x; P.z = z; P.hs = mh(x, z); oldu = true; }
      continue;
    }
    const H = HR(P.k);
    let s = H.al(x, z);
    for (let j = 0; j < 3 && s < R_; j++) {
      const e = 0.05, gx = H.al(x + e, z) - H.al(x - e, z), gz = H.al(x, z + e) - H.al(x, z - e), l = Math.hypot(gx, gz) || 1;
      x += gx / l * (R_ - s); z += gz / l * (R_ - s); s = H.al(x, z);
    }
    if (s < R_ - 0.05) break;
    P.x = x; P.z = z; oldu = true;
    if (P.k === 0 && x > 9.25 && x < 10.25 && z < 3.70 && z > 3.2) { P.k = 2; P.x = lim(x, 9.44, 10.03); P.hs = mh(P.x, z); }
    else if (P.k === 0 && x > 11.05 && x < 12.05 && z < 3 && z > 2.5) { P.k = 3; P.x = lim(x, 11.24, 11.86); P.hs = mh3(P.x, Math.min(z, 2.95)); P.z = Math.min(z, 2.95); }
    else if (P.k < 0 && x > 9.25 && x < 10.25 && z < 3.62) { P.k = 3; P.x = lim(x, 9.44, 10.03); P.hs = mh3(P.x, z); }
    else if (P.k === 1 && x > 11.05 && z < 3.15) { P.k = 2; P.x = lim(x, 11.24, 11.86); P.hs = mh(P.x, z); }
  }
  return oldu;
}
const zemin = () => P.k > 1 ? P.hs : P.k < 0 ? -3.15 : P.k === 1 ? (P.z > 11.45 ? 3.485 : 3.5) : P.z < 1.55 && !evde(P.x, P.z) || !evde(P.x, P.z) ? -0.03 : 0;

function yolda(H, a, b) {
  const c = 10, w = Math.floor(H.w / 2), h = Math.floor(H.h / 2);
  const X = x => lim(Math.floor((x - H.x0) * c), 0, w - 1), Z = z => lim(Math.floor((z - H.y0) * c), 0, h - 1);
  const px = i => H.x0 + (i % w + 0.5) / c, pz = i => H.y0 + ((i / w | 0) + 0.5) / c;
  const yak = (x, z) => {
    let i = Z(z) * w + X(x);
    if (H.er[i]) return i;
    let en = 1e9, o = -1;
    for (let j = -20; j <= 20; j++) for (let k = -20; k <= 20; k++) {
      const u = X(x) + k, v = Z(z) + j;
      if (u < 0 || v < 0 || u >= w || v >= h) continue;
      const n = v * w + u, d = k * k + j * j;
      if (d < en && H.er[n]) { en = d; o = n; }
    }
    return o;
  };
  const s = yak(...a), e = yak(...b);
  if (s < 0 || e < 0) return null;
  const g = new Float32Array(w * h).fill(1e9), on = new Int32Array(w * h).fill(-1), yg = [];
  const ex = e % w, ez = e / w | 0, he = i => Math.hypot(i % w - ex, (i / w | 0) - ez);
  const ekle = (i, f) => {
    yg.push([f, i]);
    let k = yg.length - 1;
    while (k > 0) { const p = (k - 1) >> 1; if (yg[p][0] <= yg[k][0]) break; [yg[p], yg[k]] = [yg[k], yg[p]]; k = p; }
  };
  const cek = () => {
    const t = yg[0], l = yg.pop();
    if (yg.length) {
      yg[0] = l; let k = 0;
      for (;;) {
        let m = 2 * k + 1; if (m >= yg.length) break;
        if (m + 1 < yg.length && yg[m + 1][0] < yg[m][0]) m++;
        if (yg[k][0] <= yg[m][0]) break;
        [yg[m], yg[k]] = [yg[k], yg[m]]; k = m;
      }
    }
    return t[1];
  };
  g[s] = 0; ekle(s, he(s));
  const bit = new Uint8Array(w * h);
  while (yg.length) {
    const i = cek();
    if (i === e) break;
    if (bit[i]) continue;
    bit[i] = 1;
    const x = i % w, z = i / w | 0;
    for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
      if (!j && !k) continue;
      const u = x + k, v = z + j;
      if (u < 0 || v < 0 || u >= w || v >= h) continue;
      const n = v * w + u;
      if (bit[n]) continue;
      const q = H.al(px(n), pz(n));
      if (q < R_ - 0.02) continue;
      const m = g[i] + Math.hypot(j, k) * (1 + Math.max(0, 0.55 - q) * 5);
      if (m < g[n]) { g[n] = m; on[n] = i; ekle(n, m + he(n)); }
    }
  }
  if (on[e] < 0 && e !== s) return null;
  const o = [];
  for (let i = e; i >= 0; i = on[i]) { o.push([px(i), pz(i)]); if (i === s) break; }
  o.reverse();
  const gor = (a, b) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / 0.06);
    for (let i = 1; i < n; i++) if (H.al(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) < R_ + 0.09) return false;
    return true;
  };
  const y = [o[0]];
  let i = 0;
  while (i < o.length - 1) { let j = Math.min(o.length - 1, i + 60); while (j > i + 1 && !gor(o[i], o[j])) j--; y.push(o[j]); i = j; }
  if (H.al(b[0], b[1]) >= R_) y.push(b);
  return y;
}

const h_ = k => q => [q[0], q[1], k];
// kattan kata: merdivenleri sırayla ekler
function zincir(k0, p, k, x, z) {
  if (k0 === k) { const y = yolda(HR(k), p, [x, z]); return y && y.map(h_(k)); }
  const s = Math.sign(k - k0), m = (s > 0 ? k0 : k0 - 1) === 0 ? 2 : 3, Y = s > 0 ? MER[m].Y : [...MER[m].Y].reverse();
  const a = yolda(HR(k0), p, Y[0]), b = zincir(k0 + s, Y.at(-1), k, x, z);
  return a && b && [...a.map(h_(k0)), ...Y.map(h_(m)), ...b];
}
function planla(k, x, z) {
  if (P.k > 1) {
    const { alt, ust, Y, h } = MER[P.k];
    let en = 9, i0 = 0;
    Y.forEach((m, i) => {
      const d = Math.hypot(m[0] - P.x, m[1] - P.z) + Math.abs((i > 0 && i < 9 ? h(...m) : kot(i ? ust : alt)) - P.hs);
      if (d < en) { en = d; i0 = i; }
    });
    const yk = k >= ust, m = yk ? Y.slice(i0) : Y.slice(0, i0 + 1).reverse(), y = zincir(yk ? ust : alt, m.at(-1), k, x, z);
    return y && [...m.map(h_(P.k)), ...y];
  }
  const y = zincir(P.k, [P.x, P.z], k, x, z);
  return y && (y.length > 1 ? y.slice(1) : y);
}

let yol = null, yolI = 0, takil = 0, yolSon = null, elle = 0;
const yuru = (y, son) => { yol = y; yolI = 0; takil = 0; yolSon = son || null; };
const dur = () => { yol = null; yolSon = null; isaret.visible = false; };
const acI = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
const yonu = (x, z) => Math.atan2(-(x - P.x), z - P.z);

// ---------- anlatımlı rehberli gezi ----------
const TUR = [
  { k: 0, p: [6.75, -1.0], b: [6.9, 1.5, 8], t: 0.8, ad: 'Giriş kapısı — Ev, bahçe ve havuz aynı eksende' },
  { k: 0, p: [6.75, 3.55], b: [7.1, 1.3, 14], t: 2.6, ad: 'Giriş holü — Asansör ve galeriye açılış' },
  { k: 0, p: [5.3, 4.8], b: [1.2, 0.95, 10.2], t: 2.6, c: [3.4, 1.1, 10.9], u: 2, ad: 'Salon (36,2 m²) — Sürgülü camla terasa açılıyor' },
  { k: 0, p: [9.0, 4.65], b: [11.0, 1.0, 8.8], t: 2.6, ad: 'Mutfak (16,3 m²) — Taş ada ve teras çıkışı' },
  { k: 0, p: [8.70, 6.6], b: [6.6, 3.9, 7.6], t: 2.8, ad: 'Galeri (6,70 m tavan) — İki kat boyunca açık yemek alanı' },
  { k: -1, p: [6.6, 3.7], b: [2.6, -1.9, 3.5], t: 1.6, ad: 'Bodrum holü (11,9 m²) — Asansör buraya da iniyor' },
  { k: -1, p: [4.95, 9.3], b: [0.6, -1.75, 6.6], t: 3, ad: 'Aile odası (35,9 m²) — Kuranglezden gelen gün ışığı' },
  { k: -1, p: [9.5, 5.5], b: [12, -1.8, 6.6], t: 2.4, ad: 'Çok amaçlı oda (13,8 m²) — Çalışma, spor ya da misafir' },
  { k: 1, p: [8.25, 3.75], b: [7.1, 2.2, 9], t: 3, ad: 'Üst hol — Galeriyi iki yandan saran aydınlık geçiş' },
  { k: 1, p: [3.45, 6.0], b: [1.0, 4.35, 3.5], t: 2.2, ad: 'Yatak odası 2 (13,5 m²)' },
  { k: 1, p: [5.15, 6.8], b: [2.6, 4.25, 11.2], t: 2.8, ad: 'Ebeveyn süiti (16,6 m²) — Banyo, giyinme ve balkon' },
  { k: 1, p: [4.45, 12.0], b: [7.6, 0.3, 15.6], t: 3, ad: 'Ebeveyn balkonu (6,4 m²) — Havuz ve bahçeye bakış' },
  { k: 1, p: [1.4, 9.4], b: [1.0, 4.7, 11.2], t: 1.4, ad: 'Giyinme odası (5 m²)' },
  { k: 1, p: [11.7, 7.45], b: [9.6, 4.3, 10.5], t: 2.6, ad: 'Yatak odası 3 (15,4 m²) — Kendi banyosuyla' },
  { k: 0, p: [10.95, 8.0], ad: 'Zemin kata dönüş — Terasa çıkış' },
  { k: 0, p: [8.95, 9.75], b: [6, 0.4, 14.5], t: 1.4, ad: 'Teras (Seki) — Salondan havuza uzanan oturma alanı' },
  { k: 0, p: [11.75, 15.4], ad: 'Bahçe yürüyüşü' },
  { k: 0, p: [9.3, 19.9], b: [7.4, 3.0, 9], t: 3, aks: 1, u: 5, ad: 'Havuz başı — Akşam ışığında villa' }
];
let tur = null;
const turBilgi = $('tur-bilgi');

function turGoster() {
  if (!turBilgi) return;
  if (!tur) { turBilgi.classList.add('yok'); return; }
  const s = TUR[tur.i];
  if (!s?.ad) { turBilgi.classList.add('yok'); return; }
  turBilgi.textContent = `${tur.i + 1} / ${TUR.length} · ${s.ad}`;
  turBilgi.classList.remove('yok');
}
// Tur bitince iletişim kartı; yeni tur ya da kapatma düğmesi gizler
function turSon(ac) { const e = $('tur-son'); if (!e) return; e.hidden = !ac; if (ac) $('tur-son-b').focus({ preventScroll: true }); }
$('tur-son-k')?.addEventListener('click', () => { turSon(false); $('c').focus({ preventScroll: true }); });
function turBas(i = 0) { turSon(false); tur = { i, t: 0, e: 'yol' }; elle = 0; $('bas').classList.add('yok'); turAd(); turIler(); }
function turAd() { const b = $('tur'); b.textContent = tur ? 'Turu durdur' : 'Beni gezdir'; b.ariaPressed = tur ? 'true' : 'false'; turGoster(); }
function turDur() { if (!tur) return; tur = null; dur(); turAd(); }
function turIler() {
  const s = TUR[tur.i];
  if (!s) { tur = null; dur(); turAd(); turSon(true); return; }
  turGoster();
  const y = planla(s.k, ...s.p);
  tur.e = 'yol'; tur.t = 0;
  if (!y) { tur.i++; return turIler(); }
  yuru(y, () => {
    tur.e = 'bak'; tur.t = 0;
    if (s.aks && secili === 'gun') isikDegis('aks');
  });
}
function turAdim(d) {
  const s = TUR[tur.i];
  if (tur.e === 'bak') {
    tur.t += d;
    const son = (s.t || 0) + (s.u || 0);
    const h = tur.t < (s.t || 0) ? s.b : s.c || s.b;
    if (h) {
      yaH = ya + acI(ya, yonu(h[0], h[2]));
      egH = Math.atan2(h[1] - kam.position.y, Math.hypot(h[0] - P.x, h[2] - P.z));
    }
    if (tur.t >= son) { tur.i++; turIler(); }
  }
}

// ---------- ışık ----------
let degis = false;
async function isikDegis(k) {
  if (degis || secili === k) return;
  degis = true; $(k).ariaBusy = 'true';
  const y = setTimeout(() => {
    top_ = telefon ? 7.7e6 : 10.1e6; inen = 0; ilerle();
    $('yy').textContent = 'Işık değişiyor';
    $('yuk').classList.remove('yok');
  }, tur ? 1500 : 300);
  try {
    await isikYukle(k, true);
    fotografla(cv, eski, ciz, tur ? 2.6 : 0.9);
    isikUygula(k);
    for (const a in IH) IH[a].value = hazir[k][a];
    for (const a in kupler) { kupler[a].t.dispose(); delete kupler[a]; }
    bIx = -2; pozA = null;
  } catch (e) {
    console.error(e);
    ipucu('Yüklenemedi, tekrar deneyin');
  } finally {
    clearTimeout(y);
    $(k).ariaBusy = 'false';
    $('yuk').classList.add('yok');
    degis = false;
  }
}
for (const k of ['gun', 'aks']) $(k).addEventListener('click', () => isikDegis(k));

// ---------- kamera ----------
const enBoy = () => innerWidth / innerHeight;
// Dik ekranda yatay görüş 58°'ye açılır, dikey 92°'yi geçmez: kenardaki eşya uzamaz
const gorus = () => {
  const o = enBoy();
  if (o < 1) return lim(2 * Math.atan(Math.tan(29 * Math.PI / 180) / o) * 180 / Math.PI, 78, 92);
  return o < 1.2 ? 74 : 66 - 4 * lim((o - 1.78) / 0.3, 0, 1);
};
let pozA = null;
function kamKur(d) {
  const h = zemin(), y = 1 - Math.exp(-d * 11);
  P.h += (h - P.h) * (d ? y : 1);
  const b = az ? 0 : Math.sin(adimF * Math.PI * 2) * 0.011 * Math.min(1, yurHiz);
  kam.position.set(P.x, P.h + 1.62 + b, P.z);
  kam.fov = gorus(); kam.up.set(0, 1, 0);
  const c = Math.cos(eg);
  kam.lookAt(P.x - Math.sin(ya) * c, P.h + 1.62 + b + Math.sin(eg), P.z + Math.cos(ya) * c);
  const ic = icte_(), i = oda_(), s = secili === 'gun' ? 6 : 7;
  const hd = P.k === 3 ? (s === 6 ? 1.5 : BA) : P.k === 2 ? (s === 6 ? 2.45 : 1.2) : ic ? (i >= 0 ? BOL[i][s] : s === 6 ? 2.15 : 1.15) : P.z < 1.6 && P.x > 5 && P.x < 9.5 && s === 6 ? 1.7 : disPoz();
  pozA = pozA === null || !d ? hd : pozA + (hd - pozA) * (1 - Math.exp(-d * 2.2));
  G.poz.value = 2 ** pozA;
  const kd = secili === 'gun' ? (P.k === 0 && P.z < 1.6 && !evde(P.x, P.z) ? 3.2 : ic ? 1.25 : 1) : 1;
  U.disK.value += (kd - U.disK.value) * (d ? 1 - Math.exp(-d * 2.2) : 1);
}

// ---------- döngü ----------
const tus = new Set(), kol = { id: null, x: 0, y: 0, dx: 0, dy: 0 };
function adim(d) {
  U.zaman.value += az ? 0 : d;
  let vx = 0, vz = 0;
  const il = (tus.has('w') || tus.has('arrowup') ? 1 : 0) - (tus.has('s') || tus.has('arrowdown') ? 1 : 0) - kol.dy;
  const yn = (tus.has('d') ? 1 : 0) - (tus.has('a') ? 1 : 0) + kol.dx;
  const dn = (tus.has('arrowright') || tus.has('e') ? 1 : 0) - (tus.has('arrowleft') || tus.has('q') ? 1 : 0);
  if (dn) { yaH += dn * d * 1.9; elle = performance.now(); if (tur) turDur(); }
  if (il || yn) {
    if (yol || tur) { turDur(); dur(); }
    const m = Math.hypot(il, yn), k = (tus.has('shift') ? 3.1 : 1.75) * Math.min(1, m) / m, s = Math.sin(ya), c = Math.cos(ya);
    vx = (-s * il - c * yn) * k; vz = (c * il - s * yn) * k;
  } else if (yol) {
    let q = yol[yolI];
    const u = Math.hypot(q[0] - P.x, q[1] - P.z);
    if (u < (yolI < yol.length - 1 ? 0.16 : 0.05)) {
      yolI++; takil = 0;
      if (yolI >= yol.length) { const f = yolSon; dur(); if (f) f(); }
    }
    if (yol) {
      q = yol[yolI];
      const u2 = Math.hypot(q[0] - P.x, q[1] - P.z) || 1;
      let kalan = u2;
      for (let i = yolI; i < yol.length - 1; i++) kalan += Math.hypot(yol[i + 1][0] - yol[i][0], yol[i + 1][1] - yol[i][1]);
      const k = (tur ? 1.3 : 1.7) * (P.k > 1 ? 0.72 : 1) * Math.min(1, 0.25 + kalan * 1.1);
      vx = (q[0] - P.x) / u2 * k; vz = (q[1] - P.z) / u2 * k;
      if (performance.now() - elle > 1600) {
        let l = 1.15, i = yolI, a = [P.x, P.z], b = yol[i];
        for (;;) {
          const m = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (m >= l || i >= yol.length - 1) { const t = m > l ? l / m : 1; b = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; break; }
          l -= m; a = b; b = yol[++i];
        }
        const s = tur && TUR[tur.i], bk = s && s.b && kalan < 1.3;
        if (bk) {
          yaH = ya + acI(ya, yonu(s.b[0], s.b[2]));
          egH = Math.atan2(s.b[1] - kam.position.y, Math.hypot(s.b[0] - P.x, s.b[2] - P.z));
        } else if (Math.hypot(b[0] - P.x, b[1] - P.z) > 0.25) {
          yaH = ya + acI(ya, yonu(...b));
          egH = P.k > 1 ? (yol.at(-1)[2] >= MER[P.k].ust ? 0.10 : -0.20) : -0.05;
        }
      }
    }
  }
  const y = 1 - Math.exp(-d * 9);
  hizX += (vx - hizX) * y; hizZ += (vz - hizZ) * y;
  const hz = Math.hypot(hizX, hizZ);
  if (hz > 0.02) {
    const x = P.x, z = P.z;
    it(hizX * d, hizZ * d);
    const g = Math.hypot(P.x - x, P.z - z);
    adimF += g / 1.45;
    yurHiz += (g / Math.max(d, 0.001) - yurHiz) * y;
    if (yol && g < hz * d * 0.25 && d) {
      takil += d;
      if (takil > 1.2) {
        dur();
        if (tur) { tur.i++; turIler(); }
      }
    }
  } else yurHiz *= 1 - y;
  if (tur) turAdim(d);
  const by = 1 - Math.exp(-d * (tur || yol && performance.now() - elle > 1600 ? 2.6 : 14));
  ya += (yaH - ya) * by; eg += (egH - eg) * by;
  kamKur(d);
  if (isaret.visible) isaret.material.uniforms.t.value += d;
  ciz();
  arayuz();
}

let kal = 1, sur = [], w0 = 0, hazirMi = false, son = 0;
function boyut() {
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * kal);
  r.setSize(innerWidth, innerHeight, false);
  kam.aspect = enBoy();
  w0 = innerWidth * 1e4 + innerHeight;
  ayBoy();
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
    if (o > 30) {
      if (kal > 0.62) { kal = Math.max(0.6, kal * 0.85); boyut(); adim(0); }
      else if (yansimaAcik) yansimaAcik = false;
    }
  }
}

// ---------- hedef işareti & dokunarak yürüme ----------
const isaret = new T.Mesh(
  new T.RingGeometry(0.13, 0.17, 40).rotateX(-Math.PI / 2),
  new T.ShaderMaterial({
    uniforms: { t: { value: 0 } },
    vertexShader: `uniform float t;void main(){vec3 p=position*(1.+.12*sin(t*5.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `void main(){gl_FragColor=vec4(1.,1.,1.,.85);}`,
    transparent: true, depthWrite: false
  })
);
isaret.visible = false; isaret.renderOrder = 6; S.add(isaret);
const rc = new T.Raycaster();

function dokunGit(cx, cy) {
  rc.setFromCamera(new T.Vector2(cx / innerWidth * 2 - 1, 1 - cy / innerHeight * 2), kam);
  const v = rc.intersectObjects(KATI, false)[0], o = rc.ray.origin, d = rc.ray.direction;
  const bu = kat_();
  let x, z, k = bu;
  const t0 = bu >= 0 && d.y < -0.02 ? -o.y / d.y : 1e9;
  const q0 = v?.point, inis = bu === 0 && v && q0.x > 11.05 && q0.x < 12.05 && q0.z > 0.2 && q0.z < 3.02 && q0.y < 2.05;
  if (inis) { k = -1; x = 9.7; z = 3.95; }
  else if (bu < 0) {
    if (!v) return;
    if (q0.x > 9.2 && q0.z < 3.45 && (q0.x < 10.24 || q0.z < 2.9)) { k = 0; x = 11.5; z = 3.6; } else { x = q0.x; z = q0.z; }
  } else if (v && v.distance < Math.min(t0 + 0.05, 40)) {
    const q = v.point; x = q.x; z = q.z; k = q.y > 3.3 ? 1 : 0;
    if (v.face.normal.y < 0.5 && bu === 1 && q.y > 3.3) k = 1;
    if (bu === 0 && x > 9.22 && (x < 10.24 && z < 3.5 || z < 1.25 || q.y > 2.05 && z < 3) && evde(x, z)) { k = 1; x = 10.9; z = 3.75; }
    else if (bu === 1 && x > 9.25 && z < 3 && k === 0) { k = 0; x = 9.7; z = 3.98; }
    else if (k !== bu && bu === 0) k = 0;
  } else if (t0 < 60) { x = o.x + d.x * t0; z = o.z + d.z * t0; k = 0; }
  else return;
  if (k === bu && P.k < 2) {
    const H = HR(k), dx = P.x - x, dz = P.z - z, L = Math.hypot(dx, dz) || 1;
    let i = 0;
    while (i < L && !H.ok(x, z)) { x += dx / L * 0.06; z += dz / L * 0.06; i += 0.06; }
    if (i >= L - 0.3) { ipucu(null); return; }
  }
  const y = planla(k, x, z);
  if (!y || !y.length) { ipucu('Oraya yol yok'); return; }
  turDur(); elle = 0; yuru(y);
  const s = y.at(-1);
  isaret.position.set(s[0], (k ? kot(k) : evde(s[0], s[1]) ? 0 : -0.03) + 0.02, s[1]);
  isaret.visible = true; ipucu(0);
}

// ---------- dokunma & klavye ----------
const al_ = $('sahne'), PT = new Map(), kolE = $('kol');
al_.addEventListener('pointerdown', e => {
  if (!hazirMi || !$('bas').classList.contains('yok')) return;
  try { al_.setPointerCapture(e.pointerId); } catch {}
  const sol = e.pointerType !== 'mouse' && kol.id === null && e.clientX < innerWidth * 0.45 && e.clientY > innerHeight * 0.45;
  PT.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp, yol: 0, kol: sol });
  if (sol) { kol.id = e.pointerId; kol.x = e.clientX; kol.y = e.clientY; }
});
al_.addEventListener('pointermove', e => {
  const q = PT.get(e.pointerId);
  if (!q) return;
  const dx = e.clientX - q.x, dy = e.clientY - q.y;
  q.yol += Math.abs(dx) + Math.abs(dy); q.x = e.clientX; q.y = e.clientY;
  if (q.kol) {
    const a = e.clientX - kol.x, b = e.clientY - kol.y, m = Math.hypot(a, b), mx = 46;
    if (m > 10) {
      kolE.classList.remove('yok');
      kolE.style.transform = `translate(${kol.x}px,${kol.y}px)`;
      const k = Math.min(m, mx) / m;
      kolE.firstElementChild.style.transform = `translate(${a * k}px,${b * k}px)`;
      const g = Math.max(0, Math.min(1, (m - 10) / (mx - 10)));
      kol.dx = a / m * g; kol.dy = b / m * g; ipucu(0);
    }
    return;
  }
  if (q.yol < 6) return;
  const o = kam.fov * Math.PI / 180 / innerHeight * 1.15;
  yaH -= dx * o; egH = lim(egH + dy * o, -1.2, 1.25);
  elle = performance.now(); if (tur) turDur(); ipucu(0);
});
const birak = e => {
  const q = PT.get(e.pointerId); PT.delete(e.pointerId);
  if (!q) return;
  if (q.kol) { kol.id = null; kol.dx = kol.dy = 0; kolE.classList.add('yok'); }
  if (e.type === 'pointerup' && q.yol < 9 && e.timeStamp - q.t < 700) dokunGit(e.clientX, e.clientY);
};
al_.addEventListener('pointerup', birak);
al_.addEventListener('pointercancel', birak);
al_.addEventListener('contextmenu', e => e.preventDefault());
for (const g of ['gesturestart', 'gesturechange']) document.addEventListener(g, e => e.preventDefault());

const planDlg = $('plan');
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || planDlg?.open) return;
  const k = e.key.toLowerCase();
  if (['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
    if (/arrow/.test(k) && e.target.closest?.('button,a')) return;
    e.preventDefault();
    if (!$('bas').classList.contains('yok')) basla(0);
    tus.add(k); ipucu(0);
  }
  if (k === 'shift') tus.add(k);
});
addEventListener('keyup', e => tus.delete(e.key.toLowerCase()));
addEventListener('blur', () => tus.clear());

// ---------- arayüz & native <dialog> kat planı ----------
let ipT;
function ipucu(m) {
  const e = $('ipucu'); clearTimeout(ipT);
  if (!m) { e.classList.add('yok'); return; }
  e.textContent = m; e.classList.remove('yok');
  ipT = setTimeout(() => e.classList.add('yok'), 7000);
}

const pf = [$('pz'), $('pu'), $('pb')], ok = [$('oz'), $('ou'), $('ob')], bf = [$('bz'), $('bu'), $('bb')];   // sıra: zemin, üst, bodrum
let sonB = -9, sonK = -1;

function arayuz() {
  const k = kat_() < 0 ? 2 : kat_();
  if (k !== sonK) { sonK = k; pf.forEach((e, i) => e.toggleAttribute('hidden', i !== k)); }
  const t = `translate(${(P.x * 100).toFixed(0)} ${(P.z * 100).toFixed(0)}) rotate(${(ya * 180 / Math.PI + 180).toFixed(1)})`;
  ok[k].setAttribute('transform', t);
  if (planDlg?.open) {
    for (let i = 0; i < 3; i++) {
      const o = bf[i].querySelector('.ok');
      o.toggleAttribute('hidden', i !== k);
      if (i === k) o.setAttribute('transform', t);
    }
  }
  const ic = icte_(), b = P.k > 1 ? -P.k : ic ? bolge(P.x, P.z, P.k) : -1;
  const kod = balkonda() ? -4 : b;
  if (kod !== sonB) {
    sonB = kod;
    const e = $('m2');
    if (b >= 0) {
      e.innerHTML = `<small>${BOL[b][8]}</small><span>${BOL[b][5] ? BOL[b][5] + " m²" : "Bodruma iner"}</span>${b > 3 && b < 9 ? '<small>70 m² açık alanda</small>' : ''}`;
      e.classList.remove('yok');
    } else if (balkonda()) {
      e.innerHTML = `<small>Ebeveyn balkonu</small><span>6,4 m²</span>`;
      e.classList.remove('yok');
    } else if (P.k > 1) {
      e.innerHTML = `<small>${P.k === 3 ? 'Bodrum merdiveni' : 'Merdiven'}</small><span>Kat geçişi</span>`;
      e.classList.remove('yok');
    } else e.classList.add('yok');
  }
}

$('mini')?.addEventListener('click', () => { if (planDlg && !planDlg.open) { planDlg.showModal(); const k = kat_() < 0 ? 2 : kat_(); bf.forEach((s, i) => { s.parentNode.style.order = i === k ? -1 : 0; }); planDlg.scrollTop = 0; arayuz(); } });
$('kapat')?.addEventListener('click', () => planDlg?.close());
bf.forEach((s, i) => s?.addEventListener('click', e => {
  const m = s.getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
  const y = planla(i === 2 ? -1 : i, q.x / 100, q.y / 100);
  if (!y || !y.length) return;
  turDur(); planDlg?.close(); elle = 0; yuru(y);
  const l = y.at(-1);
  isaret.position.set(l[0], kot(i === 2 ? -1 : i) + 0.02, l[1]);
  isaret.visible = true;
}));

$('tur')?.addEventListener('click', () => tur ? turDur() : turBas(enYakin()));
function enYakin() {
  if (P.z < 0) return 0;
  let en = 1e9, i0 = 0;
  TUR.forEach((s, i) => {
    const d = Math.hypot(s.p[0] - P.x, s.p[1] - P.z) + (s.k !== (P.k > 1 ? s.k : P.k) ? 20 : 0);
    if (d < en) { en = d; i0 = i; }
  });
  return i0;
}

function basla(t) {
  $('bas').classList.add('yok');
  $('bas').inert = true;
  document.body.classList.add('yuruyor');
  if (t) turBas(0);
  else ipucu(telefon || matchMedia('(pointer:coarse)').matches
    ? 'Zemine dokunun, oraya yürüyün. Sol altta parmağınızı kaydırarak da yürüyebilirsiniz.'
    : 'W A S D ile yürüyün, fareyle sürükleyip bakın. Zemine tıklarsanız oraya yürürsünüz.');
}
$('kendin')?.addEventListener('click', () => basla(0));
$('gezdir')?.addEventListener('click', () => basla(1));

// ---------- yükleme ----------
cv.addEventListener('webglcontextlost', e => {
  e.preventDefault(); hazirMi = false;
  $('yy').textContent = 'Görüntü durdu, sayfayı yenileyin';
  $('yb').parentNode.style.display = 'none';
  $('yuk').classList.remove('yok');
  try { if (!dusuk) { sessionStorage.setItem('villa-dusuk', '1'); location.reload(); } } catch {}
});

async function katlar() {
  const R = await Promise.all([0, 1, 2, 3, 4, 5, 8, 9, 10, 11, 12].map(async i => createImageBitmap(
    new Blob([await dokuRaw(`v/k${i}.webp`)], { type: 'image/webp' }),
    { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }
  )));
  const n = dusuk ? 512 : telefon ? 768 : 1024, d = new Uint8Array(n * n * 4 * R.length), c = document.createElement('canvas');
  c.width = c.height = n;
  const x = c.getContext('2d', { willReadFrequently: true });
  R.forEach((b, i) => { x.drawImage(b, 0, 0, n, n); d.set(x.getImageData(0, 0, n, n).data, i * n * n * 4); b.close?.(); });
  const t = new T.DataArrayTexture(d, n, n, R.length);
  t.format = T.RGBAFormat; t.wrapS = t.wrapT = T.RepeatWrapping;
  t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter;
  t.generateMipmaps = true; t.anisotropy = Math.min(telefon ? 2 : 8, r.capabilities.getMaxAnisotropy());
  t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; };
  r.initTexture(t); G.kat.value = t;
  G.parke.value = await doku('k6.webp', { say: 1, sar: 1, sarT: 1 });
}

import { al } from './ortak.js?s=20261229v18';
const dokuRaw = u => al(u, sayac);

(async () => {
  try {
    const basIsik = urlParam('isik') === 'aks' ? 'aks' : 'gun';
    top_ = telefon ? 10e6 : 11.9e6;
    boyut();
    const [m, i, vb, bb] = await Promise.all([
      binAl('v/model.bin', sayac),
      binAl('v/ic.bin', sayac),
      binAl('v/ek_V.bin', sayac),
      binAl('v/icb.bin', sayac),
      katlar(),
      Promise.all(['oak', 'ash', 'aspen', 'pine'].map(async n => { yaprak[n] = await doku(n + '.webp', { say: 1, sar: 1 }); })),
      isikYukle(basIsik, 1)
    ]);
    Mbin = m; Ibin = i; Vbin = vb; Bbin = bb; J = m.j; IJ = i.j;
    const n = IJ.d.lutn[0], l = ia_('lut'), e = new Uint8Array(n * n * n * 4);
    for (let k = 0; k < n * n * n; k++) { e[k * 4] = l[k * 3]; e[k * 4 + 1] = l[k * 3 + 1]; e[k * 4 + 2] = l[k * 3 + 2]; e[k * 4 + 3] = 255; }
    const et = new T.Data3DTexture(e, n, n, n);
    et.minFilter = et.magFilter = T.LinearFilter; et.unpackAlignment = 1; et.needsUpdate = true;
    G.egri.value = et;
    H0 = harita('g0'); H1 = harita('g1'); HB = harita('gb', Bbin.j, Bbin.ar);
    kur(); icKur();
    await insanKur().catch(e => console.warn('figür yüklenemedi', e));
    isikUygula(basIsik);
    for (const a in IH) IH[a].value = hazir[basIsik][a];

    // ?oda=... derin bağlantısı varsa doğrudan o odada başlat
    const odaKey = urlParam('oda');
    const nokta = odaKey && ODA_NOKTA[odaKey];
    if (nokta) {
      P.x = nokta.x; P.z = nokta.z; P.k = nokta.k; P.h = kot(nokta.k); P.hs = 0;
      ya = yaH = nokta.y; eg = egH = -0.04;
    }

    await new Promise(res => setTimeout(res));
    kamKur(0); arayuz(); ciz();
    hazirMi = true;
    $('yuk').classList.add('yok');
    if (nokta) {
      basla(0);
    } else {
      $('bas').classList.remove('yok');
      $('gezdir').focus({ preventScroll: true });
    }
    requestAnimationFrame(kare);
  } catch (e) {
    console.error(e);
    $('yy').textContent = 'Yüklenemedi. Bağlantınızı kontrol edip sayfayı yenileyin.';
    $('yb').parentNode.style.display = 'none';
  }
})();
