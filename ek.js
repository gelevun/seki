// Seki ek donanım katmanı: dış mutfak, dış duş, havuz kapağı, bahçe ağaçları, hava ve su hatları
// Işıklar Cycles ile önceden hesaplandı (v/ek_*). Koordinatlar villa içi: x doğu, y yukarı, z güney.
import * as T from './three.module.min.js';
import { al, binAl, dokuYukle, parcaKur, KAR } from './ortak.js?s=20261227v11';

// Yetişmiş ağaçlar: villa no → [tür, x, z, boy]
export const AGAC = { 1: ['disb1', 10.9, 12.0, 4.3], 2: ['disb1', -2.4, 11.6, 4.4], 3: ['mese2', -2.6, 12.4, 4.6], 4: ['disb1', 11.6, 13.0, 4.3], 5: ['mese2', 13.6, 12.6, 4.6], 6: ['disb1', 11.4, 12.4, 4.3], 7: ['mese2', 13.9, 9.4, 4.5], 8: ['disb1', 1.6, 12.6, 4.2], 9: ['mese2', 12.8, 12.6, 4.5] };
// Dış mutfak ve duşun havuzla çakışmadığı villalar (diğerlerinde yeri uygulama projesinde)
const UYGUN = [1, 4, 5, 6, 9];

// Hatlar: temiz hava, kullanılmış hava, su [renk, hız, yarıçap, noktalar...]
const H = {
  hava: ['#9ff0dc', 1, .055, [[11.3, 2.3], [11.3, 3.6], [6.6, 3.6], [6.6, 7.2]], [[6.6, 3.6], [2.4, 3.6], [2.4, 7.6]], [[2.4, 3.6], [2.4, 1.6]], [[6.6, 6.2], [9.4, 6.2]]],
  cikis: ['#ffb066', 1, .045, [[4.7, 1.5], [4.7, 3.25], [10.95, 3.25], [10.95, 2.3]], [[10.95, 7.6], [10.95, 3.25]]],
  su: ['#6cc3ff', 1, .045, [[13.6, -2.6], [13.6, 1.4]], [[13.6, 3.4], [13.6, 4.4], [11.7, 4.4], [11.7, 7.9]], [[11.7, 4.4], [5.1, 4.4], [5.1, 1.7]], [[13.6, 4.4], [13.6, 8.6], [12.4, 8.6], [12.4, 11.2]]]
};

export async function ekKur({ r, U, M, kati, KES, villalar, havuz, secili, kucuk, set = ['X'] }) {
  const EK = { kp: { value: 0 }, st: { value: 0 } };
  const bas = villalar.find(v => v.id === secili);
  const grup = {};
  for (const s of set) {
    const b = await binAl(`v/ek_${s}.bin`), m_ = kucuk ? '_m' : '';
    const [g1, g2, z1, z2] = await Promise.all([`ek_${s}${m_}_gun`, `ek_${s}${m_}_aks`, `ek_${s}_z_gun`, `ek_${s}_z_aks`].map(u => dokuYukle(T, r, u + '.webp')));
    const g = parcaKur(T, b.ar, s);
    const mt = kati(), mk = kati({ kesit: KES });
    for (const q of [mt, mk]) { q.uniforms.h.value = g1; q.uniforms.h2.value = g2; q.side = T.DoubleSide; }
    // yere düşen gölge: var olan zemini çarpar (2 × doku × zemin)
    const zg = new T.PlaneGeometry(7, 7.5).rotateX(-Math.PI / 2).translate(10.5, 0.022, 12.35);
    const zm = M({
      u: { h: { value: z1 }, h2: { value: z2 } },
      v: `varying vec2 u_;void main(){u_=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      f: `uniform sampler2D h,h2;uniform float gece;varying vec2 u_;${KAR}void main(){gl_FragColor=vec4(iki(h,h2,u_,gece),1.);}`,
      o: { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.DstColorFactor, blendDst: T.SrcColorFactor }
    });
    for (const v of villalar) {
      if (!UYGUN.includes(v.id)) continue;
      const o = new T.Group();
      const a = new T.Mesh(g, v.id === secili ? mk : mt), z = new T.Mesh(zg, zm);
      z.renderOrder = 1; o.add(a, z); v.o.add(o);
      if (v.id === secili) grup[s] = o;
    }
  }

  // ---------- havuz kapağı ----------
  const [k1, k2] = await Promise.all(['gun', 'aks'].map(k => dokuYukle(T, r, `ek_H_${k}.webp`, { duz: 1 })));
  const P = [], N = [], I = [];
  havuz.forEach(([a, b, c, d, z], i) => {
    P.push(a, z - .085, b, c, z - .085, b, c, z - .085, d, a, z - .085, d);
    for (const [u, w] of [[0, 0], [1, 0], [1, 1], [0, 1]]) N.push(u, w, c - a, d - b);
    I.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4, i * 4 + 3, i * 4 + 2);
  });
  const kg = new T.BufferGeometry();
  kg.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3));
  kg.setAttribute('q', new T.BufferAttribute(new Float32Array(N), 4));
  kg.setIndex(I);
  const km = new T.Mesh(kg, M({
    u: { h: { value: k1 }, h2: { value: k2 }, kp: EK.kp },
    v: `attribute vec4 q;varying vec4 q_;varying vec3 w_;void main(){q_=q;w_=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    f: `uniform sampler2D h,h2;uniform float gece,kp;varying vec4 q_;varying vec3 w_;${KAR}void main(){float x=q_.x*q_.z,uc=q_.z*kp;if(x>uc||kp<.004)discard;float s=(uc-x)/.075,f=fract(s),w=fwidth(s);float c=smoothstep(0.,.16+w,f)*smoothstep(0.,.16+w,1.-f);c=mix(c,.86,clamp(w*1.6-.25,0.,1.));float kv=mix(1.,.93+.12*f,clamp(1.-w*2.,0.,1.));float u=smoothstep(0.,.05,uc-x);vec3 l=iki(h,h2,q_.xy,gece);gl_FragColor=vec4(l*vec3(.99,1.,.985)*mix(.62,1.,c)*kv*mix(.78,1.06,u),1.);}`,
    o: { side: T.DoubleSide }
  }));
  km.frustumCulled = false;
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
  return { EK, grup, hat, ciz() { hat.visible = EK.st.value > .01; km.visible = EK.kp.value > .004; } };
}
