import { baslat, M_ } from './motor.js?s=20261229v18';
import { $, lim, az, WA, fotografla, swKayit, urlParam } from './ortak.js?s=20261229v18';

swKayit();
const kok = document.documentElement;

// ---------- açılış: logonun yarığından içeri (kaydırmayı kilitlemez) ----------
const kapi = $('kapi'), ad = $('ad'), zem = $('zem'), blk = $('blk'), dol = $('dol');
let yuk = 0, hazir = false, dolA = 1;
const yum = t => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

function kapiCiz(t) {
  const W = innerWidth, H = innerHeight, l = Math.min(H * 0.34, W * 0.56);
  kok.style.setProperty('--l', l + 'px');
  const kx = W / 2, ky = H * 0.40;
  const b = Math.max(W / (l * 0.12), H / (l * 0.64)) * 1.08;
  const s = Math.exp(Math.log(b) * yum(t));
  const q = l / 100 * s;
  const X = x => (kx + (x - 50) * q).toFixed(1);
  const Y = y => (ky + (y - 50) * q).toFixed(1);
  zem.setAttribute('d', `M-9 -9H${W + 9}V${H + 9}H-9ZM${X(44)} ${Y(18)}V${Y(82)}H${X(56)}V${Y(18)}Z`);
  blk.setAttribute('d', `M${X(0)} ${Y(18)}H${X(44)}V${Y(100)}H${X(0)}ZM${X(56)} ${Y(0)}H${X(100)}V${Y(82)}H${X(56)}Z`);
  const p = hazir ? 1 : yuk;
  dol.setAttribute('x', X(44));
  dol.setAttribute('width', Math.max(0, X(56) - X(44)));
  dol.setAttribute('y', Y(82 - 64 * p));
  dol.setAttribute('height', Math.max(0, Y(82) - Y(82 - 64 * p)));
  dol.setAttribute('opacity', dolA);
  kapi.classList.toggle('gitti', t >= 1);
  const op = lim(1 - t * 4, 0, 1);
  ad.style.opacity = op;
  ad.style.visibility = t > 0.3 ? 'hidden' : 'visible';
}

// Keşfet düğmesi doğrudan 1. durağa kaydırır
$('kesfet')?.addEventListener('click', () => {
  const ilk = document.querySelector('[data-n="1"]');
  if (ilk) ilk.scrollIntoView({ behavior: az ? 'auto' : 'smooth', block: 'center' });
});

// ---------- bölümler & ilerleme çubuğu ----------
const bol = [...document.querySelectorAll('[data-n]')];
const det = $('det'), bas = document.querySelector('header'), per = $('per');
const kartlar = [...document.querySelectorAll('.bol>div')];
const izNoktalar = [...document.querySelectorAll('#izle button')];
const dar = matchMedia('(max-width:800px),(max-aspect-ratio:4/5)');
let orta = [], Hs = 0;

function olc() {
  const y = scrollY;
  orta = bol.map(b => { const r = b.getBoundingClientRect(); return [+b.dataset.n, r.top + y, r.height]; });
  Hs = innerHeight;
}

