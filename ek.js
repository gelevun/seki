// Seki ek donanım katmanı: dış mutfak, dış duş, havuz kapağı, bahçe ağaçları, hava ve su hatları
// Işıklar Cycles ile önceden hesaplandı (v/ek_*). Koordinatlar villa içi: x doğu, y yukarı, z güney.
import * as T from './three.module.min.js';
import { al, binAl, dokuYukle, parcaKur, KAR } from './ortak.js?s=20261228v15';

// Yetişmiş ağaçlar: villa no → [tür, x, z, boy]
export const AGAC = { 1: ['disb1', 10.9, 12.0, 4.3], 2: ['disb1', -2.4, 11.6, 4.4], 3: ['mese2', -2.6, 8, 4.6], 4: ['disb1', 11.6, 13.0, 4.3], 5: ['mese2', 13.6, 12.6, 4.6], 6: ['disb1', 11.4, 12.4, 4.3], 7: ['mese2', 15.1, 6.9, 4.5], 8: ['disb1', 1.65, 15.8, 4.2], 9: ['mese2', 12.8, 12.6, 4.5] };
// Dış mutfak ve duş dokuz villanın hepsinde var: ek_X öne çıkan villanın ayrıntılı takımı (villa içi koordinat),
// ek_Y öteki sekiz villa (dünya koordinatı), ek_V tek villa modeli. Yerleri: tools/yer.py. Kesin yer uygulama projesinde.
const XZ = [7, 8.6, 14, 16.1];

