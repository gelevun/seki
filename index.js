import {baslat,M_} from './motor.js?s=20261224e';
{
const $=i=>document.getElementById(i),kok=document.documentElement,lim=M_.lim,az=M_.az;
// ---------- acilis: logonun yarigindan iceri ----------
const kapi=$('kapi'),ad=$('ad'),zem=$('zem'),blk=$('blk'),dol=$('dol');let yuk=0,hazir=false,dolA=1;
const yum=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
function kapiCiz(t){const W=innerWidth,H=innerHeight,l=Math.min(H*.34,W*.56);kok.style.setProperty('--l',l+'px');
  const kx=W/2,ky=H*.42,b=Math.max(W/(l*.12),H/(l*.64))*1.08,s=Math.exp(Math.log(b)*yum(t)),q=l/100*s,X=x=>(kx+(x-50)*q).toFixed(1),Y=y=>(ky+(y-50)*q).toFixed(1);
  zem.setAttribute('d',`M-9 -9H${W+9}V${H+9}H-9ZM${X(44)} ${Y(18)}V${Y(82)}H${X(56)}V${Y(18)}Z`);blk.setAttribute('d',`M${X(0)} ${Y(18)}H${X(44)}V${Y(100)}H${X(0)}ZM${X(56)} ${Y(0)}H${X(100)}V${Y(82)}H${X(56)}Z`);
  const p=hazir?1:yuk;dol.setAttribute('x',X(44));dol.setAttribute('width',Math.max(0,X(56)-X(44)));dol.setAttribute('y',Y(82-64*p));dol.setAttribute('height',Math.max(0,Y(82)-Y(82-64*p)));dol.setAttribute('opacity',dolA);
  kapi.classList.toggle('gitti',t>=1);ad.style.opacity=lim(1-t*4,0,1);ad.style.visibility=t>.3?'hidden':'visible'}
// ---------- bolumler ----------
const bol=[...document.querySelectorAll('[data-n]')],det=$('det'),bas=document.querySelector('header'),per=$('per');let orta=[],Hs=0;const kartlar=[...document.querySelectorAll('.bol>div')];
function olc(){const y=scrollY;orta=bol.map(b=>{const r=b.getBoundingClientRect();return[+b.dataset.n,r.top+y,r.height]});Hs=innerHeight}
function duraklar(){const e=M_.villalar.find(v=>v.id===4),z=e.z0,ex=29.068,ey=34.291;
  M_.duraklar([
   {s:0,hx:ex+7.2,hy:z+3.6,hz:ey+8.7,a:0,e:.10,u:44,f:36,g:1,d:{u:46,f:38}},
   {s:0.55,hx:ex+6.6,hy:z+3.5,hz:ey+8.7,a:0,e:.10,u:40,f:36,g:1,d:{u:46,f:44}},
   {s:1,hx:ex+6.6,hy:z+3.5,hz:ey+8.7,a:-.16,e:.13,u:29,f:36,g:1,kx:.13,d:{u:35,f:46,ky:.13}},
   {s:1.35,hx:ex+6.6,hy:z+3.5,hz:ey+8.7,a:-.24,e:.15,u:28,f:36,g:1,kx:.13,d:{u:34,f:46,ky:.13}},
   {s:2,hx:51,hy:0,hz:31,a:-.04,e:.66,u:122,f:36,g:1,kx:-.03,ky:.17,d:{hx:42.6,hz:20.6,a:-.9,e:.9,u:188,f:46,ky:.135}},
   {s:3,hx:ex+7.0,hy:z+3.9,hz:ey+8.7,a:.12,e:.035,u:15.5,f:40,g:1,kx:-.15,d:{hx:ex+7.2,u:17,f:50,ky:.12}},
   {s:3.3,hx:ex+7.0,hy:z+4.1,hz:ey+8.7,a:.02,e:.05,u:15,f:40,g:1,kx:-.15,d:{hx:ex+7.2,u:17,f:50,ky:.12}},
   {s:4,hx:ex+4.6,hy:z+1.5,hz:ey+12.0,a:-.80,e:.17,u:15,f:44,g:1,kx:-.15,d:{hx:ex+5.2,hy:z+1.2,a:-.92,e:.26,u:20,f:54,ky:.13}},
   {s:5,hx:ex+5.0,hy:z+6.6,hz:ey+6.0,a:-.72,e:.70,u:23,f:36,g:0,kx:.13,d:{hx:ex+5.6,u:31,f:46,ky:.13}},
   {s:5.3,hx:ex+5.0,hy:z+6.6,hz:ey+6.0,a:-.95,e:.78,u:22,f:36,g:0,kx:.13,d:{hx:ex+5.6,u:30,f:46,ky:.13}},
   {s:6,hx:ex+4.0,hy:z+1.5,hz:ey+12.6,a:-.76,e:.31,u:18,f:44,g:0,kx:-.15,d:{hx:ex+5.2,hy:z+1.2,a:-.92,u:22,f:54,ky:.13}},
   {s:7,hx:ex+6.2,hy:z+3.4,hz:ey+7.0,a:-.36,e:.42,u:28,f:36,g:0,kx:.12,d:{u:37,f:46,ky:.13}},
   {s:7.35,hx:ex+6.2,hy:z+3.2,hz:ey+6.6,a:-.30,e:.62,u:26,f:36,g:0,k:8.9,ac:0,kx:.10,d:{u:36,f:46,ky:.13}},
   {s:7.85,hx:ex+6.2,hy:z+3.6,hz:ey+5.9,a:0,e:1.30,u:26,f:36,g:0,k:5.05,ac:1,kx:-.13,d:{u:40,f:46,ky:.13}},
   {s:8.25,hx:ex+6.2,hy:z+3.6,hz:ey+5.9,a:0,e:1.30,u:26,f:36,g:0,k:5.05,ac:1,kx:-.13,d:{u:40,f:46,ky:.13}},
   {s:8.8,hx:ex+6.2,hy:z,hz:ey+5.9,a:0,e:1.30,u:26,f:36,g:0,k:1.55,ac:1,kx:-.13,d:{u:40,f:46,ky:.13}},
   {s:9.3,hx:ex+6.2,hy:z,hz:ey+5.9,a:0,e:1.22,u:25,f:36,g:0,k:1.55,ac:1,kx:-.10,d:{u:40,f:46,ky:.10}},
   {s:9.62,hx:ex+7.2,hy:z+1.6,hz:ey+7,a:0,e:.25,u:2.2,f:62,g:0,k:4.5,ac:.6,d:{f:78}},
   {s:10,hx:ex+7.2,hy:z+1.6,hz:ey+7,a:0,e:.02,u:1.6,f:62,g:0,k:99,d:{f:78}},
   {s:10.9,hx:46,hy:0,hz:31,a:-.05,e:.5,u:92,f:36,g:1,d:{hx:44,hz:20,a:-.9,e:.86,u:180,f:46,ky:.05}},
   {s:11.4,hx:46,hy:0,hz:31,a:.24,e:.42,u:84,f:36,g:1,ky:.05,d:{hx:44,hz:20,a:-.72,e:.80,u:172,f:46,ky:.12}}])}
// kaydirma -> durak numarasi: bolumun ortasi ekranin ortasindayken n
function nerede(){const m=scrollY+Hs/2;let i=0;while(i<orta.length-1&&m>orta[i+1][1]+orta[i+1][2]/2)i++;const c=q=>q[0]===0?Hs/2:q[1]+q[2]/2,a=orta[i],b=orta[i+1];if(m<=c(a))return a[0];if(!b)return a[0]+lim((m-c(a))/a[2],0,.49);return a[0]+(b[0]-a[0])*lim((m-c(a))/(c(b)-c(a)),0,1)}
// ---------- etiketler ----------
const G={ust:{acik:0},zemin:{acik:0},kapi:{acik:0}};
function etiketler(){const e=M_.villalar.find(v=>v.id===4),k=(g,t,x,y,h,kc,s='m2')=>{const el=document.createElement('span');el.className=s+(kc?' kc':'');el.innerHTML=t;$('et').append(el);M_.ISARET.push({el,p:[x,h,y],grup:G[g]});(G[g].els??=[]).push(el)};
  for(const[t,x,y,c]of[['14,4 m²',395,170],['6,2',720,110,1],['13,5 m²',700,372],['13,5 m²',250,585],['3,4',100,745,1],['5',140,985,1],['16,6 m²',330,740],['12 m²',715,650],['15,4 m²',1030,1005],['3,4',1115,545,1],['6,4 m²',290,1205]])k('ust',t,29.068+x/100,34.291+y/100,e.z0+4.6,c);
  for(const[t,x,y,c]of[['13,8 m²',300,250],['4,3',470,190,1],['2,5',690,235,1],['7,5 m²',620,365],['36,2 m²',300,925],['10 m²',722,710],['16,3 m²',1050,560],['3,1',1130,210,1]])k('zemin',t,29.068+x/100,34.291+y/100,e.z0+1.1,c);
  for(const[i,x,y]of[[1,3.4,46.9],[2,5.0,29.4],[3,7.1,11.8],[4,44.5,47.5],[5,45.1,14.5],[6,69.8,35.3],[7,51.5,5.6],[8,78.1,31.3],[9,104.8,10.1]]){const v=M_.villalar.find(v=>v.id===i);k('kapi',`<svg viewBox="0 0 20 24"><path d="M2 23V2H15V23M15 23H18M2 23H0M11.4 12.5V13.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>${i}`,x,y,v.z0+2.2,0,'kp')}}
const ac=(g,a)=>{if(G[g].acik===a)return;G[g].acik=a;for(const e of G[g].els??[])e.classList.toggle('acik',!!a)};
// ---------- iceri ----------
let icte=false;const eski=$('eski'),cv=$('c');
function erit(f){M_.adim(0);eski.width=cv.width;eski.height=cv.height;eski.getContext('2d').drawImage(cv,0,0);eski.style.transition='none';eski.style.opacity=1;eski.offsetWidth;eski.style.transition=az?'none':'opacity .7s';f();requestAnimationFrame(()=>requestAnimationFrame(()=>eski.style.opacity=0))}
let panoHazir=false;
function gir(a){if(a===icte||(a&&!panoHazir))return;icte=a;erit(()=>{M_.icerde=a?1:0})}
const cip=[...document.querySelectorAll('.cip button')];
for(const b of cip)b.onclick=async()=>{for(const c of cip)c.ariaPressed=c===b?'true':'false';$('ice').querySelector('h2').textContent=b.dataset.p==='havuz'?'Şimdi bahçedeyiz':'Şimdi içerideyiz';try{await M_.panoSec(b.dataset.p,true)}catch{}};
// ---------- surukleme: yatay surukle bak, dikey sayfa kayar ----------
let px=null,py=0;cv.addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY;if(e.pointerType==='mouse')cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(px===null)return;M_.cek(e.clientX-px,e.pointerType==='mouse'?e.clientY-py:0);px=e.clientX;py=e.clientY});
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,()=>px=null);
// ---------- kaydirma ----------
let sonS=-1;
function guncelle(){if(!hazir&&scrollY<2)kapiCiz(0);const t=lim(scrollY/(Hs*1.05),0,1);kapiCiz(hazir?t:0);
  const dik=innerWidth<innerHeight,u0=dik?.40:.15,u1=dik?.58:.34;for(const k of kartlar){const r=k.getBoundingClientRect(),o=lim(((r.top+r.height/2)/Hs-u0)/(u1-u0),0,1).toFixed(2);if(k.__o!==o){k.__o=o;k.style.opacity=o;k.style.visibility=o==='0.00'?'hidden':'visible'}}
  const n=nerede();M_.s=n;const d=det.getBoundingClientRect(),kapali=d.top<=0&&d.bottom>=Hs;M_.gorunur=!kapali;
  const usta=d.top<34&&d.bottom>34;bas.classList.toggle('koyu',t<.55||usta);bas.classList.toggle('gor',t>.6);bas.classList.toggle('kagit',usta);
  ac('kapi',n>1.62&&n<2.45);ac('ust',n>7.86&&n<8.42);ac('zemin',n>8.82&&n<9.4);gir(n>9.66&&n<10.62);if(n>8&&!panoHazir)onYukle();
  per.style.opacity=n>.75&&(n<10.5||n>10.85)&&t>=1?1:0;const r=Math.round(n),b=bol[r];per.classList.toggle('sg',!!b?.classList.contains('sag'));per.classList.toggle('alt',n>10.8||!!b?.classList.contains('alcak'));sonS=n}