function duraklar() {
  const e = M_.villalar.find(v => v.id === 4), z = e.z0, ex = 29.068, ey = 34.291;
  M_.duraklar([
    { s: 0, hx: ex + 7.2, hy: z + 3.6, hz: ey + 8.7, a: 0, e: 0.10, u: 44, f: 36, g: 1, d: { u: 46, f: 38 } },
    { s: 0.55, hx: ex + 6.6, hy: z + 3.5, hz: ey + 8.7, a: 0, e: 0.10, u: 40, f: 36, g: 1, d: { u: 46, f: 44 } },
    { s: 1, hx: ex + 6.6, hy: z + 3.5, hz: ey + 8.7, a: -0.16, e: 0.13, u: 29, f: 36, g: 1, kx: 0.13, d: { u: 35, f: 46, ky: 0.13 } },
    { s: 1.35, hx: ex + 6.6, hy: z + 3.5, hz: ey + 8.7, a: -0.24, e: 0.15, u: 28, f: 36, g: 1, kx: 0.13, d: { u: 34, f: 46, ky: 0.13 } },
    { s: 2, hx: 51, hy: 0, hz: 31, a: -0.04, e: 0.66, u: 122, f: 36, g: 1, kx: -0.03, ky: 0.17, d: { hx: 42.6, hz: 20.6, a: -0.9, e: 0.9, u: 188, f: 46, ky: 0.135 } },
    { s: 2.6, hx: ex + 6.8, hy: z + 3.6, hz: ey + 9, a: 0.34, e: 0.2, u: 27, f: 38, g: 1, kx: 0.15, d: { hx: ex + 7, u: 33, f: 48, ky: 0.15 } },
    { s: 3, hx: ex + 7.0, hy: z + 3.9, hz: ey + 8.7, a: 0.12, e: 0.035, u: 15.5, f: 40, g: 1, kx: -0.15, d: { hx: ex + 7.2, u: 17, f: 50, ky: 0.12 } },
    { s: 3.3, hx: ex + 7.0, hy: z + 4.1, hz: ey + 8.7, a: 0.02, e: 0.05, u: 15, f: 40, g: 1, kx: -0.15, d: { hx: ex + 7.2, u: 17, f: 50, ky: 0.12 } },
    { s: 4, hx: ex + 4.6, hy: z + 1.5, hz: ey + 12.0, a: -0.80, e: 0.17, u: 15, f: 44, g: 1, kx: -0.15, d: { hx: ex + 5.2, hy: z + 1.2, a: -0.92, e: 0.26, u: 20, f: 54, ky: 0.13 } },
    // havuz kapağı: kaydırdıkça kapanır, ardından hemen yanındaki dış duş
    { s: 4.15, hx: ex + 4.4, hy: z + 0.7, hz: ey + 13.4, a: -0.86, e: 0.30, u: 12, f: 44, g: 1, kx: 0.15, kp: 0.3, d: { hx: ex + 4.6, a: -0.95, e: 0.42, u: 16, f: 54, kx: 0, ky: 0.13 } },
    { s: 4.32, hx: ex + 4.2, hy: z + 0.6, hz: ey + 13.6, a: -0.72, e: 0.36, u: 11.5, f: 44, g: 1, kx: 0.15, kp: 1, d: { hx: ex + 4.6, a: -0.86, e: 0.46, u: 16, f: 54, kx: 0, ky: 0.13 } },
    { s: 4.47, kp: 1, hx: ex + 8.9, hy: z + 1.15, hz: ey + 13.5, a: -1.02, e: 0.13, u: 7.0, f: 42, g: 1, kx: -0.15, d: { hx: ex + 8.9, hy: z + 1.0, a: -1.05, e: 0.2, u: 8.8, f: 52, ky: 0.13 } },
    { s: 4.57, kp: 1, hx: ex + 8.9, hy: z + 1.2, hz: ey + 13.5, a: -1.18, e: 0.12, u: 6.7, f: 42, g: 1, kx: -0.15, d: { hx: ex + 8.9, hy: z + 1.0, a: -1.2, e: 0.18, u: 8.6, f: 52, ky: 0.13 } },
    // akıllı ev: ışıkları yanan cephe
    { s: 4.71, kp: 1, hx: ex + 6.8, hy: z + 3.1, hz: ey + 9.5, a: 0.05, e: 0.17, u: 18, f: 42, g: 1, kx: 0.14, d: { hx: ex + 6.8, hy: z + 3.0, u: 25, f: 50, kx: 0, ky: 0.13 } },
    { s: 4.82, kp: 1, hx: ex + 6.8, hy: z + 3.2, hz: ey + 9.5, a: -0.08, e: 0.19, u: 17.5, f: 42, g: 1, kx: 0.14, d: { hx: ex + 6.8, hy: z + 3.0, u: 24.5, f: 50, kx: 0, ky: 0.13 } },
    { s: 5, kp: 1, hx: ex + 5.0, hy: z + 6.6, hz: ey + 6.0, a: -0.72, e: 0.70, u: 23, f: 36, g: 0, kx: 0.13, d: { hx: ex + 5.6, u: 31, f: 46, ky: 0.13 } },
    { s: 5.2, hx: ex + 5.0, hy: z + 6.6, hz: ey + 6.0, a: -0.95, e: 0.78, u: 22, f: 36, g: 0, kx: 0.13, d: { hx: ex + 5.6, u: 30, f: 46, ky: 0.13 } },
    // hava ve su: ev kararır, içinden geçen hatlar dışarıdan görünür
    { s: 5.42, kp: 1, st: 1, hx: ex + 8.2, hy: z + 0.4, hz: ey + 4.9, a: 0.62, e: 0.82, u: 25, f: 36, g: 0, kx: 0.13, d: { hx: ex + 9.0, u: 37, f: 46, kx: 0, ky: 0.13 } },
    { s: 5.62, kp: 1, st: 1, hx: ex + 8.2, hy: z + 0.4, hz: ey + 4.9, a: 0.74, e: 0.88, u: 24.5, f: 36, g: 0, kx: 0.13, d: { hx: ex + 9.0, u: 36.5, f: 46, kx: 0, ky: 0.13 } },
    { s: 6, hx: ex + 4.0, hy: z + 1.5, hz: ey + 12.6, a: -0.76, e: 0.31, u: 18, f: 44, g: 0, kx: -0.15, d: { hx: ex + 5.2, hy: z + 1.2, a: -0.92, e: 0.22, u: 22, f: 54, ky: 0.13 } },
    { s: 6.33, hx: ex + 11.1, hy: z + 0.95, hz: ey + 10.5, a: -1.30, e: 0.24, u: 5.6, f: 44, g: 0, kx: 0.13, d: { hx: ex + 11.3, hy: z + 0.7, a: -1.22, e: 0.30, u: 7.2, f: 54, kx: 0, ky: 0.13 } },
    { s: 6.48, hx: ex + 11.3, hy: z + 0.95, hz: ey + 10.6, a: -1.18, e: 0.21, u: 5.2, f: 44, g: 0, kx: 0.13, d: { hx: ex + 11.4, hy: z + 0.7, a: -1.12, e: 0.28, u: 6.8, f: 54, kx: 0, ky: 0.13 } },
    // bahçe: duvar, çit, ağaç, çim
    { s: 6.64, hx: ex + 9.2, hy: z + 0.6, hz: ey + 12.6, a: 0.42, e: 0.60, u: 16.5, f: 42, g: 0, kx: -0.2, d: { hx: ex + 9.4, hy: z + 0.4, hz: ey + 11.6, e: 0.78, u: 21, f: 52, kx: 0, ky: 0.13 } },
    { s: 6.8, hx: ex + 9.2, hy: z + 0.6, hz: ey + 12.6, a: 0.58, e: 0.64, u: 16, f: 42, g: 0, kx: -0.2, d: { hx: ex + 9.4, hy: z + 0.4, hz: ey + 11.6, e: 0.82, u: 20.5, f: 52, kx: 0, ky: 0.13 } },
    { s: 7, hx: ex + 6.2, hy: z + 3.4, hz: ey + 7.0, a: -0.36, e: 0.42, u: 28, f: 36, g: 0, kx: 0.12, d: { u: 37, f: 46, ky: 0.13 } },
    { s: 7.35, hx: ex + 6.2, hy: z + 3.2, hz: ey + 6.6, a: -0.30, e: 0.62, u: 26, f: 36, g: 0, k: 8.9, ac: 0, kx: 0.10, d: { u: 36, f: 46, ky: 0.13 } },
    { s: 7.85, hx: ex + 6.2, hy: z + 3.6, hz: ey + 5.9, a: 0, e: 1.30, u: 26, f: 36, g: 0, k: 5.05, ac: 1, kx: -0.13, d: { u: 40, f: 46, ky: 0.13 } },
    { s: 8.25, hx: ex + 6.2, hy: z + 3.6, hz: ey + 5.9, a: 0, e: 1.30, u: 26, f: 36, g: 0, k: 5.05, ac: 1, kx: -0.13, d: { u: 40, f: 46, ky: 0.13 } },
    { s: 8.8, hx: ex + 6.2, hy: z, hz: ey + 5.9, a: 0, e: 1.30, u: 26, f: 36, g: 0, k: 1.55, ac: 1, kx: -0.13, d: { u: 40, f: 46, ky: 0.13 } },
    { s: 9.1, hx: ex + 6.2, hy: z, hz: ey + 5.9, a: 0, e: 1.28, u: 25.5, f: 36, g: 0, k: 1.55, ac: 1, kx: -0.12, d: { u: 40, f: 46, ky: 0.12 } },
    // bodrum: ev zemine kadar iner, altındaki kat açılır
    { s: 9.22, hx: ex + 6.2, hy: z - 0.8, hz: ey + 5.9, a: 0, e: 1.24, u: 25.5, f: 36, g: 0, k: 0.02, ac: 1, kx: -0.12, d: { u: 40, f: 46, ky: 0.12 } },
    { s: 9.32, bo: 1, hx: ex + 6.2, hy: z - 1.6, hz: ey + 5.9, a: 0.03, e: 1.2, u: 24.5, f: 36, g: 0, k: 0.02, ac: 1, kx: -0.12, d: { u: 39, f: 46, ky: 0.12 } },
    { s: 9.52, bo: 1, hx: ex + 6.2, hy: z - 1.6, hz: ey + 5.9, a: 0.06, e: 1.16, u: 24, f: 36, g: 0, k: 0.02, ac: 1, kx: -0.12, d: { u: 38.5, f: 46, ky: 0.12 } },
    { s: 9.62, hx: ex + 6.2, hy: z, hz: ey + 5.9, a: 0, e: 1.1, u: 22, f: 38, g: 0, k: 0.3, ac: 1, d: { f: 50 } },
    { s: 9.76, hx: ex + 7.2, hy: z + 1.6, hz: ey + 7, a: 0, e: 0.25, u: 2.2, f: 62, g: 0, k: 4.5, ac: 0.6, d: { f: 78 } },
    { s: 10, hx: ex + 7.2, hy: z + 1.6, hz: ey + 7, a: 0, e: 0.02, u: 1.6, f: 62, g: 0, k: 99, d: { f: 78 } },
    { s: 10.9, hx: 46, hy: 0, hz: 31, a: -0.05, e: 0.5, u: 92, f: 36, g: 1, d: { hx: 44, hz: 20, a: -0.9, e: 0.86, u: 180, f: 46, ky: 0.05 } },
    { s: 11.4, hx: 46, hy: 0, hz: 31, a: 0.24, e: 0.42, u: 84, f: 36, g: 1, ky: 0.05, d: { hx: 44, hz: 20, a: -0.72, e: 0.80, u: 172, f: 46, ky: 0.12 } }
  ]);
}

