// 3B sahne: arazi, su, binalar, yollar. Bütün katmanlar aynı yükseklik ve hız dokularını okur.
import * as THREE from 'three';
export const BUYUT = 1.7,
  KDK = 0.62; // düşey büyütme; bükülmüş haritada dakika başına km

const ORTAK = `
precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2D;
uniform sampler2D uYuk, uZem; uniform sampler3D uHizA, uHizB, uArA, uArB;
uniform float uGecis, uSaat, uMorf, uGece, uKar, uErisim, uSemt, uEv, uIki, uT, uUzak; uniform vec4 uBB, uIz; uniform vec3 uGunes, uGunRenk, uGok, uUfuk; uniform vec2 uOrg;
vec2 zuv(vec2 p){ return vec2((p.x-uBB.x)/(uBB.z-uBB.x),(uBB.w-p.y)/(uBB.w-uBB.y)); }
vec3 izuv(vec2 p){ return vec3((p.x-uIz.x)/uIz.z,(p.y-uIz.y)/uIz.w,uSaat/24.); }
float yuk(vec2 p){ return texture(uYuk,zuv(p)).r; }
float oran(vec2 p){ vec3 u=izuv(p); return mix(texture(uHizA,u).r,texture(uHizB,u).r,uGecis)*1.275; }
float arac(vec2 p){ vec3 u=izuv(p); return mix(texture(uArA,u).r,texture(uArB,u).r,uGecis); }
float kenar(vec2 p){ vec2 a=smoothstep(vec2(0.),vec2(5.),p-uBB.xy)*smoothstep(vec2(0.),vec2(5.),uBB.zw-p); return a.x*a.y; }
float hs(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec3 sis(vec3 c,float d,vec2 p){ return mix(uUfuk,c,exp(-pow(d/uUzak,1.6))*kenar(p)); }
vec3 ton(vec3 c){ c*=1.05; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); return pow(clamp(c,0.,1.),vec3(1./2.2)); }
`;
const ZEMIN_V =
  ORTAK +
  `out vec2 vP; out float vD;
void main(){ vec2 p=mix(uBB.xy,uBB.zw,vec2(position.x,position.y)); vP=p; vec4 m=viewMatrix*vec4(p.x,yuk(p)*(1.-uMorf),-p.y,1.); vD=-m.z; gl_Position=projectionMatrix*m; }`;
const ZEMIN_F =
  ORTAK +
  `in vec2 vP; in float vD; out vec4 renk;
void main(){
  vec4 z=texture(uZem,zuv(vP)); float s=(z.r*255.-128.)/.6, h=yuk(vP), e=.055;
  vec3 n=normalize(vec3(yuk(vP-vec2(e,0.))-yuk(vP+vec2(e,0.)),2.*e,yuk(vP+vec2(0.,e))-yuk(vP-vec2(0.,e))));
  n=normalize(vec3(n.x,n.y,n.z)); float su=smoothstep(-4.,4.,s), a=arac(vP), kent=smoothstep(.02,.16,a);
  float golge=1.; if(uGunes.y>.01){ for(int i=1;i<14;i++){ float t=.12*float(i)*float(i)*.35+.05; vec2 q=vP+vec2(uGunes.x,-uGunes.z)*t; golge=min(golge,smoothstep(-.03,.02,h+uGunes.y*t-yuk(q))); } }
  float g=max(dot(n,uGunes),0.)*golge, gok=.55+.45*n.y;
  vec3 kara=mix(vec3(.105,.135,.075),vec3(.27,.245,.2),kent); kara=mix(kara,vec3(.12,.17,.075),z.g*.75);
  kara*=.9+.2*hs(floor(vP*40.)); kara=mix(kara,vec3(.72,.76,.82),uKar*(.75+.25*n.y));
  vec3 c=kara*(uGunRenk*g+uGok*gok);
  c+=vec3(1.,.56,.22)*a*a*uGece*.5*(1.-su);
  // su: derinlik, güneş parıltısı, köpük
  vec3 W=normalize(cameraPosition-vec3(vP.x,0.,-vP.y)); vec2 dal=vec2(sin(vP.x*41.+uT*.8)+sin(vP.y*57.-uT*.6+vP.x*13.),sin(vP.y*47.+uT*.7)+sin(vP.x*63.+uT*.5-vP.y*17.))*.012;
  vec3 sn=normalize(vec3(dal.x,1.,dal.y)); float fr=pow(1.-max(dot(W,sn),0.),4.), ps=pow(max(dot(sn,normalize(W+uGunes)),0.),160.);
  vec3 sr=mix(vec3(.02,.15,.18),vec3(.008,.055,.095),smoothstep(0.,210.,s))*(uGunRenk*max(uGunes.y,0.)*1.1+uGok*1.15)+uUfuk*fr*.5+uGunRenk*ps*1.6*step(0.,uGunes.y);
  sr+=vec3(1.,.55,.22)*uGece*.05*exp(-s/90.); sr=mix(sr,sr*1.5+.02,smoothstep(26.,4.,s)*.55);
  c=mix(c,sr,su); c=mix(c,c*.3,max(uErisim,uSemt)*(1.-uMorf)*.85); renk=vec4(ton(mix(sis(c,vD,vP),vec3(.006,.011,.017),uMorf)),1.);
}`;
const BINA_V =
  ORTAK +
  `in vec4 iAB; in vec2 iT; in float iH; out vec3 vN; out vec2 vP; out vec3 vQ; out float vD; flat out float vR; flat out float vH; uniform float uCati;
void main(){ vec2 a=iAB.xy*.0005,b=iAB.zw*.0005,t=iT*.0005; vec2 p; float yy; float H=iH*.001*${BUYUT.toFixed(1)}*(1.-uMorf);
  if(uCati>.5){ p=a; yy=1.; vN=vec3(0.,1.,0.); vQ=vec3(0.); } else { p=mix(a,b,position.x); yy=position.y; vec2 d=normalize(b-a+1e-6); vN=vec3(d.y,0.,d.x); vQ=vec3(length(b-a)*position.x*1000.,yy*iH,length(b-a)*1000.); }
  vR=hs(t*3.1); vH=iH; vP=p; vec4 m=viewMatrix*vec4(p.x,yuk(t)*(1.-uMorf)-.004+H*yy,-p.y,1.); vD=-m.z; gl_Position=projectionMatrix*m; }`;
