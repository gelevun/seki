// Dokuz villa yerlesimi: isigi onceden hesaplanmis yuzeyler (Cycles), ekranda doku + yansima
import * as T from './three.module.min.js';
const $=i=>document.getElementById(i),cv=$('c'),eski=$('eski');
const az=matchMedia('(prefers-reduced-motion:reduce)').matches;
const telefon=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<900;
let r;
try{r=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){$('yy').textContent='Bu tarayıcı 3B gösterimi açamıyor';throw e}
r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;r.autoClear=true;
const S=new T.Scene,kam=new T.PerspectiveCamera(40,1,.5,1500);
// ---------- yukleme ----------
let top_=1,inen=0;
const ilerle=()=>{$('yb').style.width=Math.min(100,inen/top_*100)+'%'};
async function iki_(){const[x,y]=(await Promise.all([al("v/model_a.txt",1),al("v/model_b.txt",1)])).map(q=>new Uint8Array(q)),u=new Uint8Array(x.length+y.length);u.set(x);u.set(y,x.length);return u.buffer}
async function al(u,say){const q=await fetch(u+'?s=20261224e');if(!q.ok)throw Error(u+' '+q.status);
  if(!say||!q.body?.getReader){const b=await q.arrayBuffer();if(say){inen+=b.byteLength;ilerle()}return b}
  const o=q.body.getReader(),p=[];let n=0;for(;;){const{done,value}=await o.read();if(done)break;p.push(value);n+=value.length;inen+=value.length;ilerle()}
  const b=new Uint8Array(n);let k=0;for(const x of p){b.set(x,k);k+=x.length}return b.buffer}
async function doku(u,o={}){const b=await al('v/'+u,o.say);const im=await createImageBitmap(new Blob([b],{type:'image/webp'}),{premultiplyAlpha:'none',colorSpaceConversion:'none'});
  const t=new T.Texture(im);t.flipY=false;t.colorSpace=T.NoColorSpace;t.wrapS=o.sar?T.RepeatWrapping:T.ClampToEdgeWrapping;t.generateMipmaps=!o.duz;t.minFilter=o.duz?T.LinearFilter:T.LinearMipmapLinearFilter;t.anisotropy=o.duz?1:Math.min(telefon?4:8,r.capabilities.getMaxAnisotropy());t.needsUpdate=true;t.onUpdate=()=>{im.close?.();t.onUpdate=null};r.initTexture(t);return t}