function nerede() {
  const m = scrollY + Hs / 2;
  let i = 0;
  while (i < orta.length - 1 && m > orta[i + 1][1] + orta[i + 1][2] / 2) i++;
  const c = q => q[0] === 0 ? Hs / 2 : q[1] + q[2] / 2;
  const a = orta[i], b = orta[i + 1];
  if (m <= c(a)) return a[0];
  if (!b) return a[0] + lim((m - c(a)) / a[2], 0, 0.49);
  return a[0] + (b[0] - a[0]) * lim((m - c(a)) / (c(b) - c(a)), 0, 1);
}

// ---------- 3B etiketler ----------
const G = { ust: { acik: 0 }, zemin: { acik: 0 }, kapi: { acik: 0 }, hat: { acik: 0 }, ev: { acik: 0 }, bahce: { acik: 0 }, bodrum: { acik: 0 } };
function etiketler() {
  const e = M_.villalar.find(v => v.id === 4);
  const k = (g, t, x, y, h, kc, s = 'm2') => {
    const el = document.createElement('span');
    el.className = s + (kc ? ' kc' : '');
    el.innerHTML = t;
    $('et').append(el);
    M_.ISARET.push({ el, p: [x, h, y], grup: G[g] });
    (G[g].els ??= []).push(el);
  };
  for (const [t, x, y, c] of [['14,4 m²', 395, 170], ['6,2 m²', 720, 110, 1], ['13,5 m²', 700, 372], ['13,5 m²', 250, 585], ['3,4 m²', 100, 745, 1], ['5 m²', 140, 985, 1], ['16,6 m²', 330, 740], ['12 m²', 715, 650], ['15,4 m²', 1030, 1005], ['3,4 m²', 1115, 545, 1], ['6,4 m²', 290, 1205]]) {
    k('ust', t, 29.068 + x / 100, 34.291 + y / 100, e.z0 + 4.6, c);
  }
  for (const [t, x, y, c] of [['13,8 m²', 300, 250], ['4,3 m²', 470, 190, 1], ['2,5 m²', 690, 235, 1], ['9,6 m²', 620, 365], ['36,2 m²', 300, 925], ['10 m²', 722, 710], ['16,3 m²', 1050, 560], ['Bodruma iniş', 1130, 210, 1]]) {
    k('zemin', t, 29.068 + x / 100, 34.291 + y / 100, e.z0 + 1.1, c);
  }
  for (const [t, x, y, c] of [['Aile odası', 300, 760], ['Kuranglez', -50, 990, 1], ['Seçenek odası', 200, 200], ['Banyo', 475, 210, 1], ['Kiler', 640, 225, 1], ['Asansör', 868, 235, 1], ['Hol', 700, 365, 1], ['Çamaşır', 1118, 372, 1], ['Teknik oda', 712, 725, 1], ['Çok amaçlı oda', 1035, 690]]) {
    k('bodrum', t, 29.068 + x / 100, 34.291 + y / 100, e.z0 - 1.7, c, 'm2 bd');
  }
  // hava ve su hatlarının adları
  for (const [t, x, y, r] of [['Temiz hava', 6.4, 7.1, 'hv'], ['Kullanılmış hava', 7.4, 2.75, 'ck'], ['Arıtılmış su', 8.6, 4.95, 'su'], ['Yedek su deposu', 13.6, 4.3, 'su'], ['Hava cihazı', 11.2, 0.95, 'hv']]) {
    k('hat', t, 29.068 + x, 34.291 + y, e.z0 + 1.35, t === 'Hava cihazı', 'sis ' + r);
  }
  // akıllı ev ve bahçe etiketleri [ad, x, y, yükseklik, sınıf]
  for (const [t, x, y, hh, r, c] of [['Perde', 3.3, 11.6, 5.1, 'hv'], ['Isı', 10.6, 11.2, 5.1, 'ck'], ['Işık', 3.3, 11.6, 1.9, 'ck yt'], ['Müzik', 7.2, 9.4, 3.1, 'hv', 1], ['Havuz', 6.4, 15.6, 0.2, 'su'], ['Kamera', 13.0, 11.0, 2.9, 'hv', 1]]) {
    k('ev', t, 29.068 + x, 34.291 + y, e.z0 + hh, !!c, 'sis ' + r);
  }
  for (const [t, x, y, hh, r] of [['Boylu ağaç', 11.6, 13.0, 4.3, 'hv'], ['Sık çit', 9.6, 17.2, 2.1, 'hv'], ['Bahçe duvarı', 13.2, 14.9, 1.3, 'ck yt'], ['Otomatik sulama', 10.9, 14.2, 0.1, 'su']]) {
    k('bahce', t, 29.068 + x, 34.291 + y, e.z0 + hh, 0, 'sis ' + r);
  }
  for (const [i, x, y] of [[1, 3.4, 46.9], [2, 5.0, 29.4], [3, 7.1, 11.8], [4, 44.5, 47.5], [5, 45.1, 14.5], [6, 69.8, 35.3], [7, 51.5, 5.6], [8, 78.1, 31.3], [9, 104.8, 10.1]]) {
    const v = M_.villalar.find(v => v.id === i);
    k('kapi', `<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M2 23V2H15V23M15 23H18M2 23H0M11.4 12.5V13.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>${i}`, x, y, v.z0 + 2.2, 0, 'kp');
  }
}
const ac = (g, a) => {
  if (G[g].acik === a) return;
  G[g].acik = a;
  for (const e of G[g].els ?? []) e.classList.toggle('acik', !!a);
};

