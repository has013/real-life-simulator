/* ===============================================================================================
   FICHA · barrio-nuevo.js
   Qué hay:          el barrio nuevo al oeste de la ciudad (casco antiguo, paso 1): suelo empedrado, calles curvas con bordillo
                     y línea central, una rotonda con fuente en el centro, farolas y algunos árboles. La zona es DB (mundo-base.js),
                     donde el suelo es llano, pegada al borde oeste de la ciudad y dentro del anillo de la autopista; sus calles llegan a las calles de la ciudad.
   Tócalo si quieres: cambiar por dónde van las calles (CALLES), la rotonda (ROT) o las farolas
   Lo carga ciudad.js (al final). Todo con números fijos: no usa rnd() ni pick() y las casas (HOUSES) las crea al final, detrás de todas.
   Paso 2: edificios de fachada a los lados de las calles (EDS). Pendiente: casas que se puedan comprar, terrenos, que salga en el mapa y que los coches del tráfico y las rutas lo usen.
   =============================================================================================== */
'use strict';
(function(){
// ---------- ajustes ----------
const ROT={x:-205,z:140,r0:12,r1:20};       // rotonda: centro, radio de la isleta y radio exterior de la calzada
const SUELO=0xcbbd9f,BORD=0xd9d5cc,ASF=0x3d3d40,ISLA=0x6fae4f;  // empedrado, bordillo, asfalto, césped
const FAROLA=22;                              // metros entre farolas
// calles que salen de la rotonda: [ancho, ángulo de salida (grados, 0 = hacia +x, 90 = hacia +z), control, final]
// salen en línea recta desde el borde de la rotonda (curva de 4 puntos: la salida siempre es recta hacia fuera)
const RADIALES=[
 [10,17,[-120,175],[-10,155]],                // acceso: hasta la calle del borde oeste de la ciudad (z = 155)
 [8,-90,[-215,70],[-250,-2]],                 // norte
 [8,72,[-185,215],[-150,274]],                // sur
 [8,188,[-275,165],[-332,155]],               // oeste: sigue por la carretera que cruza la autopista (sale en z = 155)
 [8,-45,[-150,80],[-100,18]],                 // noreste
 [8,128,[-255,215],[-300,274]]];              // suroeste
// callejones: [ancho, [inicio, control, final]]. Si un extremo queda a menos de 25 m de otra calle, se engancha a ella solo
const CALLES=[
 [6,[[-158,98],[-120,110],[-110,165]]],       // entre noreste y acceso
 [6,[[-213,88],[-275,95],[-298,157]]],        // entre norte y oeste
 [6,[[-221,65],[-262,40],[-328,40]]],         // del norte hacia el oeste
 [6,[[-270,160],[-250,230],[-175,227]]],      // entre oeste y sur
 [6,[[-133,162],[-140,215],[-163,249]]],      // entre acceso y sur
 [6,[[-232,30],[-190,8],[-140,45]]],          // entre norte y noreste
 [6,[[-110,60],[-80,95],[-95,150]]],          // entre noreste y acceso, por el este
 [6,[[-262,238],[-215,262],[-160,256]]],     // entre suroeste y sur, por el sur
 [6,[[-300,50],[-320,95],[-300,150]]],       // entre el callejón del norte y el oeste, por el oeste
 [6,[[-130,50],[-70,40],[-10,47]]],           // hasta la ciudad (calle z = 47)
 [6,[[-88,100],[-50,104],[-10,101]]],         // hasta la ciudad (calle z = 101)
 [6,[[-122,214],[-60,204],[-10,209]]],        // hasta la ciudad (calle z = 209)
 [6,[[-155,262],[-80,270],[-10,263]]]];       // hasta la ciudad (calle z = 263)
// árboles sueltos en las manzanas: [x, z, tamaño, tipo]
const ARB=[[-130,60,1.1,0],[-260,110,1,1],[-120,232,1.15,0],[-292,228,1,2],[-245,22,1.05,1],[-112,98,.95,0],[-300,90,1.1,0],[-215,250,1,1],[-160,40,1,2]];
// ---------- ayudas ----------
const Y=.006; // el suelo va casi a 0 (el del resto del mundo está en 0)
function curva(a,c,b){const n=Math.max(6,Math.ceil((Math.hypot(c[0]-a[0],c[1]-a[1])+Math.hypot(b[0]-c[0],b[1]-c[1]))/3)),L=[];
 for(let i=0;i<=n;i++){const t=i/n,u=1-t;L.push([u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]])}return L}
function cubica(a,b,c,d){const n=Math.max(8,Math.ceil((Math.hypot(b[0]-a[0],b[1]-a[1])+Math.hypot(c[0]-b[0],c[1]-b[1])+Math.hypot(d[0]-c[0],d[1]-c[1]))/3)),L=[];
 for(let i=0;i<=n;i++){const t=i/n,u=1-t;L.push([u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]])}return L}