// ---------- golgelendiriciler ----------
const U={zaman:{value:0},yans:{value:null},uzak:{value:null},gece:{value:0},sil:{value:0},gunes:{value:new T.Vector3(-.623,.545,.561)}};
const KURE=`vec2 kure(vec3 d){return vec2(.5+atan(-d.x,d.z)*.15915494,.5-asin(clamp(d.y,-1.,1.))*.31830989);}`;
const GUR=`float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float gur(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}`;
const M=(o)=>new T.ShaderMaterial({uniforms:{...U,...o.u},vertexShader:o.v,fragmentShader:o.f,...o.o});
const PEN='#include <common>\n';
function kati(harita,su){return M({u:{h:{value:harita}},v:`attribute vec4 yn;varying vec2 u_;varying vec3 n_,w_;varying float g_;void main(){vec4 w=vec4(position,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
w=modelMatrix*w;
u_=uv;n_=mat3(modelMatrix)*yn.xyz;g_=yn.w;w_=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
f:`uniform sampler2D h,yans;uniform float zaman;varying vec2 u_;varying vec3 n_,w_;varying float g_;${KURE}void main(){vec2 u=u_;${su?`if(w_.y<-.14&&g_<.01){float a=zaman*.9;u+=vec2(sin(w_.x*3.1+a)+sin(w_.z*4.3-a*1.3),cos(w_.z*3.7+a*1.1)+sin(w_.x*5.1+a))*.00028*smoothstep(-.14,-.6,w_.y);}`:''}
vec3 c=texture2D(h,u).rgb;if(g_>.01){vec3 v=normalize(w_-cameraPosition),n=normalize(n_);float k=clamp(-dot(v,n),0.,1.);float F=(.035+.75*pow(1.-k,5.))*g_;vec3 y=textureLod(yans,kure(reflect(v,n)),4.5*(1.-g_)).rgb;c=c*(1.-F*.6)+y*F*${su?'1.':'.8'};}gl_FragColor=vec4(c,1.);}`})}
const camM=M({v:`attribute vec4 yn;varying vec3 n_,w_;varying float d_;void main(){vec4 w=vec4(position,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
w=modelMatrix*w;
n_=mat3(modelMatrix)*yn.xyz;d_=yn.w;w_=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
f:`uniform sampler2D yans;uniform float gece;varying vec3 n_,w_;varying float d_;${KURE}${GUR}void main(){vec3 v=normalize(w_-cameraPosition),n=normalize(n_);float on=-dot(v,n);if(on<0.)n=-n;vec2 q=vec2(w_.x+w_.z,w_.y);n=normalize(n+.010*vec3(gur(q*1.3)-.5,gur(q*1.1+7.)-.5,gur(q*1.2+3.)-.5));float k=clamp(-dot(v,n),0.,1.);float F=.04+.96*pow(1.-k,5.);F=1.-(1.-F)*(1.-F);
F=mix(F*.45,clamp(F*mix(1.55,1.25,gece),0.,1.),d_);if(on<0.)F*=.35;vec3 y=textureLod(yans,kure(reflect(v,n)),.0).rgb;float a=F+(1.-F)*mix(.03,.10,d_);gl_FragColor=vec4(y*F,a);}`,
o:{transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}});
const suM=M({v:`varying vec3 w_;void main(){vec4 w=vec4(position,1.);
#ifdef USE_INSTANCING
w=instanceMatrix*w;
#endif
w=modelMatrix*w;
w_=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
f:`uniform sampler2D yans;uniform float zaman,gece;uniform vec3 gunes;varying vec3 w_;${KURE}${GUR}
float yk(vec2 p){float t=zaman*.55;return gur(p*1.7+vec2(t,t*.6))*.6+gur(p*3.6-vec2(t*.8,-t))*.28+gur(p*8.+vec2(-t,t*1.4))*.10;}
void main(){vec3 v=normalize(w_-cameraPosition);float uz=length(w_-cameraPosition),g=.055/(1.+uz*.022);vec2 p=w_.xz;float e=.05,a=yk(p),b=yk(p+vec2(e,0)),c=yk(p+vec2(0,e));vec3 n=normalize(vec3((a-b)/e*g,1.,(a-c)/e*g));
float k=clamp(-dot(v,n),0.,1.);float F=clamp((.02+.98*pow(1.-k,5.))*1.6,0.,1.);vec3 R=reflect(v,n);R.y=abs(R.y);vec3 y=textureLod(yans,kure(R),.0).rgb;float s=pow(max(dot(R,gunes),0.),900.)*(1.-gece)*1.6;gl_FragColor=vec4(y*F+s,F+.03);}`,
o:{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}});
const gokM=M({v:`varying vec3 d_;void main(){d_=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,f:`uniform sampler2D uzak;varying vec3 d_;${KURE}void main(){vec2 u=kure(normalize(d_));gl_FragColor=vec4(textureLod(uzak,vec2(u.x,u.y/.625),0.).rgb,1.);}`,o:{side:T.BackSide,depthWrite:false,depthTest:true}});
// ---------- model ----------
let J,YJ,BB,YB,secili='gun',hazir={};const sahneler=new T.Group;S.add(sahneler);
const TIP={'|u1':Uint8Array,'uint8':Uint8Array,'uint16':Uint16Array,'int16':Int16Array,'uint32':Uint32Array,'float32':Float32Array};
const ar=k=>{const y=YJ.d[k],q=y||J.d[k];return q?new TIP[q[2]](y?YB:BB,q[0],q[1]):null};
function parca(ad,OL=60){const p=ar(ad+'_p'),n=p.length/4,P=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)P[i*3+k]=p[i*4+k]/65535*OL-30;
  const u=ar(ad+'_u'),V=new Float32Array(n*2);for(let i=0;i<n;i++){V[i*2]=u[i*2]/65535;V[i*2+1]=1-u[i*2+1]/65535}
  const nn=ar(ad+'_n'),N=new Float32Array(n*4),s=new Int8Array(nn.buffer,nn.byteOffset,nn.length);for(let i=0;i<n;i++){for(let k=0;k<3;k++)N[i*4+k]=s[i*4+k]/127;N[i*4+3]=nn[i*4+3]/254}
  const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(V,2));g.setAttribute('yn',new T.BufferAttribute(N,4));g.setIndex(new T.BufferAttribute(ar(ad+'_i'),1));return g}
const mat={},bitkiM=[];
const RUZ=`float rz=sin(zaman*1.1+ip.x*1.7+ip.z)*.5+sin(zaman*2.3+p.x*3.+ip.x)*.3;w.x+=rz*.010*w.y;w.z+=rz*.007*w.y;`;
function bitkiler(){
  const TX={mese1:'oak',mese2:'oak',disb1:'ash',disb2:'aspen',kavak:'aspen',cali1:'ash',cali2:'aspen',cali3:'pine',cam1:'pine',ley:'pine'};
  const L={};
  for(const b of YJ.b){const[k,,x,y,z,sx,sz]=b;(L[k+'1']??=[]).push([x,z,-y,sx,sz,1,0])}
  for(const v of YJ.villa)for(const b of J.b)if(b[1]==='E')(L[b[0]+'1']??=[]).push([v[3]?v[1]+12.25-b[2]:v[1]+b[2],b[4]+v[5],v[2]-b[3],b[5],b[6],.5,0]);
  for(const kl in L){const k=kl.slice(0,-1),lod=+kl.at(-1),q=L[kl],n=q.length,I=new Float32Array(n*4),I2=new Float32Array(n*4);q.forEach((v,i)=>{I.set([v[0],v[1],v[2],v[5]],i*4);I2.set([v[3],v[4],Math.cos(v[6]),Math.sin(v[6])],i*4)});
    const ia=new T.InstancedBufferAttribute(I,4),ib=new T.InstancedBufferAttribute(I2,4);
    const VS=(yap)=>`attribute vec4 a1,a2;attribute vec3 renk;uniform float zaman,sil;varying vec3 r_;varying vec2 u_;void main(){vec3 p=position;vec3 ip=a1.xyz;vec3 w=vec3(p.x*a2.z+p.z*a2.w,p.y,-p.x*a2.w+p.z*a2.z)*vec3(a2.x,a2.y,a2.x);if(a2.y>4.45&&(ip.z>25.||ip.z<-6.||abs(ip.x-6.)>28.)){float f=smoothstep(sil,sil+5.,distance(ip.xz,cameraPosition.xz));w*=f<.6?0.:f;}if(a2.y>3.2){float f=smoothstep(3.,8.5,distance(ip.xz,cameraPosition.xz));w*=f<.5?0.:f;}float yk=w.y;${RUZ}w+=ip;r_=renk*a1.w*mix(${/^(cali|ley)/.test(k)?'.55':/^uz/.test(k)?'.55':'.85'},1.,smoothstep(0.,${/^uz/.test(k)?'.35':'.8'},yk));u_=uv;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
    const d=ar(`d${lod}_${k}`);if(d){const g=new T.InstancedBufferGeometry;const P=new Float32Array(d.length);for(let i=0;i<d.length;i++)P[i]=d[i]/20000;g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(new T.BufferAttribute(ar(`d${lod}_${k}_i`),1));g.setAttribute('a1',ia);g.setAttribute('a2',ib);g.setAttribute('uv',new T.BufferAttribute(new Float32Array(d.length/3*2),2));g.instanceCount=n;
      const m=new T.Mesh(g,M({v:VS(0),f:`varying vec3 r_;varying vec2 u_;void main(){gl_FragColor=vec4(r_,1.);}`,o:{side:T.DoubleSide}}));m.frustumCulled=false;bitkiM.push({g,k:`d${lod}_${k}_`,t:1});sahneler.add(m)}
    const y=ar(`y${lod}_${k}`);if(y){const tam=y.length/9,m_=Math.round(tam*(/^cali/.test(k)?(telefon?.32:.5):telefon?.6:1)),bs=(tam/m_)**.42,P=new Float32Array(m_*12),V=new Float32Array(m_*8),X=new Uint32Array(m_*6);
      for(let i=0;i<m_;i++){for(let j=0;j<4;j++){const a=j===0||j===3?-1:1,b=j<2?-1:1;for(let c=0;c<3;c++)P[i*12+j*3+c]=(y[i*9+c]+(a*y[i*9+3+c]+b*y[i*9+6+c])*bs)/20000;V[i*8+j*2]=(a+1)/2;V[i*8+j*2+1]=1-(b+1)/2}X.set([0,1,2,0,2,3].map(v=>v+i*4),i*6)}
      const g=new T.InstancedBufferGeometry;g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(V,2));g.setIndex(new T.BufferAttribute(X,1));g.setAttribute('a1',ia);g.setAttribute('a2',ib);g.instanceCount=n;
      const m=new T.Mesh(g,M({u:{h:{value:yaprak[TX[k]]}},v:VS(1),f:`uniform sampler2D h;varying vec3 r_;varying vec2 u_;void main(){vec4 t=texture2D(h,u_);float a=t.a;a=clamp((a-.42)/max(fwidth(a),.0001)+.5,0.,1.);if(a<.05)discard;vec3 c=r_*mix(.50,1.12,t.r);c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.86);c*=.72+.28*smoothstep(.42,.8,t.a);gl_FragColor=vec4(c,a);}`,o:{side:T.DoubleSide,alphaToCoverage:true}}));m.frustumCulled=false;bitkiM.push({g,k:`y${lod}_${k}_`,t:4,m:m_});sahneler.add(m)}}
}
function bitkiRenk(k){for(const b of bitkiM){const s=ar(b.k+k);if(!s)continue;let a=s;if(b.t===4){a=new Uint8Array(b.m*12);for(let i=0;i<b.m;i++)for(let j=0;j<4;j++)for(let c=0;c<3;c++)a[(i*4+j)*3+c]=s[i*3+c]}else a=s.slice();b.g.setAttribute('renk',new T.BufferAttribute(a,3,true))}}

const yerH={value:null},alanH={value:null};
const yerM=M({u:{h:yerH},v:`varying vec2 u_;void main(){u_=vec2((position.x+12.)/132.,(position.z+6.)/86.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,f:`uniform sampler2D h;varying vec2 u_;void main(){gl_FragColor=vec4(texture2D(h,u_).rgb,1.);}`});
const alanM=M({u:{h:alanH},v:`varying vec2 u_,p_;void main(){p_=position.xz-vec2(54.,33.);u_=(position.xz+75.)/vec2(265.,225.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,f:`uniform sampler2D h;varying vec2 u_,p_;${GUR}void main(){float d=length(p_);vec3 o=textureLod(h,vec2(.13,.12),5.).rgb*(.90+.13*gur(p_*.021)+.09*gur(p_*.13));gl_FragColor=vec4(mix(texture2D(h,u_).rgb,o,smoothstep(76.,102.,d)),1.-smoothstep(190.,330.,d));}`,o:{transparent:true,depthWrite:false}});
let isikR,parlak;const villalar=[];
function kur(){
  mat.A=kati(null);mat.B=kati(null);mat.C=kati(null);mat.D=kati(null);mat.E=kati(null);
  const gA=parca('A'),gB=parca('B'),gT=parca('tul'),gM=parca('mob'),gE=parca('E'),dm=new T.Mesh(parca('D',140),mat.D);dm.frustumCulled=false;sahneler.add(dm);
  const tm=M({u:{h:mat.B.uniforms.h},v:`varying vec2 u_;void main(){u_=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,f:`uniform sampler2D h;varying vec2 u_;void main(){gl_FragColor=vec4(texture2D(h,u_).rgb,.66);}`,o:{transparent:true,depthWrite:false,side:T.DoubleSide}});
  const cp=ar('cam_p'),cn=ar('cam_n'),n=cp.length/12,g=new T.BufferGeometry,yn=new Float32Array(n*16),ix=[];for(let i=0;i<n;i++){for(let j=0;j<4;j++)yn.set(cn.subarray(i*4,i*4+4),i*16+j*4);ix.push(...[0,1,2,0,2,3].map(v=>v+i*4))}g.setAttribute('position',new T.BufferAttribute(cp.slice(),3));g.setAttribute('yn',new T.BufferAttribute(yn,4));g.setIndex(ix);
  const ip=ar('isik_p'),it=ar('isik_t'),ig=new T.BufferGeometry;ig.setAttribute('position',new T.BufferAttribute(ip.slice(),3));ig.setAttribute('t',new T.BufferAttribute(new Float32Array(it),1));isikR={value:[new T.Vector3,new T.Vector3]};
  const im=M({u:{r:isikR},v:`attribute float t;varying float t_;void main(){t_=t;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`,f:`uniform vec3 r[2];varying float t_;void main(){gl_FragColor=vec4(t_<.5?r[0]:r[1],1.);}`});
  for(const[id,x,y,m,a,z0,kot]of YJ.villa){const o=new T.Group;o.position.set(m?x+12.25:x,z0,y);if(m)o.scale.x=-1;for(const[ge,ma,ro]of[[gA,mat.A,0],[gB,mat.B,0],[gM,mat.C,0],[ig,im,0],[gT,tm,2],[g,camM,4],[gE,mat.E,0]]){const q=new T.Mesh(ge,ma);q.renderOrder=ro;o.add(q)}
    sahneler.add(o);o.updateMatrixWorld(true);villalar.push({id,kot,a,z0,m:new T.Vector3(x+6.1,3.2+z0,y+5.4),o})}
  const sp=[],si=[];YJ.havuz.forEach(([a,b,c,d,z],i)=>{const h=z-.13;sp.push(a,h,d,c,h,d,c,h,b,a,h,b);si.push(...[0,1,2,0,2,3].map(v=>v+i*4))});const sg=new T.BufferGeometry;sg.setAttribute('position',new T.BufferAttribute(new Float32Array(sp),3));sg.setIndex(si);const sm=new T.Mesh(sg,suM);sm.renderOrder=3;sm.frustumCulled=false;sahneler.add(sm);
  const cm=(k,o)=>{const q=ar(k),f=new Float32Array(q.length);for(let i=0;i<f.length;i++)f[i]=q[i]*o;const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(f,3));return g};
  const zm=new T.Mesh(cm('yerg',.01),yerM);zm.material.side=T.DoubleSide;zm.frustumCulled=false;sahneler.add(zm);
  const LP=[];for(const[x,y,w,s]of[[7,2.45,6.3,.95],[7.35,1.85,6.95,.95],[7.1,2.8,7.6,.95],[9.4,3.13,9.9,.4],[11.5,3.13,9.9,.4],[1.2,3.13,11.85,.4],[2.9,3.13,11.85,.4],[4.6,3.13,11.85,.4]])for(const v of YJ.villa)LP.push(v[3]?v[1]+12.25-x:v[1]+x,y+v[5],v[2]+w,s);
  const pg=new T.InstancedBufferGeometry;pg.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));pg.setIndex([0,1,2,0,2,3]);pg.setAttribute('a1',new T.InstancedBufferAttribute(new Float32Array(LP),4));pg.instanceCount=LP.length/4;
  parlak=new T.Mesh(pg,M({v:`attribute vec4 a1;varying vec2 q_;void main(){q_=position.xy;vec4 v=viewMatrix*vec4(a1.xyz,1.);v.xy+=position.xy*a1.w*1.3;v.z+=.3;gl_Position=projectionMatrix*v;}`,f:`varying vec2 q_;void main(){float d=length(q_);float a=pow(max(1.-d,0.),2.4);gl_FragColor=vec4(vec3(1.,.72,.42)*a*.45,0.);}`,o:{transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor}}));parlak.frustumCulled=false;parlak.renderOrder=5;parlak.visible=false;sahneler.add(parlak);
  const gk=new T.Mesh(new T.SphereGeometry(10,48,32),gokM);gk.frustumCulled=false;gk.renderOrder=-2;sahneler.add(gk);
  const ag=cm('dg',.02);alanM.side=T.DoubleSide;const am=new T.Mesh(ag,alanM);am.renderOrder=-1;am.frustumCulled=false;sahneler.add(am);
  bitkiler();
}
let dusuk=false;try{dusuk=sessionStorage.getItem('villa-dusuk')==='1'}catch{}
if(r.capabilities.maxTextureSize<4096)dusuk=true;
const az_=telefon||dusuk?2:4;
const DOKU=k=>({A:`A${az_}_${k}.webp`,B:`B2_${k}.webp`,C:`C2_${k}.webp`,D:`D${az_}_${k}.webp`,E:`E${telefon||dusuk?1:2}_${k}.webp`,uzak:`uzak_${k}.webp`,yans:`yans_${k}.webp`,yer:`yer_${k}.webp`,alan:`alan2_${k}.webp`});
async function isikYukle(k,say){if(hazir[k])return hazir[k];const d=DOKU(k),e=await Promise.all(Object.entries(d).map(async([a,u])=>[a,await doku(u,{say,sar:a==='uzak'||a==='yans',duz:a==='uzak'})]));return hazir[k]=Object.fromEntries(e)}
function isikUygula(k){const d=hazir[k];for(const a of'ABCDE')mat[a].uniforms.h.value=d[a];U.uzak.value=d.uzak;U.yans.value=d.yans;yerH.value=d.yer;alanH.value=d.alan;U.gece.value=k==='aks'?1:0;parlak.visible=k==='aks';isikR.value[0].set(...(k==='aks'?[1,.94,.80]:[.97,.95,.90]));isikR.value[1].set(...(k==='aks'?[1,.95,.82]:[.99,.96,.88]));bitkiRenk(k);
  for(const o in hazir)if(o!==k){Object.values(hazir[o]).forEach(t=>t.dispose());delete hazir[o]}secili=k;$('gun').ariaPressed=$('aks').ariaPressed='false';$(k).ariaPressed='true'}