const BINA_F =
  ORTAK +
  `in vec3 vN; in vec2 vP; in vec3 vQ; in float vD; flat in float vR; flat in float vH; uniform float uCati; out vec4 renk;
void main(){ vec3 duvar=mix(vec3(.3,.27,.235),vec3(.42,.39,.35),vR), kir=mix(vec3(.42,.16,.09),vec3(.52,.25,.15),fract(vR*7.)), gri=vec3(.36,.36,.36);
  vec3 c=uCati>.5?mix(mix(kir,gri,step(.72,fract(vR*13.))),gri,smoothstep(26.,40.,vH)):duvar; if(uCati>.5) c=mix(c,vec3(.82,.86,.92),uKar);
  float g=max(dot(vN,uGunes),0.); vec3 r=c*(uGunRenk*g+uGok*(uCati>.5?1.:.62)); if(uCati<.5) r*=.55+.45*smoothstep(0.,14.,vQ.y);
  if(uCati<.5&&uGece>.01){ vec2 k=vec2(vQ.x/3.6,vQ.y/3.3), i=floor(k), f=fract(k); float w=step(.3,f.x)*step(f.x,.72)*step(.28,f.y)*step(f.y,.74)*step(.62,hs(i+vR*91.)); float uz=clamp(max(fwidth(k.x),fwidth(k.y))*1.2-.25,0.,1.); r+=mix(vec3(1.,.68,.34),vec3(1.,.86,.66),fract(vR*31.))*mix(w,.075,uz)*uGece*.95; }
  r=mix(r,r*.3,max(uErisim,uSemt)*(1.-uMorf)*.85); renk=vec4(ton(sis(r,vD,vP)),1.); }`;