// distancia de un punto a una calle (su línea central)
const dist=(P,x,z)=>{let b=1e9;for(let i=0;i<P.length-1;i++){const p=P[i],q=P[i+1],dx=q[0]-p[0],dz=q[1]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz||1)));b=Math.min(b,Math.hypot(p[0]+dx*t-x,p[1]+dz*t-z))}return b};
const cerca=(P,x,z)=>{let b=null,bd=1e9;for(let i=0;i<P.length-1;i++){const p=P[i],q=P[i+1],dx=q[0]-p[0],dz=q[1]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz||1))),cx=p[0]+dx*t,cz=p[1]+dz*t,d=Math.hypot(cx-x,cz-z);if(d<bd){bd=d;b=[cx,cz]}}return{p:b,d:bd}};
const nor=(P,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[-dz/l,dx/l]};
// geometrías por material: o = {p:[], i:[]}
const G0=()=>({p:[],i:[]}),quad=(o,v)=>{const b=o.p.length/3;v.forEach(q=>o.p.push(q[0],q[1],q[2]));o.i.push(b,b+1,b+2,b+1,b+3,b+2)};
const tira=(o,P,a0,a1,y,salta)=>{for(let i=0;i<P.length-1;i++){if(salta&&salta(i))continue;const p=P[i],q=P[i+1],n=nor(P,i),m=nor(P,i+1);
 quad(o,[[p[0]+n[0]*a0,y,p[1]+n[1]*a0],[p[0]+n[0]*a1,y,p[1]+n[1]*a1],[q[0]+m[0]*a0,y,q[1]+m[1]*a0],[q[0]+m[0]*a1,y,q[1]+m[1]*a1]])}};
const pared=(o,P,a,y0,y1,salta)=>{for(let i=0;i<P.length-1;i++){if(salta&&salta(i))continue;const p=P[i],q=P[i+1],n=nor(P,i),m=nor(P,i+1);
 quad(o,[[p[0]+n[0]*a,y0,p[1]+n[1]*a],[p[0]+n[0]*a,y1,p[1]+n[1]*a],[q[0]+m[0]*a,y0,q[1]+m[1]*a],[q[0]+m[0]*a,y1,q[1]+m[1]*a]])}};
function malla(o,m,po){if(!o.i.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setIndex(o.i);g.computeVertexNormals();
 if(po){m.polygonOffset=true;m.polygonOffsetFactor=po;m.polygonOffsetUnits=po}const me=new THREE.Mesh(g,m);me.receiveShadow=true;scene.add(me);return me}
const enRot=(x,z,r)=>Math.hypot(x-ROT.x,z-ROT.z)<r;
// ---------- suelo empedrado de todo el barrio ----------
{const g=new THREE.PlaneGeometry(DB.x1-DB.x0,DB.z1-DB.z0);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:SUELO}));
 m.position.set((DB.x0+DB.x1)/2,Y,(DB.z0+DB.z1)/2);m.receiveShadow=true;scene.add(m)}
// ---------- calles: asfalto, bordillo (con su cara de lado) y línea discontinua en las anchas ----------
const Ls=[];
RADIALES.forEach(c=>{const w=c[0],a=c[1]*Math.PI/180,u=[Math.cos(a),Math.sin(a)],S0=[ROT.x+u[0]*(ROT.r1-1.5),ROT.z+u[1]*(ROT.r1-1.5)],S1=[ROT.x+u[0]*(ROT.r1+18),ROT.z+u[1]*(ROT.r1+18)];
 Ls.push({P:cubica(S0,S1,c[2],c[3]),w,u})});