// ---------- kamera ----------
const AKSAM=true;if(!AKSAM)$('isik').hidden=true;
const MRK=new T.Vector3(51,0,31),lim=(v,a,b)=>Math.min(b,Math.max(a,v)),enBoy=()=>innerWidth/innerHeight;
const EV0=()=>enBoy()<.75?{h:new T.Vector3(44,0,20),a:-.9,e:.9,u:178}:{h:new T.Vector3(46,0,31),a:-.18,e:.62,u:enBoy()<1.2?132:90};
let b0=EV0();const K={h:b0.h.clone(),a:b0.a,e:b0.e,u:b0.u},H={h:b0.h.clone(),a:b0.a,e:b0.e,u:b0.u};
let secV=null,dokunuldu=false;
const altE=()=>lim(Math.asin(lim(12/K.u,0,.95)),.10,1.2);
function disKam(){const e=Math.max(K.e,altE()),c=Math.cos(e);kam.position.set(K.h.x+Math.sin(K.a)*c*K.u,K.h.y+Math.sin(e)*K.u,K.h.z+Math.cos(K.a)*c*K.u);kam.fov=enBoy()<.75?44:36;kam.lookAt(K.h);kam.setViewOffset(innerWidth,innerHeight,0,innerHeight*(innerHeight>520?.045:.02),innerWidth,innerHeight)}
let siyah=0;function ciz(){if(!siyah){siyah=1;cv.style.background='#000'}disKam();kam.updateProjectionMatrix();kam.updateMatrixWorld();for(const v of villalar)v.o.children[2].visible=v.m.distanceTo(kam.position)<(telefon?75:130);r.render(S,kam)}
function fotografla(){ciz();eski.width=cv.width;eski.height=cv.height;eski.getContext('2d').drawImage(cv,0,0);eski.style.transition='none';eski.style.opacity=1;eski.offsetWidth;eski.style.transition=az?'none':'opacity .9s';requestAnimationFrame(()=>requestAnimationFrame(()=>eski.style.opacity=0))}
function git(v){dokun();ipucu(0);secV=v;b0=EV0();if(!v){H.h.copy(b0.h);Object.assign(H,{a:b0.a,e:b0.e,u:b0.u})}else{H.h.set(v.m.x,1.5+v.z0,v.m.z+3.2);H.a=-.36;H.e=v.m.z<20?.80:.52;H.u=enBoy()<.75?44:33}isaretle()}
// ---------- arayuz ----------
const yer=$('yer'),D_=[],NK=[];
function dugme(v){const b=document.createElement('button');b.textContent=v?v.id:'Tümü';b.ariaLabel=v?v.id+' numaralı villa':'Bütün yerleşim';b.onclick=()=>git(v);yer.append(b);D_.push([v,b])}
function dugmeler(){dugme(null);for(const v of[...villalar].sort((a,b)=>a.id-b.id)){dugme(v);const b=document.createElement('button');b.textContent=v.id;b.ariaLabel=v.id+' numaralı villaya yaklaş';b.className='yok';b.onclick=()=>git(v);$('nk').append(b);NK.push([v,b])}isaretle()}
function isaretle(){$('alt').textContent=secV?`${secV.id} numaralı villa`:'Dokuz villa, her biri 410 m² parselde';for(const[v,b]of D_)b.ariaCurrent=v===secV?'true':'false'}
let ipT;function ipucu(m){const e=$('ipucu');clearTimeout(ipT);if(!m){e.classList.add('yok');return}e.textContent=m;e.classList.remove('yok');ipT=setTimeout(()=>e.classList.add('yok'),4200)}
let degis=false;
for(const k of['gun','aks'])$(k).onclick=async()=>{if(degis||secili===k)return;degis=true;dokun();const y=setTimeout(()=>{top_=telefon?4e6:6e6;inen=0;ilerle();$('yy').textContent='Işık değişiyor';$('yb').parentNode.style.display='';$('yuk').classList.remove('yok')},300);
  try{await isikYukle(k,true);fotografla();isikUygula(k)}catch(e){console.error(e);ipucu('Yüklenemedi, tekrar dene')}clearTimeout(y);$('yuk').classList.add('yok');degis=false};