const ZAMAN = `uniform sampler2D uDug, uKen; uniform float uVar;
float dug(int n){ return texelFetch(uDug,ivec2(n%256,n/256),0).r; }
vec2 bukul(vec2 p,float t){ vec2 d=p-uOrg; float l=length(d); return mix(p,uOrg+(l>1e-4?d/l:vec2(0.))*min(t,130.)*${KDK},uMorf); }`;
const YOL_V =
  ORTAK +
  ZAMAN +
  `in vec4 iAB; in vec2 iY; in float iTip; in vec3 iE; in vec4 iF; uniform float uHalo,uPx; out vec2 vP; out float vD,vT,vM,vS,vA; flat out float vK,vYon,vTun,vSec;
void main(){ int tip=int(iTip+.5), k=tip&7; vK=float(k); vTun=float((tip>>3)&1); int yon=tip>>4; vYon=yon==3?0.:1.;
  vec2 a=iAB.xy*.00125,b=iAB.zw*.00125; vec2 ken=texelFetch(uKen,ivec2(int(iE.x)%256,int(iE.x)/256),0).rg; float w=ken.x; vSec=ken.y;
  float ta=dug(int(iE.y)),tb=dug(int(iE.z)); vec2 T; T.x=yon==3?min(ta+iF.x*w,tb+(1.-iF.x)*w):yon==1?ta+iF.x*w:tb+(1.-iF.x)*w; T.y=yon==3?min(ta+iF.y*w,tb+(1.-iF.y)*w):yon==1?ta+iF.y*w:tb+(1.-iF.y)*w;
  float ya=max(yuk(a),iY.x*.001*${BUYUT.toFixed(1)}),yb=max(yuk(b),iY.y*.001*${BUYUT.toFixed(1)});
  vec2 A=bukul(a,T.x),B=bukul(b,T.y); vec3 PA=vec3(A.x,ya*(1.-uMorf)+.004,-A.y),PB=vec3(B.x,yb*(1.-uMorf)+.004,-B.y);
  vec2 d=B-A; float L=length(d); d=L>1e-5?d/L:vec2(1.,0.); vec3 q=mix(PA,PB,position.x); vP=mix(a,b,position.x); vT=mix(T.x,T.y,position.x); vM=mix(iF.z,iF.w,position.x); vS=position.y;
  vec4 v=viewMatrix*vec4(q,1.); float px=-v.z*uPx; float g[5]=float[5](.021,.018,.012,.008,.005); float mn[5]=float[5](1.35,1.2,.85,.55,.36);
  float s=max(g[k],px*mn[k]); if(vSec>.5) s=mix(max(.03,px*3.2),max(.016,px*2.2),uVar); s*=uHalo>.5?(k>2&&vSec<.5?0.:5.):1.;
  vA=k<3?1.:clamp((k==3?.85:.6)*g[k]/(px*mn[k])+(k==3?.42:.2),0.,1.);
  q+=vec3(-d.y,0.,-d.x)*position.y*s+vec3(d.x,0.,-d.y)*(position.x*2.-1.)*s*.35*(1.-uHalo);
  v=viewMatrix*vec4(q,1.); vD=-v.z; gl_Position=projectionMatrix*v; gl_Position.z-=.00035*gl_Position.w*(vSec>.5?3.:1.); }`;
const YOL_F =
  ORTAK +
  `uniform float uHalo,uVar; in vec2 vP; in float vD,vT,vM,vS,vA; flat in float vK,vYon,vTun,vSec; out vec4 renk;
vec3 yavas(float s){ vec3 c=mix(vec3(.34,.55,.62),vec3(.95,.86,.68),smoothstep(.02,.15,s)); c=mix(c,vec3(1.,.6,.24),smoothstep(.14,.27,s)); return mix(c,vec3(.77,.07,.18),smoothstep(.26,.44,s)); }
vec3 bant(float t){ vec3 c=mix(vec3(1.,.9,.6),vec3(1.,.66,.2),smoothstep(4.,15.,t)); c=mix(c,vec3(.98,.3,.2),smoothstep(15.,30.,t)); c=mix(c,vec3(.66,.16,.5),smoothstep(30.,45.,t)); return mix(c,vec3(.1,.32,.56),smoothstep(45.,62.,t)); }
void main(){ float r=oran(vP), y=1.-r; vec3 c=yavas(y); float al=vA;
  if(uErisim>.001){ vec3 b=bant(vT); float cz=0.; for(int i=1;i<5;i++){ float f=abs(vT-float(i)*15.); cz=max(cz,1.-smoothstep(0.,.45,f)); } b=mix(b,vec3(1.),cz*.8); float son=1.-smoothstep(60.,75.,vT)*.86; c=mix(c,b*mix(.18,1.,son),uErisim); al=mix(al,al*mix(.35,1.,son),uErisim); }
  if(vSec>.5){ c=mix(vec3(1.),yavas(y)*1.1,uVar); al=1.; }
  if(uHalo>.5){ float g=exp(-vS*vS*4.5)-.011; renk=vec4(c*g*(vSec>.5?mix(.35,.16,uVar):(.05+.3*uGece)*mix(.35,1.,arac(vP)))*al*kenar(vP)*(1.-vTun*.8)*(1.-uSemt),1.); return; }
  // akan ışıklar: sıklığı ölçülen araç sayısından
  float yol=vYon>.5||vS>0.?1.:-1., a=arac(vP), k=vM/170.*yol-uT*(.35+.12*(4.-vK)), i=floor(k), f=fract(k), uz=clamp(fwidth(k)*1.6-.1,0.,1.);
  float dolu=step(hs(vec2(i,vK+floor(vP.x*.5))),clamp(a*1.25,0.,.95)), isik=mix(smoothstep(.0,.1,f)*(1.-smoothstep(.1,.55,f))*dolu,a*.3,uz)*step(vK,3.5);
  float gunduz=(1.-uGece)*(1.-uMorf); c*=mix(1.,.62,uGece*(1.-uErisim)*step(vSec,.5)); c+=(vec3(1.,.93,.8)*.75+c*.4)*isik*mix(.4,1.15,uGece)*(1.-uErisim*.75)*(1.-vSec*uVar*.6);
  c=mix(c,c*c*1.15,gunduz*.35*(1.-uErisim)); al*=mix(1.,.28,vTun*(1.-uErisim*.6)); al*=smoothstep(1.02,.7,abs(vS)); c=mix(c,vec3(.3,.38,.42)*(.6+isik*.5),uSemt); al*=1.-.5*uSemt; renk=vec4(pow(clamp(mix(sis(c,vD*.75,vP),c,uMorf),0.,1.),vec3(.8)),al*kenar(vP)); }`;