CALLES.forEach(c=>{const w=c[0],q=c[1].map(p=>p.slice());
 [0,2].forEach(k=>{let best=null;Ls.forEach(o=>{const r=cerca(o.P,q[k][0],q[k][1]);if(r.d<25&&(!best||r.d<best.d))best=r});
  if(best){const v=[best.p[0]-q[1][0],best.p[1]-q[1][1]],l=Math.hypot(v[0],v[1])||1;q[k]=[best.p[0]+v[0]/l,best.p[1]+v[1]/l]}}); // se mete 1 m en la otra calle
 Ls.push({P:curva(q[0],q[1],q[2]),w})});
Ls.forEach(L=>{const xs=L.P.map(p=>p[0]),zs=L.P.map(p=>p[1]);L.bb=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)]}); // caja de cada calle (para no medir las que están lejos)
const cercaBB=(o,x,z,m)=>x>o.bb[0]-m&&x<o.bb[1]+m&&z>o.bb[2]-m&&z<o.bb[3]+m;
// ¿ese punto está sobre el asfalto de otra calle (o de la rotonda y su boca)? Ahí no van bordillos ni línea
const tapado=(L,x,z,m)=>enRot(x,z,ROT.r1+(L.u?5:1))||Ls.some(o=>o!==L&&cercaBB(o,x,z,8)&&dist(o.P,x,z)<o.w/2+m);
const A=G0(),B=G0(),W=G0();
Ls.forEach(L=>{const P=L.P,h=L.w/2,mid=(i,off)=>{const n=nor(P,i);return[(P[i][0]+P[i+1][0])/2+n[0]*off,(P[i][1]+P[i+1][1])/2+n[1]*off]};
 tira(A,P,-h,h,.02);
 [[h,h+.35],[-h-.35,-h]].forEach(o=>{const sk=i=>{const m=mid(i,(o[0]+o[1])/2);return tapado(L,m[0],m[1],.25)};tira(B,P,o[0],o[1],.11,sk);
  pared(B,P,o[0]>0?o[0]:o[1],.02,.11,sk)});
 if(L.w>=8)tira(W,P,-.08,.08,.03,i=>{if(i%3)return true;const m=mid(i,0);return tapado(L,m[0],m[1],1)})});
// bocas de la rotonda: el asfalto se ensancha hacia el anillo y el bordillo dobla la esquina
Ls.forEach(L=>{if(!L.u)return;const u=L.u,t=[-u[1],u[0]],h=L.w/2,th=(h+3.5)/ROT.r1,a=Math.atan2(u[1],u[0]),R=ROT.r1,E=R+5;
 [-1,1].forEach(s=>{const rg=[ROT.x+Math.cos(a+s*th)*(R-.5),ROT.z+Math.sin(a+s*th)*(R-.5)],ed=[ROT.x+u[0]*E+t[0]*s*h,ROT.z+u[1]*E+t[1]*s*h],ce=[ROT.x+u[0]*E,ROT.z+u[1]*E],c0=[ROT.x+u[0]*(R-.5),ROT.z+u[1]*(R-.5)];
  quad(A,[[c0[0],.021,c0[1]],[rg[0],.021,rg[1]],[ce[0],.021,ce[1]],[ed[0],.021,ed[1]]]);
  const r2=[ROT.x+Math.cos(a+s*th)*(R+.17),ROT.z+Math.sin(a+s*th)*(R+.17)],e2=[ed[0]+t[0]*s*.17,ed[1]+t[1]*s*.17],cv=[];
  for(let k=0;k<=6;k++){const f=k/6,mx=ROT.x+u[0]*(R+3.2)+t[0]*s*(h+1.4),mz=ROT.z+u[1]*(R+3.2)+t[1]*s*(h+1.4),g=1-f;cv.push([g*g*r2[0]+2*g*f*mx+f*f*e2[0],g*g*r2[1]+2*g*f*mz+f*f*e2[1]])} // esquina redondeada
  tira(B,cv,-.175,.175,.11);pared(B,cv,-.175,.02,.11);pared(B,cv,.175,.02,.11)})});
// bordillo de fuera del anillo, con huecos donde entran las calles
{const C=[];for(let k=0;k<=120;k++){const a=k/120*Math.PI*2;C.push([ROT.x+Math.cos(a)*(ROT.r1+.17),ROT.z+Math.sin(a)*(ROT.r1+.17)])}
 const sk=i=>{const p=C[i],a=Math.atan2(p[1]-ROT.z,p[0]-ROT.x);return Ls.some(L=>L.u&&Math.abs(Math.atan2(Math.sin(a-Math.atan2(L.u[1],L.u[0])),Math.cos(a-Math.atan2(L.u[1],L.u[0]))))<(L.w/2+3.5)/ROT.r1)};
 tira(B,C,-.175,.175,.11,sk);pared(B,C,-.175,.02,.11,sk);pared(B,C,.175,.02,.11,sk)}