// Yere düşen gölge yaması: var olan zemini çarpar (2 × doku × zemin). L: [x0, z0, x1, z1, y, u0, v0, u1, v1]
export function yamaKur(T, M, L) {
  const P = [], V = [], I = [];
  L.forEach(([a, b, c, d, y, u0, v0, u1, v1], i) => {
    P.push(a, y, b, c, y, b, c, y, d, a, y, d); V.push(u0, v0, u1, v0, u1, v1, u0, v1);
    I.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2);
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('uv', new T.BufferAttribute(new Float32Array(V), 2));
  g.setIndex(I);
  const m = new T.Mesh(g, M({
    u: { h: { value: null }, h2: { value: null } },
    v: `varying vec2 u_;void main(){u_=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    f: `uniform sampler2D h,h2;uniform float gece;varying vec2 u_;${KAR}void main(){gl_FragColor=vec4(iki(h,h2,u_,gece),1.);}`,
    o: { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.DstColorFactor, blendDst: T.SrcColorFactor }
  }));
  m.renderOrder = 1; m.frustumCulled = false;
  return m;
}

// Kayar havuz kapağı: kp 0 açık, 1 kapalı. havuz: [x0, z0, x1, z1, kot]
export function kapakKur(T, M, havuz, kp) {
  const P = [], N = [], I = [];
  havuz.forEach(([a, b, c, d, z], i) => {
    P.push(a, z - .085, b, c, z - .085, b, c, z - .085, d, a, z - .085, d);
    for (const [u, w] of [[0, 0], [1, 0], [1, 1], [0, 1]]) N.push(u, w, c - a, d - b);
    I.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2);
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  g.setAttribute('q', new T.BufferAttribute(new Float32Array(N), 4));
  g.setIndex(I);
  const m = new T.Mesh(g, M({
    u: { h: { value: null }, h2: { value: null }, kp },
    v: `attribute vec4 q;varying vec4 q_;varying vec3 w_;void main(){q_=q;w_=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    f: `uniform sampler2D h,h2;uniform float gece,kp;varying vec4 q_;varying vec3 w_;${KAR}void main(){float x=q_.x*q_.z,uc=q_.z*kp;if(x>uc||kp<.004)discard;float s=(uc-x)/.075,f=fract(s),w=fwidth(s);float c=smoothstep(0.,.16+w,f)*smoothstep(0.,.16+w,1.-f);c=mix(c,.86,clamp(w*1.6-.25,0.,1.));float kv=mix(1.,.93+.12*f,clamp(1.-w*2.,0.,1.));float u=smoothstep(0.,.05,uc-x);vec3 l=iki(h,h2,q_.xy,gece);gl_FragColor=vec4(l*vec3(.99,1.,.985)*mix(.62,1.,c)*kv*mix(.78,1.06,u),1.);}`,
    o: { side: T.DoubleSide }
  }));
  m.frustumCulled = false;
  return m;
}

// Tek ışıklı sayfalarda (yerleşim, villa, içinde yürü) kapağı açıp kapatan düğme; adim(d) her karede çağrılır
export function kapakDugme(b, kp, cogul) {
  let hedef = kp.value;
  const yaz = () => { b.textContent = `Havuz${cogul ? 'ları' : 'u'} ${hedef > .5 ? 'aç' : 'kapat'}`; };
  b.addEventListener('click', () => { hedef = hedef > .5 ? 0 : 1; yaz(); });
  yaz();
  return d => { const f = hedef - kp.value; kp.value = Math.abs(f) < .002 ? hedef : kp.value + Math.sign(f) * Math.min(Math.abs(f), d * .42); };
}

// Hatlar: temiz hava, kullanılmış hava, su [renk, hız, yarıçap, noktalar...]
const H = {
  hava: ['#9ff0dc', 1, .055, [[11.3, 2.3], [11.3, 3.6], [6.6, 3.6], [6.6, 7.2]], [[6.6, 3.6], [2.4, 3.6], [2.4, 7.6]], [[2.4, 3.6], [2.4, 1.6]], [[6.6, 6.2], [9.4, 6.2]]],
  cikis: ['#ffb066', 1, .045, [[4.7, 1.5], [4.7, 3.25], [10.95, 3.25], [10.95, 2.3]], [[10.95, 7.6], [10.95, 3.25]]],
  su: ['#6cc3ff', 1, .045, [[13.6, -2.6], [13.6, 1.4]], [[13.6, 3.4], [13.6, 4.4], [11.7, 4.4], [11.7, 7.9]], [[11.7, 4.4], [5.1, 4.4], [5.1, 1.7]], [[13.6, 4.4], [13.6, 8.6], [12.4, 8.6], [12.4, 11.2]]]
};

// Bodrum: evin oturduğu alanda zemin açılır, altındaki kat görünür. bo 0 kapalı, 1 açık (kuzeyden güneye açılır)
const IZ = [[0, 0, 5.8, 1.5], [9, 0, 12.25, 1.5], [0, 1.5, 12.25, 8.7], [8.65, 8.7, 12.25, 9.05], [0, 8.7, 5.8, 11.1]];
async function bodrumKur(T, r, M, kati, bo, kucuk) {
  const [b, h] = await Promise.all([binAl('v/ek_Bd.bin'), dokuYukle(T, r, `ek_Bd${kucuk ? '_m' : ''}.webp`)]);
  const P = [], I = [];
  IZ.forEach(([a, b, c, d], i) => {
    P.push(a, .03, b, c, .03, b, c, .03, d, a, .03, d);
    I.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2);
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  g.setIndex(I);
  const v = `varying float z_;void main(){z_=position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, at = 'if(z_>bo*11.2||bo<.01)discard;';
  const kalip = (o, f) => M({ u: { bo }, v, f, o: { side: T.DoubleSide, stencilWrite: true, stencilRef: 1, ...o } });
  // önce izi işaretle, sonra o alanın derinliğini sıfırla, sonra bodrumu yalnız orada çiz
  const m1 = kalip({ colorWrite: false, depthFunc: T.AlwaysDepth, depthWrite: false, stencilZPass: T.ReplaceStencilOp }, `uniform float bo;varying float z_;void main(){${at}gl_FragColor=vec4(0.);}`);
  const m2 = kalip({ depthFunc: T.AlwaysDepth, stencilFunc: T.EqualStencilFunc }, `uniform float bo;varying float z_;void main(){${at}gl_FragColor=vec4(.05,.052,.058,1.);gl_FragDepth=1.;}`);
  const m3 = kati();
  m3.uniforms.h.value = h; m3.uniforms.h2.value = h; m3.side = T.DoubleSide;
  m3.stencilWrite = true; m3.stencilRef = 1; m3.stencilFunc = T.EqualStencilFunc;
  const o = new T.Group();
  [[g, m1], [g, m2], [parcaKur(T, b.ar, 'Bd'), m3]].forEach(([q, m], i) => {
    const e = new T.Mesh(q, m); e.renderOrder = .5 + i * .1; e.frustumCulled = false; o.add(e);
  });
  o.visible = false;
  return o;
}

export async function ekKur({ r, U, M, kati, KES, villalar, havuz, secili, kucuk, set = ['X'], bodrum = false }) {
  const EK = { kp: { value: 0 }, st: { value: 0 }, bo: { value: 0 } };
  const bas = villalar.find(v => v.id === secili);
  const grup = {};
  for (const s of set) {
    const b = await binAl(`v/ek_${s}.bin`), m_ = kucuk ? '_m' : '';
    const [g1, g2, z1, z2] = await Promise.all([`ek_${s}${m_}_gun`, `ek_${s}${m_}_aks`, `ek_${s}_z_gun`, `ek_${s}_z_aks`].map(u => dokuYukle(T, r, u + '.webp')));
    const g = parcaKur(T, b.ar, s);
    const mk = kati({ kesit: KES });
    mk.uniforms.h.value = g1; mk.uniforms.h2.value = g2; mk.side = T.DoubleSide;
    const zm = yamaKur(T, M, [[...XZ, 0.022, 0, 0, 1, 1]]);
    zm.material.uniforms.h.value = z1; zm.material.uniforms.h2.value = z2;
    const o = new T.Group();
    o.add(new T.Mesh(g, mk), zm); bas.o.add(o); grup[s] = o;
  }

  // öteki sekiz villanın mutfağı ve duşu
  {
    const m_ = kucuk ? '_m' : '', b = await binAl('v/ek_Y.bin');
    const [g1, g2, z1, z2] = await Promise.all([`ek_Y${m_}_gun`, `ek_Y${m_}_aks`, 'ek_Y_z_gun', 'ek_Y_z_aks'].map(u => dokuYukle(T, r, u + '.webp')));
    const mt = kati(), zm = yamaKur(T, M, b.j.zemin);
    mt.uniforms.h.value = g1; mt.uniforms.h2.value = g2; mt.side = T.DoubleSide;
    zm.material.uniforms.h.value = z1; zm.material.uniforms.h2.value = z2;
    const y = new T.Mesh(parcaKur(T, b.ar, 'Y', 140), mt); y.frustumCulled = false;
    bas.o.parent.add(y, zm);
  }

  // ---------- havuz kapağı ----------
  const [k1, k2] = await Promise.all(['gun', 'aks'].map(k => dokuYukle(T, r, `ek_H_${k}.webp`, { duz: 1 })));
  const km = kapakKur(T, M, havuz, EK.kp);
  km.material.uniforms.h.value = k1; km.material.uniforms.h2.value = k2;
  bas.o.parent.add(km);

  // ---------- hava ve su hatları (yalnız seçili villa) ----------
  const hat = new T.Group(), Y = 1.35;
  for (const [renk, hiz, rr, ...yol] of Object.values(H)) {
    const p = [], l = [], ix = [];
    for (const y of yol) {
      let u = 0;
      for (let i = 0; i < y.length - 1; i++) {
        const A = new T.Vector3(y[i][0], Y, y[i][1]), B = new T.Vector3(y[i + 1][0], Y, y[i + 1][1]), L = A.distanceTo(B);
        const d = B.clone().sub(A).normalize(), n = new T.Vector3(-d.z, 0, d.x);
        const bs = p.length / 3, uz = i < y.length - 2 ? rr : 0, on = i ? rr : 0;
        for (const [t, k] of [[-on, -1], [-on, 1], [L + uz, 1], [L + uz, -1]]) {
          const q = A.clone().addScaledVector(d, t).addScaledVector(n, k * rr);
          p.push(q.x, q.y, q.z); l.push(u + t, k);
        }
        ix.push(bs, bs + 1, bs + 2, bs, bs + 2, bs + 3);
        u += L;
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3));
    g.setAttribute('l', new T.BufferAttribute(new Float32Array(l), 2));
    g.setIndex(ix);
    const m = new T.Mesh(g, M({
      u: { c: { value: new T.Color().setStyle(renk, T.LinearSRGBColorSpace) }, st: EK.st, hz: { value: hiz } },
      v: `attribute vec2 l;varying vec2 l_;void main(){l_=l;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      f: `uniform vec3 c;uniform float st,zaman,hz;varying vec2 l_;void main(){float a=fract(l_.x*1.25-zaman*.7*hz);float o=smoothstep(0.,.08,a)*(1.-smoothstep(.52,.6,a));gl_FragColor=vec4(mix(c*.55,mix(c,vec3(1.),.35),o),st*.96);}`,
      o: { transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide }
    }));
    m.renderOrder = 8; hat.add(m);
  }
  // cihaz ve depo
  const kt = (x0, z0, x1, z1, renk) => {
    const g = new T.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, Y, (z0 + z1) / 2);
    const m = new T.Mesh(g, M({
      u: { c: { value: new T.Color().setStyle(renk, T.LinearSRGBColorSpace) }, st: EK.st, o: { value: new T.Vector2(x1 - x0, z1 - z0) } },
      v: `varying vec2 u_;void main(){u_=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      f: `uniform vec3 c;uniform vec2 o;uniform float st;varying vec2 u_;void main(){vec2 q=abs(u_-.5)*o,b=o*.5-.16;float d=length(max(q-b,0.))-.14;float w=fwidth(d);float i=1.-smoothstep(-w,w,d),k=1.-smoothstep(-w,w,abs(d+.03)-.03);gl_FragColor=vec4(mix(c*.42,c,k),i*st*.94);}`,
      o: { transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide }
    }));
    m.renderOrder = 9; hat.add(m);
  };
  kt(10.6, 1.5, 11.75, 2.4, '#9ff0dc');
  kt(12.95, 1.3, 14.25, 3.5, '#6cc3ff');
  bas.o.add(hat);
  hat.visible = false;
  const bod = bodrum ? await bodrumKur(T, r, M, kati, EK.bo, kucuk) : null;
  if (bod) bas.o.add(bod);
  return { EK, grup, hat, ciz() { if (bod) bod.visible = EK.bo.value > .01; hat.visible = EK.st.value > .01; km.visible = EK.kp.value > .004; } };
}