const P=new Map;let onU=0,onM=null,yol=0;const dokun=()=>{dokunuldu=true},al_=$('sahne');
al_.addEventListener('pointerdown',e=>{if(!P.size)yol=0;P.set(e.pointerId,[e.clientX,e.clientY]);onU=0;onM=null;dokun()});
al_.addEventListener('click',e=>{if(yol>9){e.stopPropagation();e.preventDefault()}},true);
al_.addEventListener('pointermove',e=>{const q=P.get(e.pointerId);if(!q)return;const dx=e.clientX-q[0],dy=e.clientY-q[1];yol+=Math.abs(dx)+Math.abs(dy);if(yol>9&&!al_.hasPointerCapture(e.pointerId))try{al_.setPointerCapture(e.pointerId)}catch{}q[0]=e.clientX;q[1]=e.clientY;ipucu(0);
  if(P.size===1){if(e.shiftKey||e.buttons===2)kaydir(dx,dy);else{H.a-=dx*.0062;H.e=lim(H.e+dy*.0048,.10,1.5)}}
  else if(P.size===2){const[a,b]=[...P.values()],u=Math.hypot(a[0]-b[0],a[1]-b[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(onU){yakin(onU/u);if(onM)kaydir(m[0]-onM[0],m[1]-onM[1])}onU=u;onM=m}});
const bitir=e=>{P.delete(e.pointerId);onU=0;onM=null};al_.addEventListener('pointerup',bitir);al_.addEventListener('pointercancel',bitir);al_.addEventListener('contextmenu',e=>e.preventDefault());
for(const g of['gesturestart','gesturechange'])document.addEventListener(g,e=>e.preventDefault());
al_.addEventListener('wheel',e=>{e.preventDefault();dokun();yakin(Math.exp(lim(e.deltaY,-90,90)*.0022))},{passive:false});
cv.addEventListener('keydown',e=>{const s={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(s){e.preventDefault();dokun();H.a+=s[0]*.14;H.e=lim(H.e+s[1]*.08,.10,1.5)}if(e.key==='+'||e.key==='=')yakin(.9);if(e.key==='-')yakin(1.1);if(e.key==='Escape')git(null)});
function yakin(k){H.u=lim(H.u*k,19,195)}
function kaydir(dx,dy){const o=2*Math.tan(kam.fov*Math.PI/360)*K.u/innerHeight,s=Math.sin(K.a),c=Math.cos(K.a),d=1/Math.max(.35,Math.sin(Math.max(K.e,altE())));H.h.x=lim(H.h.x-dx*o*c-dy*o*s*d,-4,108);H.h.z=lim(H.h.z+dx*o*s-dy*o*c*d,-2,68)}
// ---------- dongu ----------
let kal=1,sur=[],w0=0,hazirMi=false,son=0;
function boyut(){r.setPixelRatio(Math.min(devicePixelRatio||1,2)*kal);r.setSize(innerWidth,innerHeight,false);kam.aspect=enBoy();w0=innerWidth*1e4+innerHeight}
const v3=new T.Vector3;
function noktalar(){$('kuzey').style.transform=`rotate(${K.a}rad)`;for(const[v,b]of NK){v3.set(v.m.x,8.6+v.z0,v.m.z).project(kam);const x=(v3.x+1)/2*innerWidth,y=(1-v3.y)/2*innerHeight,a=v3.z<1&&x>14&&x<innerWidth-14&&y>74&&y<innerHeight-130&&K.u>42;b.style.transform=`translate(${x}px,${y}px)`;b.classList.toggle('yok',!a)}}
function kare(t){requestAnimationFrame(kare);if(!hazirMi||document.hidden){son=t;return}const ham=t-son,d=Math.min(.05,ham/1000);son=t;if(innerWidth*1e4+innerHeight!==w0)boyut();adim(d);
  sur.push(ham);if(sur.length>50){sur.sort((a,b)=>a-b);const o=sur[25];sur=[];if(o>30&&kal>.6&&!window.__dur){kal=Math.max(.6,kal*.85);boyut();adim(0)}}}
function adim(d){U.zaman.value+=az?0:d;const y=1-Math.exp(-d*(az?60:7));if(!dokunuldu&&!az)H.a=b0.a+Math.sin(performance.now()/11000)*(enBoy()<.75?.12:.28);
  K.h.lerp(H.h,y*.7);K.a+=(H.a-K.a)*y;K.e+=(H.e-K.e)*y;K.u+=(H.u-K.u)*y*.7;ciz();noktalar()}
const yaprak={};
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();hazirMi=false;$('yy').textContent='Görüntü durdu, sayfayı yenile';$('yb').parentNode.style.display='none';$('yuk').classList.remove('yok');try{if(!dusuk){sessionStorage.setItem('villa-dusuk','1');location.reload()}}catch{}});
const coz=j=>{const t=atob(j.veri),n=t.length,u=new Uint8Array(n);for(let i=0;i<n;i++)u[i]=t.charCodeAt(i);j.veri=null;return u.buffer};
(async()=>{try{
  top_=telefon?8e6:10.5e6;boyut();const td=new TextDecoder;
  const[j,y]=await Promise.all([iki_(),al('v/yer.json',1),Promise.all(['oak','ash','aspen','pine'].map(async n=>yaprak[n]=await doku(n+'.webp',{say:1,sar:1}))),isikYukle('gun',1)]);
  J=JSON.parse(td.decode(j));BB=coz(J);YJ=JSON.parse(td.decode(y));YB=coz(YJ);kur();isikUygula('gun');dugmeler();await new Promise(r=>setTimeout(r));ciz();hazirMi=true;$('sahne').style.background='#8fa9c2';$('yuk').classList.add('yok');ipucu(telefon?'Çevirmek için sürükle, villa numarasına dokun':'Çevirmek için sürükle, yaklaşmak için villa numarasına bas');requestAnimationFrame(kare)
}catch(e){console.error(e);$('yy').textContent='Yüklenemedi. Bağlantını kontrol edip sayfayı yenile.';$('yb').parentNode.style.display='none'}})();
window.__v={K,H,dokun,ciz,adim,git,kam,S,U,mat,r,villalar,isikYukle,isikUygula};