const ASFM=Object.assign(new THREE.MeshLambertMaterial({color:ASF,side:THREE.DoubleSide}),{defines:{TX:3}});
malla(A,ASFM,-1);malla(B,new THREE.MeshLambertMaterial({color:BORD,side:THREE.DoubleSide}),-2);malla(W,new THREE.MeshLambertMaterial({color:0xe8e8e8,side:THREE.DoubleSide}),-3);
// ---------- rotonda: calzada en anillo, bordillo, isleta de césped con fuente y árboles ----------
{const ring=new THREE.RingGeometry(ROT.r0,ROT.r1,56);ring.rotateX(-Math.PI/2);const m=new THREE.Mesh(ring,ASFM);m.position.set(ROT.x,.025,ROT.z);scene.add(m);
 const cy=(r,h,y,c,seg)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg||48),mat(c));q.position.set(ROT.x,y+h/2,ROT.z);scene.add(q);return q};
 cy(ROT.r0+.3,.18,0,BORD);cy(ROT.r0,.2,0,ISLA);                          // bordillo y césped de la isleta
 cy(3.4,.55,.2,0xb9b4a8,32);cy(3,.1,.62,0x4aa3d8,32);cy(.5,1.9,.7,0xb9b4a8,16);cy(1.4,.25,2.4,0xb9b4a8,24);cy(1.2,.08,2.6,0x4aa3d8,24); // fuente
 [[7.5,0],[-7.5,0],[0,7.5],[0,-7.5]].forEach((q,i)=>tree(ROT.x+q[0],.2,ROT.z+q[1],.8+i%2*.15,i%2,i));
 const r=ROT.r0*.72;colliders.push({x0:ROT.x-r,x1:ROT.x+r,z0:ROT.z-r,z1:ROT.z+r,y1:3,on:true})}  // la isleta no se puede atravesar (ni a pie ni en coche)
// ---------- solares de las casas del barrio principal: [x, z, hacia dónde mira la puerta (1 = +z, -1 = -z), metros hasta la calle] ----------
// Van en sitios fijos. No cambies el orden ni quites ninguno: las partidas guardan las casas por su número.
const CASAS=[[-101,4,1,2.5],[-195,12,1,1.5],[-321,28,1,1.5],[-273,32,1,2.5],[-41,32,1,2.5],[-91,34,1,1.5],[-193,38,-1,3],[-321,54,-1,3],[-81,58,-1,2],[-33,58,-1,2],[-233,76,1,5.5],[-23,88,1,3.5],[-41,90,1,1.5],[-157,114,-1,7],[-43,116,-1,3],[-243,126,1,3.5],[-321,142,1,2.5],[-137,144,1,2.5],[-243,158,-1,5],[-311,170,-1,1],[-35,174,-1,2],[-57,176,-1,2],[-89,194,1,1.5],[-53,194,1,1.5],[-199,212,1,2.5],[-79,218,-1,2],[-37,220,-1,2],[-213,240,1,2.5],[-39,252,1,2.5],[-111,254,1,1.5],[-57,254,1,1.5],[-219,266,-1,3]];
const RES=CASAS.map(c=>({c:[c[0],c[1]+c[2]*c[3]/2],ex:[1,0],ez:[0,1],W:15.8,D:15.8+c[3]})); // casa + hueco hasta la calle
// ---------- farolas a lo largo de las calles (lado alternado), con su luz de noche (LAMPS, ciudad.js) ----------
const brazo=new THREE.BoxGeometry(.12,.1,.95),cab=new THREE.BoxGeometry(.5,.12,.5),poste=mat(0x3a3f44);
Ls.forEach((L,k)=>{const P=L.P;let d=FAROLA/2,lado=k%2?1:-1;
 for(let i=0;i<P.length-1;i++){const s=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);d+=s;if(d<FAROLA)continue;d=0;lado=-lado;
  const n=nor(P,i),x=P[i][0]+n[0]*lado*(L.w/2+1.2),z=P[i][1]+n[1]*lado*(L.w/2+1.2),dx=-n[0]*lado,dz=-n[1]*lado;
  if(RES.some(e=>Math.abs(x-e.c[0])<e.W/2+.3&&Math.abs(z-e.c[1])<e.D/2+.3)||enRot(x,z,ROT.r1+3)||x<DB.x0+1||x>DB.x1-1||z<DB.z0+1||z>DB.z1-1||Ls.some(o=>o!==L&&cercaBB(o,x,z,8)&&o.P.some(p=>Math.hypot(p[0]-x,p[1]-z)<o.w/2+.8)))continue; // ni en la rotonda ni encima de otra calle
  box(x,0,z,.16,4.3,.16,0x3a3f44,true);
  const a=new THREE.Mesh(brazo,poste);a.position.set(x+dx*.45,4.25,z+dz*.45);a.rotation.y=Math.atan2(dx,dz);scene.add(a);
  const c=new THREE.Mesh(cab,lampMat);c.position.set(x+dx*.9,4.16,z+dz*.9);c.rotation.y=a.rotation.y;scene.add(c);
  LAMPS.push({x:x+dx*.9,y:4.1,z:z+dz*.9});const pm=new THREE.Mesh(poolGeo,poolMat);pm.rotation.x=-Math.PI/2;pm.position.set(x+dx*.9,.05,z+dz*.9);pm.userData.st=1;scene.add(pm)}});