let istek=0;const kay=()=>{if(!istek){istek=requestAnimationFrame(()=>{istek=0;guncelle()})}};
addEventListener('scroll',kay,{passive:true});let gW=innerWidth,gH=innerHeight;addEventListener('resize',()=>{// telefonda adres cubugu gizlenince sahneyi yeniden kurma
  if(innerWidth===gW&&Math.abs(innerHeight-gH)<140){kay();return}gW=innerWidth;gH=innerHeight;olc();if(M_.villalar.length)duraklar();M_.boyut();kay()});
let oyuk=null;async function onYukle(){oyuk??=(async()=>{await M_.panoSec('galeri');panoHazir=true;kay();for(const k of['salon','ust','yatak','havuz'])M_.panoYukle(k).catch(()=>{})})().catch(()=>oyuk=null)}
// ---------- gunes kesiti ----------
const YZ={kis:['21 Aralık öğlesinde güneş 26,9° yükseklikte. Işık evin içine 13,2 metre giriyor.',26.9],yaz:['21 Haziran öğlesinde güneş 73,8° yükseklikte. Işık camın dibinde, 1,9 metrede kalıyor.',73.8]};
function gunes(k){const[m,a]=YZ[k];$('gy').textContent=m;$('kis').ariaPressed=k==='kis';$('yaz').ariaPressed=k==='yaz';const t=Math.tan(a*Math.PI/180),I=$('isik'),J=$('isin');if(!I)return;
  const bant=(yu,ya,sol)=>{// camdan (x=850) sola inen isik bandi
    const x1=850-(ya-yu)/t;return x1>sol?`M850 ${yu}V${ya}H${x1.toFixed(1)}Z`:`M850 ${yu}V${ya}H${sol}V${(yu+(850-sol)*t).toFixed(1)}Z`};
  if(k==='kis')I.innerHTML='<path d="M850 700V30L450 232.9V700Z"/><path d="M450 232.9V320H300V309Z"/><path d="M450 380V700H170V522Z"/>';else I.innerHTML=`<path d="${bant(30,700,450)}"/>`;
  const L=330/Math.hypot(1,t);J.innerHTML=`<path d="${[20,350].map(y=>`M870 ${(y-20*t).toFixed(1)}L${(870+L).toFixed(1)} ${(y-20*t-L*t).toFixed(1)}`).join('')}" fill="none"/>`}
for(const k of['kis','yaz'])$(k).onclick=()=>gunes(k);
// ---------- basla ----------
olc();kapiCiz(0);if(document.fonts)document.fonts.ready.then(()=>{olc();kay()});addEventListener('load',()=>{olc();kay()});
const iz=setInterval(()=>{yuk=Math.max(yuk,lim(M_.ilerleme(),0,.97));kapiCiz(0)},60);
baslat().then(()=>{clearInterval(iz);hazir=true;$('sahne').style.background='#2a2f45';$('dur').textContent='Aşağı kaydır';duraklar();etiketler();olc();guncelle();M_.K=null;const t0=performance.now();const f=t=>{dolA=az?0:lim(1-(t-t0-250)/1100,0,1);kapiCiz(lim(scrollY/(Hs*1.05),0,1));if(dolA>0)requestAnimationFrame(f)};requestAnimationFrame(f)})
 .catch(e=>{clearInterval(iz);console.error(e);kok.classList.add('uc-yok')});
new ResizeObserver(()=>{olc();kay()}).observe(document.body);
window.__v={M_,nerede,guncelle,olc,adim:M_.adim};
}