// ---------- iç mekân 360 ----------
let icte = false, panoHazir = false;
const eski = $('eski'), cv = $('c');
function gir(a) {
  if (a === icte || (a && !panoHazir)) return;
  icte = a;
  fotografla(cv, eski, () => M_.adim(0), 0.7);
  M_.icerde = a ? 1 : 0;
}
const cip = [...document.querySelectorAll('.cip button')];
for (const b of cip) {
  b.addEventListener('click', async () => {
    for (const c of cip) c.ariaPressed = c === b ? 'true' : 'false';
    $('ice').querySelector('h2').textContent = b.dataset.p === 'havuz' ? 'Şimdi bahçedeyiz' : 'Şimdi içerideyiz';
    try { await M_.panoSec(b.dataset.p, true); } catch {}
  });
}

// sürükle: yatay bak, dikey sayfa kayar
let px = null, py = 0;
cv.addEventListener('pointerdown', e => {
  px = e.clientX; py = e.clientY;
  if (e.pointerType === 'mouse') cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove', e => {
  if (px === null) return;
  M_.cek(e.clientX - px, e.pointerType === 'mouse' ? e.clientY - py : 0);
  px = e.clientX; py = e.clientY;
});
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { px = null; });

// ---------- kaydırma ----------
for (const b of izNoktalar) {
  b.addEventListener('click', () => {
    const hedef = document.querySelector(b.dataset.hedef);
    if (hedef) hedef.scrollIntoView({ behavior: az ? 'auto' : 'smooth', block: b.dataset.hedef.startsWith('#') ? 'start' : 'center' });
  });
}