// ---------- edificios de fachada (paso 2): casas de 2 a 4 plantas a los dos lados de cada calle, con la fachada mirando a la calle ----------
// No se puede entrar (son macizos) y no son casas de HOUSES (las que sí lo son están en CASAS). Todo sale de los números fijos de las calles: siempre quedan igual.
const ED_ACERA=2.2,ED_PLANTA=3.2;            // metros de acera entre el bordillo y la fachada, alto de cada planta
const TINTE=[0xffffff,0xffe3bd,0xf6c9ad,0xfff1c2,0xe9efe2]; // tono de la fachada (multiplica la textura): blanco, ocre, terracota, amarillo, verdoso
const TOLDO=[0xb3392f,0x2f7a4a,0x2f5fa8,0xc98a1d];
const hs=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)}; // número fijo entre 0 y 1 (no usa rnd)
const EDS=[],MG={};                           // EDS: edificios puestos {c,ex,ez,W,D}; MG: geometrías unidas por material
const grupo=(k,mk)=>MG[k]||(MG[k]={p:[],uv:[],i:[],mk});
// una caja girada (ex = hacia dónde va su ancho, ez = hacia dónde mira su frente), con la textura en metros (cada ventana = 4 m de ancho y una planta de alto)
function caja(k,mk,cx,cz,y0,W,H,D,ex,ez,ox,oz,tex){const g=new THREE.BoxGeometry(W,H,D),pa=g.attributes.position,ua=g.attributes.uv,o=grupo(k,mk),b=o.p.length/3;
 for(let v=0;v<pa.count;v++){const lx=pa.getX(v)+(ox||0),ly=pa.getY(v)+H/2+y0,lz=pa.getZ(v)+(oz||0);o.p.push(cx+ex[0]*lx+ez[0]*lz,ly,cz+ex[1]*lx+ez[1]*lz);
  const f=v>>2,du=f<2?D:W,dv=f===2||f===3?D:H;o.uv.push(tex?ua.getX(v)*du/4:ua.getX(v),tex?ua.getY(v)*dv/ED_PLANTA:ua.getY(v))}
 const ix=g.index.array;for(let q=0;q<ix.length;q++)o.i.push(b+ix[q]);g.dispose()}