const KIYI_V =
  ORTAK +
  ZAMAN +
  `in vec4 iN; in vec4 iW; out float vA; void main(){ vec2 p=position.xy*.00125; float t=dot(vec4(dug(int(iN.x)),dug(int(iN.y)),dug(int(iN.z)),dug(int(iN.w))),iW); vec2 q=bukul(p,t); vA=(1.-smoothstep(55.,85.,t)); gl_Position=projectionMatrix*viewMatrix*vec4(q.x,.0,-q.y,1.); }`;
const KIYI_F = `precision highp float; in float vA; uniform float uMorf; out vec4 renk; void main(){ renk=vec4(.36,.74,.8,vA*uMorf*.75); }`;

// semt sütunları: yükseklik ve renk, gece süresinin kaç katına çıktığı (iK = kat − 1)
const SEMT_V =
  ORTAK +
  `in vec2 iP; in float iK, iS, iR; out vec3 vN; out float vK,vY,vD,vS,vR; out vec2 vP; void main(){ float H=max(iK*4.2,.04)*uSemt; vec2 p=iP+position.xz*mix(.2,.34,iS); vN=normal; vK=iK; vY=position.y; vS=iS; vR=iR; vP=iP; vec4 m=viewMatrix*vec4(p.x,yuk(iP)+position.y*H-.02,-iP.y+position.z*mix(.2,.34,iS),1.); vD=-m.z; gl_Position=projectionMatrix*m; }`;
const SEMT_F =
  ORTAK +
  `in vec3 vN; in float vK,vY,vD,vS,vR; in vec2 vP; out vec4 renk;
vec3 sure(float t){ vec3 c=mix(vec3(1.,.9,.6),vec3(1.,.66,.2),smoothstep(4.,15.,t)); c=mix(c,vec3(.98,.3,.2),smoothstep(15.,30.,t)); c=mix(c,vec3(.66,.16,.5),smoothstep(30.,45.,t)); return mix(c,vec3(.18,.44,.72),smoothstep(45.,62.,t)); }
void main(){ vec3 c=mix(vec3(.2,.42,.5),vec3(.96,.84,.6),smoothstep(.1,.4,vK)); c=mix(c,vec3(1.,.56,.2),smoothstep(.4,.7,vK)); c=mix(c,vec3(.75,.06,.19),smoothstep(.7,1.,vK));
  c=mix(c,mix(vec3(.13,.19,.22),vR>950.?vec3(1.,.8,.28):vR>850.?vec3(.16,.5,.74):sure(vR),smoothstep(.01,.06,vK)),uEv); c=mix(c,vR>.5?mix(vec3(.95,.62,.4),vec3(.9,.1,.16),smoothstep(.2,.9,vK)):vR<-.5?mix(vec3(.55,.8,.85),vec3(.12,.62,.86),smoothstep(.2,.8,vK)):vec3(.24,.29,.32),uIki); c=mix(c,vec3(1.),vS*.75); float g=vN.y>.5?1.15:(.62+.3*dot(vN,normalize(vec3(.6,0.,.8))))*mix(.3,1.,vY); renk=vec4(mix(uUfuk,c*g,exp(-pow(vD/uUzak,1.6)*.45)),1.); }`;