function guncelle() {
  const t = lim(scrollY / (Hs * 1.05), 0, 1);
  // Kapı her zaman kaydırmaya anında yanıt verir (yükleme sırasında donmaz)
  kapiCiz(t);

  // Bir sahnenin yazısı tamamen sönmeden sonrakininki başlamaz; arada yalnızca görüntü kalır
  let enCok = 0, enKart = null;
  for (const k of kartlar) {
    const b = k.parentElement.getBoundingClientRect();
    let g, c;
    if (dar.matches) { // yazı altta sabit
      g = (0.62 - b.top / Hs) / 0.16;
      c = (b.bottom / Hs - 0.92) / 0.16;
    } else { // yazı ortada: alttan girer, sahne biterken söner
      const r = k.getBoundingClientRect();
      g = (0.94 - (r.top + r.height / 2) / Hs) / 0.18;
      c = (b.bottom / Hs - 1.06) / 0.18;
    }
    const o = lim(Math.min(g, c), 0, 1).toFixed(2);
    if (+o > enCok) { enCok = +o; enKart = k; }
    if (k.__o !== o) {
      k.__o = o;
      k.style.opacity = o;
      k.style.visibility = o === '0.00' ? 'hidden' : 'visible';
    }
  }
  const n = nerede();
  M_.s = n;
  const d = det.getBoundingClientRect();
  const kapali = d.top <= 0 && d.bottom >= Hs;
  M_.gorunur = !kapali;
  const usta = d.top < 54 && d.bottom > 54;
  bas.classList.toggle('koyu', t < 0.55 || usta);
  bas.classList.toggle('gor', t > 0.6);
  bas.classList.toggle('kagit', usta);

  ac('kapi', n > 1.62 && n < 2.32);
  ac('ust', n > 7.86 && n < 8.42);
  ac('zemin', n > 8.82 && n < 9.13);
  ac('bodrum', n > 9.31 && n < 9.55);
  ac('hat', n > 5.38 && n < 5.7);
  ac('ev', n > 4.67 && n < 4.87);
  ac('bahce', n > 6.6 && n < 6.85);
  if (n > 2.2) M_.gunHazirla();
  gir(n > 9.65 && n < 10.62);
  if (n > 8 && !panoHazir) onYukle();

  // Karartma yazıyla birlikte gelir ve gider, yazının boyu kadar yer kaplar
  per.style.opacity = t < 1 ? 0 : n > 10.85 ? 1 : enCok;
  if (dar.matches) per.style.setProperty('--kb', (n > 10.85 ? Hs * 0.6 : (enKart?.offsetHeight ?? 0) + 34) + 'px');
  const b = bol.reduce((a, q) => Math.abs(q.dataset.n - n) < Math.abs(a.dataset.n - n) ? q : a);
  per.classList.toggle('sg', !!b?.classList.contains('sag'));
  per.classList.toggle('alt', n > 10.8 || !!b?.classList.contains('alcak'));

  // Sağ ilerleme çubuğu güncelle
  const izle = $('izle');
  if (izle) {
    izle.classList.toggle('acik', t > 0.75);
    izle.classList.toggle('koyu', usta);
    let aktif = 0;
    if (d.top < Hs * 0.45 && d.bottom > Hs * 0.35) {
      const donR = $('donanim')?.getBoundingClientRect();
      const planR = $('planlar')?.getBoundingClientRect();
      const iletR = $('iletisim')?.getBoundingClientRect();
      if (iletR && iletR.top < Hs * 0.55) aktif = 9;
      else if (planR && planR.top < Hs * 0.55) aktif = 8;
      else if (donR && donR.top < Hs * 0.55 && donR.bottom > Hs * 0.45) aktif = 7;
      else aktif = 6;
    } else if (n >= 10.6) aktif = 9;
    else if (n >= 9.6) aktif = 5;
    else if (n >= 7.2) aktif = 4;
    else if (n >= 4.9) aktif = 3;
    else if (n >= 2.6) aktif = 2;
    else if (n >= 1.5) aktif = 1;
    else aktif = 0;
    izNoktalar.forEach((el, idx) => {
      el.setAttribute('aria-current', idx === aktif ? 'step' : 'false');
    });
  }
}