// triángulos sueltos (tejados)
function tri(k,mk,P){const o=grupo(k,mk);P.forEach(q=>{o.i.push(o.p.length/3);o.p.push(q[0],q[1],q[2]);o.uv.push(0,0)})}
// ¿cabe un edificio aquí? (25 puntos de su planta: dentro del barrio, lejos de las calles, la rotonda y los demás edificios)
const dentroEd=(e,x,z,m)=>{const dx=x-e.c[0],dz=z-e.c[1],a=dx*e.ex[0]+dz*e.ex[1],b=dx*e.ez[0]+dz*e.ez[1];return Math.abs(a)<e.W/2+m&&Math.abs(b)<e.D/2+m};
function cabe(e){const cer=EDS.filter(o=>Math.abs(o.c[0]-e.c[0])<30&&Math.abs(o.c[1]-e.c[1])<30);for(let a=-.5;a<=.5;a+=.25)for(let b=-.5;b<=.5;b+=.5){const x=e.c[0]+e.ex[0]*a*e.W+e.ez[0]*b*e.D,z=e.c[1]+e.ex[1]*a*e.W+e.ez[1]*b*e.D;
  if(x<DB.x0+1.5||x>DB.x1-1.5||z<DB.z0+1.5||z>DB.z1-1.5||enRot(x,z,ROT.r1+5))return false;
  if(Ls.some(o=>cercaBB(o,x,z,10)&&dist(o.P,x,z)<o.w/2+.35+ED_ACERA-.05))return false; // bb: caja de la calle (para no medir las que están lejos)
  if(RES.some(o=>dentroEd(o,x,z,.05))||cer.some(o=>dentroEd(o,x,z,.05)))return false}
 if(RES.some(o=>Math.hypot(o.c[0]-e.c[0],o.c[1]-e.c[1])<30&&[[0,0],[.5,.5],[-.5,.5],[.5,-.5],[-.5,-.5],[0,.5],[0,-.5],[.5,0],[-.5,0]].some(q=>dentroEd(e,o.c[0]+q[0]*o.W,o.c[1]+q[1]*o.D,.05))))return false;
 return !cer.some(o=>[[0,0],[.5,.5],[-.5,.5],[.5,-.5],[-.5,-.5]].some(q=>dentroEd(e,o.c[0]+o.ex[0]*q[0]*o.W+o.ez[0]*q[1]*o.D,o.c[1]+o.ex[1]*q[0]*o.W+o.ez[1]*q[1]*o.D,.05)))}
// recorrer cada calle por los dos lados poniendo solares de 8 a 13 m
Ls.forEach((L,li)=>{const P=L.P,cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const tot=cum[cum.length-1];
 const at=d=>{let i=1;while(i<P.length-1&&cum[i]<d)i++;const f=(d-cum[i-1])/((cum[i]-cum[i-1])||1),a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return{x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f,t:[(b[0]-a[0])/l,(b[1]-a[1])/l]}};
 [-1,1].forEach(s=>{let d=3,n=0;while(d<tot-3){const h1=hs(li*31+s,n),Lw=8+h1*5;if(d+Lw>tot-1)break;const q=at(d+Lw/2),nn=[-q.t[1],q.t[0]],ez=[-nn[0]*s,-nn[1]*s],ex=[ez[1],-ez[0]],sb=L.w/2+.35+ED_ACERA;
   for(const [fw,fd] of[[1,1],[.72,1],[1,.7],[.6,.65]]){const W=(Lw-.2)*fw,D=(9+hs(li,n*7+s)*4)*fd,e={c:[q.x-ez[0]*(sb+D/2),q.z-ez[1]*(sb+D/2)],ex,ez,W,D,k:li*1000+n*2+(s>0?1:0)};
    if(cabe(e)){EDS.push(e);break}}
   d+=Lw;n++}})});