export function sahneKur(tuval, d, b, ag, res, telefon) {
  const R = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' });
  R.outputColorSpace = THREE.LinearSRGBColorSpace; // renk dönüşümü gölgelendiricide
  const S = new THREE.Scene(),
    C = new THREE.PerspectiveCamera(38, 1, 0.05, 220);
  const bb = b.bb.map(x => x / 1000);
  const U = {
    uYuk: 0,
    uZem: 0,
    uHizA: 0,
    uHizB: 0,
    uArA: 0,
    uArB: 0,
    uGecis: 0,
    uSaat: 18,
    uMorf: 0,
    uGece: 0,
    uKar: 0,
    uErisim: 0,
    uSemt: 0,
    uEv: 0,
    uIki: 0,
    uT: 0,
    uUzak: 62,
    uBB: new THREE.Vector4(...bb),
    uIz: new THREE.Vector4(b.x0 / 1000, b.y0 / 1000, (b.dx * b.NX) / 1000, (b.dy * b.NY) / 1000),
    uGunes: new THREE.Vector3(0, 1, 0),
    uGunRenk: new THREE.Vector3(1, 1, 1),
    uGok: new THREE.Vector3(0.4, 0.45, 0.5),
    uUfuk: new THREE.Vector3(0.1, 0.1, 0.1),
    uOrg: new THREE.Vector2(),
    uDug: 0,
    uKen: 0,
    uVar: 0,
    uPx: 0.001,
  };
  for (const k in U) U[k] = { value: U[k] || (typeof U[k] === 'number' ? U[k] : null) };
  const mat = (v, f, o = {}, ek = {}) =>
    new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: v, fragmentShader: f, uniforms: { ...U, ...ek }, ...o });

  // yükseklik ve zemin dokuları
  const yk = new THREE.DataTexture(res.yuk, res.yw, res.yh, THREE.RedFormat, THREE.HalfFloatType);
  yk.minFilter = yk.magFilter = THREE.LinearFilter;
  yk.needsUpdate = true;
  U.uYuk.value = yk;
  const zm = new THREE.DataTexture(res.zem, res.zw, res.zh, THREE.RGBAFormat);
  zm.minFilter = THREE.LinearMipmapLinearFilter;
  zm.magFilter = THREE.LinearFilter;
  zm.generateMipmaps = true;
  zm.anisotropy = 8;
  zm.needsUpdate = true;
  U.uZem.value = zm;
  const kup = (a, g) => {
    const n = ag.hucre * 24,
      t = new THREE.Data3DTexture(a.subarray(g * n, g * n + n), b.NX, b.NY, 24);
    t.format = THREE.RedFormat;
    t.minFilter = t.magFilter = THREE.LinearFilter;
    t.wrapR = ['kar', 'yasak', 'mart8'].includes(b.gun[g]) ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    t.unpackAlignment = 1;
    t.needsUpdate = true;
    return t;
  };
  const hk = b.gun.map((_, g) => kup(d.hiz, g)),
    ak = b.gun.map((_, g) => kup(d.arac, g));
  const gun = g => {
    U.uHizA.value = U.uHizB.value || hk[g];
    U.uArA.value = U.uArB.value || ak[g];
    U.uHizB.value = hk[g];
    U.uArB.value = ak[g];
    U.uGecis.value = 0;
  };
  U.uHizB.value = hk[0];
  U.uArB.value = ak[0];
  gun(0);

  // arazi
  const sx = telefon ? 420 : 860,
    sy = Math.round(sx * 0.73),
    zg = new THREE.PlaneGeometry(1, 1, sx, sy);
  zg.translate(0.5, 0.5, 0);
  const zemin = new THREE.Mesh(zg, mat(ZEMIN_V, ZEMIN_F, { side: THREE.DoubleSide }));
  zemin.frustumCulled = false;
  S.add(zemin);

  // binalar: duvarlar örneklenmiş dörtgen, çatılar üçgen
  const adet = Math.min(d.bn.length, telefon ? 45000 : 150000);
  let kose = 0;
  for (let i = 0; i < adet; i++) kose += d.bn[i];
  const dv = new Int16Array(kose * 6),
    hh = new Uint8Array(kose);
  let dizin = 0;
  for (let i = 0; i < adet; i++) dizin += (d.bn[i] - 2) * 3;
  const ci = new Uint32Array(dizin);
  let p = 0,
    q = 0;
  for (let i = 0; i < adet; i++) {
    const n = d.bn[i],
      x = d.bp[p * 2],
      y = d.bp[p * 2 + 1];
    for (let k = 0; k < n; k++) {
      const o = (p + k) * 6,
        j = p + ((k + 1) % n);
      dv[o] = d.bp[(p + k) * 2];
      dv[o + 1] = d.bp[(p + k) * 2 + 1];
      dv[o + 2] = d.bp[j * 2];
      dv[o + 3] = d.bp[j * 2 + 1];
      dv[o + 4] = x;
      dv[o + 5] = y;
      hh[p + k] = d.bh[i];
    }
    for (let k = 0; k < (n - 2) * 3; k++) {
      ci[q] = p + d.bi[q];
      q++;
    }
    p += n;
  }
  const kare = new THREE.InstancedBufferGeometry();
  kare.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]), 3));
  kare.setIndex([0, 1, 2, 0, 2, 3]);
  const db = new THREE.InstancedInterleavedBuffer(dv, 6, 1);
  kare.setAttribute('iAB', new THREE.InterleavedBufferAttribute(db, 4, 0));
  kare.setAttribute('iT', new THREE.InterleavedBufferAttribute(db, 2, 4));
  kare.setAttribute('iH', new THREE.InstancedBufferAttribute(hh, 1));
  kare.instanceCount = kose;
  const duvar = new THREE.Mesh(kare, mat(BINA_V, BINA_F, { side: THREE.DoubleSide }, { uCati: { value: 0 } }));
  const cg = new THREE.BufferGeometry(),
    cb = new THREE.InterleavedBuffer(dv, 6);
  cg.setAttribute('iAB', new THREE.InterleavedBufferAttribute(cb, 4, 0));
  cg.setAttribute('iT', new THREE.InterleavedBufferAttribute(cb, 2, 4));
  cg.setAttribute('iH', new THREE.BufferAttribute(hh, 1));
  cg.setIndex(new THREE.BufferAttribute(ci, 1));
  const cati = new THREE.Mesh(cg, mat(BINA_V, BINA_F, { side: THREE.DoubleSide }, { uCati: { value: 1 } }));
  duvar.frustumCulled = cati.frustumCulled = false;
  S.add(duvar, cati);

  // yollar: ara sokaktan otoyola doğru çizilir
  const par = [];
  for (let s = 4; s >= 0; s--) for (let e = 0; e < ag.E; e++) if ((d.yt[e] & 7) === s) par.push(e);
  let ns = 0;
  for (let e = 0; e < ag.E; e++) ns += d.yn[e] - 1;
  const ab = new Int16Array(ns * 4),
    iy = new Uint8Array(ns * 2),
    tip = new Uint8Array(ns),
    ie = new Uint16Array(ns * 3),
    fr = new Float32Array(ns * 4);
  let i = 0;
  for (const e of par) {
    const L = ag.mesafe[ag.bas[e + 1] - 1] || 1;
    for (let k = ag.bas[e]; k < ag.bas[e + 1] - 1; k++, i++) {
      ab.set([d.yp[k * 3], d.yp[k * 3 + 1], d.yp[k * 3 + 3], d.yp[k * 3 + 4]], i * 4);
      iy[i * 2] = d.yp[k * 3 + 2];
      iy[i * 2 + 1] = d.yp[k * 3 + 5];
      tip[i] = d.yt[e];
      ie.set([e, d.yd[e * 2], d.yd[e * 2 + 1]], i * 3);
      fr.set([ag.mesafe[k] / L, ag.mesafe[k + 1] / L, ag.mesafe[k], ag.mesafe[k + 1]], i * 4);
    }
  }
  const yg = new THREE.InstancedBufferGeometry();
  yg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), 3));
  yg.setIndex([0, 1, 2, 0, 2, 3]);
  const ek = (n, a, k) => yg.setAttribute(n, new THREE.InstancedBufferAttribute(a, k));
  ek('iAB', ab, 4);
  ek('iY', iy, 2);
  ek('iTip', tip, 1);
  ek('iE', ie, 3);
  ek('iF', fr, 4);
  yg.instanceCount = ns;
  const tex = (n, k) => {
    const h = Math.ceil(n / 256),
      t = new THREE.DataTexture(
        new Float32Array(256 * h * k),
        256,
        h,
        k === 1 ? THREE.RedFormat : THREE.RGFormat,
        THREE.FloatType,
      );
    t.needsUpdate = true;
    return t;
  };
  const dug = tex(ag.N, 1),
    ken = tex(ag.E, 2);
  U.uDug.value = dug;
  U.uKen.value = ken;
  const say = { transparent: true, depthWrite: false, side: THREE.DoubleSide };
  const halo = new THREE.Mesh(yg, mat(YOL_V, YOL_F, { ...say, blending: THREE.AdditiveBlending }, { uHalo: { value: 1 } })),
    yol = new THREE.Mesh(yg, mat(YOL_V, YOL_F, say, { uHalo: { value: 0 } }));
  halo.frustumCulled = yol.frustumCulled = false;
  halo.renderOrder = 2;
  yol.renderOrder = 3;
  S.add(halo, yol);

  // bükülen kıyı ve dakika halkaları
  const kd = [];
  let kk = 0;
  for (const n of d.kn) {
    for (let j = 0; j < n - 1; j++) kd.push(kk + j, kk + j + 1);
    kk += n;
  }
  const kp = new Float32Array(kk * 3);
  for (let j = 0; j < kk; j++) {
    kp[j * 3] = d.kp[j * 2];
    kp[j * 3 + 1] = d.kp[j * 2 + 1];
  }
  const kg = new THREE.BufferGeometry();
  kg.setAttribute('position', new THREE.BufferAttribute(kp, 3));
  const kq = new THREE.InterleavedBuffer(d.kd, 8);
  kg.setAttribute('iN', new THREE.InterleavedBufferAttribute(kq, 4, 0));
  kg.setAttribute('iW', new THREE.InterleavedBufferAttribute(kq, 4, 4, true));
  kg.setIndex(kd);
  const kiyi = new THREE.LineSegments(kg, mat(KIYI_V, KIYI_F, say));
  kiyi.frustumCulled = false;
  kiyi.renderOrder = 1;
  S.add(kiyi);
  const halka = new THREE.Group();
  for (const t of [15, 30, 45, 60]) {
    const n = 180,
      a = new Float32Array(n * 3);
    for (let j = 0; j < n; j++) {
      a[j * 3] = Math.cos((j / n) * 6.2832) * t * KDK;
      a[j * 3 + 2] = Math.sin((j / n) * 6.2832) * t * KDK;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    const l = new THREE.LineLoop(g, new THREE.LineBasicMaterial({ color: 0xffd27a, transparent: true, depthWrite: false }));
    l.renderOrder = 4;
    halka.add(l);
  }
  S.add(halka);

  // köprü ayakları
  const ayak = new THREE.Group(),
    am = new THREE.MeshBasicMaterial(),
    hm = new THREE.LineBasicMaterial(),
    cift = {};
  for (let e = 0; e < ag.E; e++) {
    let a = -1,
      z = -1;
    for (let k = ag.bas[e]; k < ag.bas[e + 1]; k++)
      if (d.yp[k * 3 + 2] === 66) {
        if (a < 0) a = k;
        z = k;
      }
    if (a >= 0 && z > a) {
      let P = [a, z].map(k => [d.yp[k * 3] * 0.00125, d.yp[k * 3 + 1] * 0.00125]);
      if (P[0][0] > P[1][0]) P.reverse();
      const n = Math.round(P[0][1] / 4);
      (cift[n] ||= []).push(P);
    }
  }
  for (const g of Object.values(cift)) {
    const o = [0, 1].map(i => [0, 1].map(j => g.reduce((s, P) => s + P[i][j], 0) / g.length)),
      dx = o[1][0] - o[0][0],
      dy = o[1][1] - o[0][1],
      L = Math.hypot(dx, dy),
      u = [dx / L, dy / L],
      ic = 0.075,
      A = [o[0][0] + u[0] * ic, o[0][1] + u[1] * ic],
      Z = [o[1][0] - u[0] * ic, o[1][1] - u[1] * ic],
      tepe = 0.165 * BUYUT,
      guv = 0.066 * BUYUT;
    for (const q of [A, Z])
      for (const y of [-1, 1]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.009, tepe, 0.009), am);
        m.position.set(q[0] - u[1] * 0.02 * y, tepe / 2, -(q[1] + u[0] * 0.02 * y));
        ayak.add(m);
      }
    for (const y of [-1, 1]) {
      const c = [],
        n = 36,
        kx = t => A[0] + (Z[0] - A[0]) * t - u[1] * 0.02 * y,
        ky = t => A[1] + (Z[1] - A[1]) * t + u[0] * 0.02 * y,
        kh = t =>
          t < 0 || t > 1
            ? tepe - ((t < 0 ? -t : t - 1) / 0.3) * (tepe - guv * 0.7)
            : guv * 1.12 + (tepe - guv * 1.12) * (2 * t - 1) ** 2;
      for (let i = -11; i < n + 11; i++) {
        const a = i / n,
          z = (i + 1) / n;
        c.push(kx(a), kh(a), -ky(a), kx(z), kh(z), -ky(z));
        if (i >= 0 && i < n) c.push(kx(a), kh(a), -ky(a), kx(a), guv, -ky(a));
      }
      const G = new THREE.BufferGeometry();
      G.setAttribute('position', new THREE.Float32BufferAttribute(c, 3));
      ayak.add(new THREE.LineSegments(G, hm));
    }
  }
  S.add(ayak);

  const sg = new THREE.InstancedBufferGeometry(),
    sk = new THREE.CylinderGeometry(1, 1, 1, 6);
  sk.translate(0, 0.5, 0);
  sg.index = sk.index;
  sg.setAttribute('position', sk.attributes.position);
  sg.setAttribute('normal', sk.attributes.normal);
  const semtK = new THREE.InstancedBufferAttribute(new Float32Array(res.semt.length), 1),
    semtS = new THREE.InstancedBufferAttribute(new Float32Array(res.semt.length), 1),
    semtR = new THREE.InstancedBufferAttribute(new Float32Array(res.semt.length), 1);
  sg.setAttribute('iR', semtR);
  sg.setAttribute('iP', new THREE.InstancedBufferAttribute(Float32Array.from(res.semt.flatMap(s => [s.x, s.y])), 2));
  sg.setAttribute('iK', semtK);
  sg.setAttribute('iS', semtS);
  sg.instanceCount = res.semt.length;
  const sutun = new THREE.Mesh(sg, mat(SEMT_V, SEMT_F));
  sutun.frustumCulled = false;
  sutun.renderOrder = 5;
  sutun.visible = false;
  S.add(sutun);

  // toplu taşımayla gidilen yol: hat renginde şerit, her zaman üstte
  const toplu = new THREE.Group();
  toplu.visible = false;
  S.add(toplu);
  const topluCiz = P => {
    for (const m of toplu.children) {
      m.geometry.dispose();
      m.material.dispose();
    }
    toplu.clear();
    for (const { renk, nok, yaya } of P) {
      const v = [],
        ix = [],
        g = yaya ? 0.035 : 0.075;
      for (let i = 0; i < nok.length - 1; i++) {
        const [a, c, h] = nok[i],
          [x, y, k] = nok[i + 1],
          L = Math.hypot(x - a, y - c) || 1,
          nx = (-(y - c) / L) * g,
          ny = ((x - a) / L) * g,
          o = v.length / 3;
        v.push(a + nx, h, -(c + ny), a - nx, h, -(c - ny), x + nx, k, -(y + ny), x - nx, k, -(y - ny));
        ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2);
      }
      const G = new THREE.BufferGeometry();
      G.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      G.setIndex(ix);
      const m = new THREE.Mesh(
        G,
        new THREE.MeshBasicMaterial({
          color: new THREE.Color().setStyle(renk, THREE.LinearSRGBColorSpace),
          side: THREE.DoubleSide,
          depthTest: false,
          transparent: true,
          opacity: yaya ? 0.6 : 0.95,
        }),
      );
      m.renderOrder = 6;
      m.frustumCulled = false;
      toplu.add(m);
    }
  };
  // kaza duyuruları: alanı sayıyla orantılı mor halkalar
  let kaza = null;
  const kazaKur = (N, yuk) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        N.flatMap(([x, y]) => [x, yuk(x, y) + 0.05, -y]),
        3,
      ),
    );
    g.setAttribute(
      'aN',
      new THREE.Float32BufferAttribute(
        N.map(q => q[2]),
        1,
      ),
    );
    kaza = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        glslVersion: THREE.GLSL3,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        uniforms: { uP: { value: 1 } },
        vertexShader: `uniform float uP; in float aN; out float vS; void main(){ vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; vS=clamp(sqrt(aN)*46./-m.z,3.,46.)*uP; gl_PointSize=vS; }`,
        fragmentShader: `precision highp float; in float vS; out vec4 renk; void main(){ float r=length(gl_PointCoord-.5)*vS, k=vS*.5; float d=1.-smoothstep(k-1.5,k,r), c=smoothstep(k-3.5,k-2.,r); if(d<.01) discard; renk=vec4(.83,.68,1.,d*mix(.42,.95,c)); }`,
      }),
    );
    kaza.frustumCulled = false;
    kaza.renderOrder = 7;
    kaza.visible = false;
    S.add(kaza);
    return kaza;
  };
  // uçuştaki iki ışık: siz ve gece çıkan
  const isikDoku = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d'),
      g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, '#fff');
    g.addColorStop(0.22, '#fff');
    g.addColorStop(0.3, 'rgba(255,255,255,.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const isik = r => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: isikDoku,
        color: r,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        sizeAttenuation: false,
      }),
    );
    s.scale.setScalar(0.055);
    s.renderOrder = 8;
    s.visible = false;
    S.add(s);
    return s;
  };
  const ben = isik(0xffd27a),
    hayalet = isik(0x8fe3ff);
  // kar
  const kn = telefon ? 2500 : 6000,
    ka = new Float32Array(kn * 3).map(() => Math.random()),
    karG = new THREE.BufferGeometry();
  karG.setAttribute('position', new THREE.BufferAttribute(ka, 3));
  const karM = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    transparent: true,
    depthWrite: false,
    uniforms: { uT: U.uT, uY: { value: 0 }, uB: { value: 10 }, uH: { value: new THREE.Vector3() } },
    vertexShader: `uniform float uT,uB,uY; uniform vec3 uH; out float vA; void main(){ vec3 p=position; p.y-=uT*(.05+.03*p.x); p.x+=uT*.03+sin(uT*.6+p.z*40.)*.004; vec3 c=uH/uB; p=fract(p-c)-.5; vec4 m=viewMatrix*vec4((p+c)*uB,1.); vA=uY*smoothstep(.5,.3,max(abs(p.x),max(abs(p.y),abs(p.z)))); gl_Position=projectionMatrix*m; gl_PointSize=clamp(uB*3.2/-m.z,1.5,7.); }`,
    fragmentShader: `precision highp float; in float vA; out vec4 renk; void main(){ float r=length(gl_PointCoord-.5); renk=vec4(1.,1.,1.,vA*smoothstep(.5,.1,r)); }`,
  });
  const kar = new THREE.Points(karG, karM);
  kar.frustumCulled = false;
  kar.renderOrder = 9;
  S.add(kar);

  return {
    kazaKur,
    toplu,
    topluCiz,
    sutun,
    semtK,
    semtS,
    semtR,
    R,
    S,
    C,
    U,
    bb,
    ben,
    hayalet,
    gun,
    ayak,
    am,
    hm,
    dug,
    ken,
    kar,
    karM,
    halka,
    kiyi,
    duvar,
    cati,
    zemin,
    halo,
    yol,
    tazele: g => {
      hk[g].needsUpdate = ak[g].needsUpdate = true;
    },
    uclar: { kose, ns },
  };
}