let istek = 0;
const kay = () => { if (!istek) istek = requestAnimationFrame(() => { istek = 0; guncelle(); }); };
addEventListener('scroll', kay, { passive: true });
let gW = innerWidth, gH = innerHeight;
addEventListener('resize', () => {
  if (innerWidth === gW && Math.abs(innerHeight - gH) < 140) { kay(); return; }
  gW = innerWidth; gH = innerHeight; olc();
  if (M_.villalar.length) duraklar();
  M_.boyut(); kay();
});

let oyuk = null;
async function onYukle() {
  oyuk ??= (async () => {
    await M_.panoSec('galeri');
    panoHazir = true;
    kay();
    for (const k of ['salon', 'ust', 'yatak', 'havuz']) M_.panoYukle(k).catch(() => {});
  })().catch(() => { oyuk = null; });
}

// ---------- güneş kesiti ----------
const YZ = {
  kis: ['21 Aralık öğlesinde güneş 26,9° yükseklikte. Işık evin içine 13,2 metre giriyor.', 26.9],
  yaz: ['21 Haziran öğlesinde güneş 73,8° yükseklikte. Işık camın dibinde, 1,9 metrede kalıyor.', 73.8]
};
function gunes(k) {
  const [m, a] = YZ[k];
  $('gy').textContent = m;
  $('kis').ariaPressed = String(k === 'kis');
  $('yaz').ariaPressed = String(k === 'yaz');
  const t = Math.tan(a * Math.PI / 180), I = $('isik'), J = $('isin');
  if (!I) return;
  const bant = (yu, ya, sol) => {
    const x1 = 850 - (ya - yu) / t;
    return x1 > sol ? `M850 ${yu}V${ya}H${x1.toFixed(1)}Z` : `M850 ${yu}V${ya}H${sol}V${(yu + (850 - sol) * t).toFixed(1)}Z`;
  };
  if (k === 'kis') I.innerHTML = '<path d="M850 700V30L450 232.9V700Z"/><path d="M450 232.9V320H300V309Z"/><path d="M450 380V700H170V522Z"/>';
  else I.innerHTML = `<path d="${bant(30, 700, 450)}"/>`;
  const L = 330 / Math.hypot(1, t);
  J.innerHTML = `<path d="${[20, 350].map(y => `M870 ${(y - 20 * t).toFixed(1)}L${(870 + L).toFixed(1)} ${(y - 20 * t - L * t).toFixed(1)}`).join('')}" fill="none"/>`;
}
for (const k of ['kis', 'yaz']) $(k)?.addEventListener('click', () => gunes(k));