// dibujar cada edificio
EDS.forEach(e=>{const r=hs(e.k,1),pl=2+Math.floor(hs(e.k,2)*3),H=pl*ED_PLANTA+.4,tk=Math.floor(hs(e.k,3)*TEX.length),tn=Math.floor(hs(e.k,4)*TINTE.length),[cx,cz]=e.c,{ex,ez,W,D}=e,F=D/2;
 caja('f'+tk+'_'+tn,()=>new THREE.MeshLambertMaterial({map:TEX[tk],color:TINTE[tn]}),cx,cz,0,W,H,D,ex,ez,0,0,true); // cuerpo con ventanas
 caja('zocalo',()=>new THREE.MeshLambertMaterial({color:0x8a7d6b}),cx,cz,0,W+.06,.9,D+.06,ex,ez);                  // zócalo de piedra
 caja('cornisa',()=>new THREE.MeshLambertMaterial({color:0xe8e0cc}),cx,cz,H-.25,W+.3,.25,D+.3,ex,ez);              // cornisa
 // tejado a dos aguas: la cumbrera va a lo largo de la calle; los hastiales (triángulos de los lados) del color de la cornisa
 const rh=1.3+hs(e.k,5)*1.1,ov=.35,Y0=H,Y1=H+rh,L=(lx,ly,lz)=>[cx+ex[0]*lx+ez[0]*lz,ly,cz+ex[1]*lx+ez[1]*lz],w2=W/2+ov,d2=F+ov;
 const teja=()=>new THREE.MeshLambertMaterial({color:0xa4532f,side:THREE.DoubleSide}),hast=()=>new THREE.MeshLambertMaterial({color:0xd9cdb5,side:THREE.DoubleSide});
 tri('teja',teja,[L(-w2,Y0,d2),L(w2,Y0,d2),L(-w2,Y1,0),L(w2,Y0,d2),L(w2,Y1,0),L(-w2,Y1,0)]);
 tri('teja',teja,[L(-w2,Y0,-d2),L(-w2,Y1,0),L(w2,Y0,-d2),L(w2,Y0,-d2),L(-w2,Y1,0),L(w2,Y1,0)]);
 [-1,1].forEach(q=>tri('hast',hast,[L(q*W/2,Y0,F),L(q*W/2,Y0,-F),L(q*W/2,Y1-ov*rh/d2,0)]));
 // planta baja: tienda con escaparate y toldo, o puerta de casa
 if(r<.38){caja('vitr',()=>new THREE.MeshLambertMaterial({color:0x2a3a48}),cx,cz,.35,W*.7,2.1,.06,ex,ez,0,F+.03);
  caja('toldo'+(e.k%TOLDO.length),()=>new THREE.MeshLambertMaterial({color:TOLDO[e.k%TOLDO.length]}),cx,cz,2.65,W*.78,.12,1.3,ex,ez,0,F+.65)}
 else caja('puerta',()=>new THREE.MeshLambertMaterial({color:0x5a3a22}),cx,cz,0,1.1,2.3,.08,ex,ez,(hs(e.k,6)-.5)*(W-2),F+.04);
 // balcones en las plantas de arriba
 for(let f=1;f<pl;f++)if(hs(e.k,10+f)<.6){const bw=Math.min(W*.6,4.5);caja('cornisa',null,cx,cz,f*ED_PLANTA,bw,.12,.8,ex,ez,0,F+.4);caja('balcon',()=>new THREE.MeshLambertMaterial({color:0x2c3036}),cx,cz,f*ED_PLANTA+.12,bw,.9,.05,ex,ez,0,F+.78)}
 // colisión: casillas de unos 2 m por el borde de la planta (cajas rectas, un poco más grandes si el edificio está girado)
 const nx=Math.max(1,Math.round(W/2)),nz=Math.max(1,Math.round(D/2));
 for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){if(a&&b&&a<nx-1&&b<nz-1)continue;const lx=-W/2+(a+.5)*W/nx,lz=-F+(b+.5)*D/nz,hx=W/nx/2,hz=D/nz/2,x=cx+ex[0]*lx+ez[0]*lz,z=cz+ex[1]*lx+ez[1]*lz,
  rx=Math.abs(ex[0])*hx+Math.abs(ez[0])*hz,rz=Math.abs(ex[1])*hx+Math.abs(ez[1])*hz;colliders.push({x0:x-rx,x1:x+rx,z0:z-rz,z1:z+rz,y0:0,y1:H,on:true})}});
Object.values(MG).forEach(o=>{if(!o.i.length||!o.mk)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.uv,2));g.setIndex(o.i);g.computeVertexNormals();
 const m=new THREE.Mesh(g,o.mk());m.castShadow=m.receiveShadow=true;scene.add(m)});
// ---------- árboles en las manzanas (los que caen encima de una calle no se ponen) ----------
ARB.forEach((a,i)=>{if(Ls.some(o=>o.P.some(p=>Math.hypot(p[0]-a[0],p[1]-a[1])<o.w/2+3))||enRot(a[0],a[1],ROT.r1+3)||EDS.concat(RES).some(e=>dentroEd(e,a[0],a[1],1.5)))return;
 tree(a[0],0,a[1],a[2],a[3],i%3);colliders.push({x0:a[0]-.3,x1:a[0]+.3,z0:a[1]-.3,z1:a[1]+.3,y1:3,on:true})});
// ---------- las casas de verdad (house() de edificios.js): se puede entrar y comprarlas. La semilla se guarda y se restaura ----------
{const sd0=seed;CASAS.forEach((c,i)=>{seed=5000+i*7919;house(c[0],c[1],c[2])});seed=sd0}
window.BARRIO={ROT,CALLES:Ls,EDIFICIOS:EDS}; // para los pasos siguientes (edificios, mapa, coches)
})();