// ---------- interaktif kat planı odaları -> mahal satırı ve 3B bağlantı ----------
for (const hit of document.querySelectorAll('.oda-sec')) {
  const sec = () => {
    const kat = hit.dataset.kat, oda = hit.dataset.oda, ad_ = hit.dataset.ad, m2 = hit.dataset.m2, gez = hit.dataset.gez;
    const kutu = $(`sec-${kat}`);
    if (kutu) {
      kutu.hidden = false;
      kutu.querySelector('strong').textContent = `${ad_} · ${m2}`;
      const a = kutu.querySelector('a');
      if (a) { a.hidden = !gez; if (gez) a.href = `gez.html?oda=${gez}`; }
    }
    const detBox = $(`tab-${kat}`);
    if (detBox) {
      detBox.open = true;
      for (const tr of detBox.querySelectorAll('tbody tr')) {
        tr.classList.toggle('secili', tr.dataset.oda === oda);
      }
    }
  };
  hit.addEventListener('click', sec);
  hit.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sec(); } });
}

// ---------- 9 villa tablosundan ön talep formuna ön-seçim ----------
const villaSel = $('f-villa');
for (const b of document.querySelectorAll('[data-sec-villa]')) {
  b.addEventListener('click', () => {
    if (villaSel) villaSel.value = b.dataset.secVilla;
    $('iletisim')?.scrollIntoView({ behavior: az ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => $('f-ad')?.focus(), 450);
  });
}
const uv = urlParam('villa');
if (uv && villaSel && [...villaSel.options].some(o => o.value === uv)) {
  villaSel.value = uv;
}

// ---------- isteğe bağlı ekler: seçilenler ön talep formuna eklenir ----------
const ekDugme = [...document.querySelectorAll('[data-ek]')];
const secilenEk = () => ekDugme.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.ek);
function ekGuncelle() {
  const s = secilenEk(), yazi = s.length ? `Seçtikleriniz: ${s.join(', ')}` : 'Henüz bir ek seçmediniz.';
  $('ek-durum').textContent = yazi;
  $('ek-git').textContent = s.length ? 'Seçtiklerim için bilgi al' : 'Bilgi al';
  $('f-ekler').hidden = !s.length;
  $('f-ekler').textContent = yazi;
}
for (const b of ekDugme) {
  b.addEventListener('click', () => {
    const ac = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', ac);
    // Bodrumda tek seçenek odası var: biri seçilince öteki kalkar
    if (b.dataset.bodrum && ac) document.querySelectorAll('[data-bodrum]').forEach(x => x !== b && x.setAttribute('aria-pressed', false));
    ekGuncelle();
  });
}

// ---------- erişilebilir ön talep / randevu formu (Google tablosuna kayıt + WhatsApp yedeği) ----------
const TALEP_URL = 'https://script.google.com/macros/s/AKfycbwVLYdHQgM6g6IEsl5L6y1BchhxrDyL52GKmTkksv6Yk5UjtkMoYi9USbYZnQM4WY9enA/exec'; // kayıt adresi (build.py > SITE['talep'])
const kacis = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let talepNo = '';
const form = $('talep-form'), durum = $('f-durum'), gonderBtn = $('f-gonder');
if (form) {
  const alanlar = [...form.querySelectorAll('input[required], select[required]')];
  const hataTemizle = el => {
    el.setCustomValidity('');
    el.removeAttribute('aria-invalid');
    const h = $(el.id + '-hata');
    if (h) h.textContent = '';
  };
  const alanKontrol = el => {
    hataTemizle(el);
    if (el.type === 'checkbox') {
      if (!el.checked) {
        const msg = 'Devam etmek için aydınlatma metnini onaylayın.';
        el.setCustomValidity(msg); el.setAttribute('aria-invalid', 'true');
        const h = $(el.id + '-hata'); if (h) h.textContent = msg;
        return false;
      }
      return true;
    }
    const v = el.value.trim();
    if (!v) {
      const msg = el.id === 'f-ad' ? 'Lütfen adınızı ve soyadınızı yazın.' : 'Lütfen telefon numaranızı yazın.';
      el.setCustomValidity(msg); el.setAttribute('aria-invalid', 'true');
      const h = $(el.id + '-hata'); if (h) h.textContent = msg;
      return false;
    }
    if (el.id === 'f-tel' && v.replace(/\D/g, '').length < 10) {
      const msg = 'En az 10 haneli geçerli bir telefon numarası yazın.';
      el.setCustomValidity(msg); el.setAttribute('aria-invalid', 'true');
      const h = $(el.id + '-hata'); if (h) h.textContent = msg;
      return false;
    }
    return true;
  };
  for (const el of alanlar) {
    el.addEventListener('input', () => hataTemizle(el));
    el.addEventListener('change', () => hataTemizle(el));
    el.addEventListener('blur', () => { if (el.value || el.type === 'checkbox') alanKontrol(el); });
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    let ilkHata = null;
    for (const el of alanlar) {
      if (!alanKontrol(el) && !ilkHata) ilkHata = el;
    }
    if (ilkHata) {
      durum.className = 'f-durum hata';
      durum.textContent = 'Lütfen işaretli alanları kontrol edin.';
      ilkHata.focus();
      return;
    }

    const ep = $('f-eposta');
    if (ep.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(ep.value.trim())) {
      durum.className = 'f-durum hata';
      durum.textContent = 'E-posta adresini kontrol edin ya da boş bırakın.';
      ep.focus();
      return;
    }

    const veri = {
      ad: $('f-ad').value.trim(),
      tel: $('f-tel').value.trim(),
      eposta: $('f-eposta').value.trim(),
      villa: $('f-villa').value,
      konu: $('f-konu').value,
      not: [secilenEk().length ? `İstediği ekler: ${secilenEk().join(', ')}` : '', $('f-not').value.trim()].filter(Boolean).join('\n'),
      kvkk: $('f-kvkk').checked,
      website: $('f-hp')?.value || '',
      no: talepNo ||= Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
    };

    const waSatir = [
      'Merhaba, seki.live üzerinden ön talep iletiyorum.',
      `Ad soyad: ${veri.ad}`,
      `Telefon: ${veri.tel}`,
      veri.eposta ? `E-posta: ${veri.eposta}` : '',
      veri.villa ? `İlgilenilen villa: ${veri.villa === 'Fark etmez' ? 'Henüz karar vermedim' : veri.villa + ' numaralı villa'}` : '',
      veri.konu ? `Talep: ${veri.konu}` : '',
      veri.not ? `Not: ${veri.not}` : ''
    ].filter(Boolean).join('\n');
    const waUrl = `https://wa.me/${WA}?text=${encodeURIComponent(waSatir)}`;

    gonderBtn.disabled = true;
    const eskiYazi = gonderBtn.textContent;
    gonderBtn.textContent = 'Gönderiliyor…';
    durum.className = 'f-durum';
    durum.textContent = '';

    try {
      // text/plain: tarayıcı ön sorgu (preflight) atmadan gönderir; Google bunu şart koşuyor
      const res = await fetch(TALEP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(veri),
        signal: AbortSignal.timeout(20000)
      });
      const sonuc = await res.json();
      if (sonuc.ok) {
        durum.className = 'f-durum tamam';
        durum.innerHTML = `<strong>Talebiniz alındı.</strong> En kısa sürede sizi ${kacis(veri.tel)} numaralı telefonunuzdan arayacağız. Dilerseniz <a href="${waUrl}" target="_blank" rel="noopener">WhatsApp’tan doğrudan yazabilirsiniz</a>.`;
        form.reset();
        ekDugme.forEach(b => b.setAttribute('aria-pressed', false));
        ekGuncelle();
        talepNo = '';
        gonderBtn.textContent = eskiYazi;
        gonderBtn.disabled = false;
        return;
      }
      throw new Error(sonuc.hata || 'kayıt');
    } catch {
      // Kayıt yapılamadıysa talep kaybolmasın: 1 dokunuşla WhatsApp'a hazır özet
      durum.className = 'f-durum hata';
      durum.innerHTML = `<strong>Talebiniz kaydedilemedi.</strong> Yazdıklarınız duruyor. Tekrar deneyebilir ya da tek dokunuşla WhatsApp’tan iletebilirsiniz:<br><a class="wa-btn" href="${waUrl}" target="_blank" rel="noopener">WhatsApp ile gönder</a>`;
      gonderBtn.textContent = eskiYazi;
      gonderBtn.disabled = false;
    }
  });
}

// ---------- başlat ----------
olc();
kapiCiz(lim(scrollY / (Hs * 1.05), 0, 1));
if (document.fonts) document.fonts.ready.then(() => { olc(); kay(); });
addEventListener('load', () => { olc(); kay(); });

const iz = setInterval(() => {
  yuk = Math.max(yuk, lim(M_.ilerleme(), 0, 0.97));
  kapiCiz(lim(scrollY / (Hs * 1.05), 0, 1));
}, 60);

baslat().then(() => {
  clearInterval(iz);
  hazir = true;
  $('sahne').style.background = '#2a2f45';
  const d = $('dur');
  if (d) d.textContent = 'Aşağı kaydırın veya keşfedin';
  duraklar();
  etiketler();
  olc();
  guncelle();
  M_.K = null;
  const t0 = performance.now();
  const f = t => {
    dolA = az ? 0 : lim(1 - (t - t0 - 250) / 1100, 0, 1);
    kapiCiz(lim(scrollY / (Hs * 1.05), 0, 1));
    if (dolA > 0) requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}).catch(e => {
  clearInterval(iz);
  console.error(e);
  kok.classList.add('uc-yok');
});

new ResizeObserver(() => { olc(); kay(); }).observe(document.body);
