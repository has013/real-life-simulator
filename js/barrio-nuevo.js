/* ===============================================================================================
   FICHA · barrio-nuevo.js
   Qué hay:          el barrio nuevo al oeste de la ciudad (casco antiguo, paso 1): suelo empedrado, calles curvas con bordillo
                     y línea central, una rotonda con fuente en el centro, farolas y algunos árboles. La zona es DB (mundo-base.js),
                     donde el suelo es llano, pegada al borde oeste de la ciudad y dentro del anillo de la autopista; sus calles llegan a las calles de la ciudad.
   Tócalo si quieres: cambiar por dónde van las calles (CALLES), la rotonda (ROT) o las farolas
   Aceras: 2 m a cada lado de todas las calles (ACERA, malla AV); las casas y pisos ya están apartados para que quepan.
   Lo carga ciudad.js (al final). Todo con números fijos: no usa rnd() ni pick() y las casas (HOUSES) las crea al final, detrás de todas.
   Paso 2: casas (CASAS) y, en NUEVAS, más casas y bloques de pisos de verdad (house() y apt() de edificios.js), en sitios fijos junto a las calles. Ya no hay edificios macizos.
   Unión con la ciudad: las calles que llegan a la ciudad acaban rectas, con el asfalto y la raya amarilla de la ciudad, y se abren en una boca con bordillo redondeado (UNION).
   Pendiente: terrenos, que salga en el mapa y que los coches del tráfico y las rutas lo usen.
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
const ARB=[[-130,60,1.1,0],[-260,110,1,1],[-292,228,1,2],[-245,22,1.05,1],[-112,98,.95,0],[-300,90,1.1,0],[-215,250,1,1],[-160,40,1,2]];
// ---------- solares de las casas del barrio principal: [x, z, hacia dónde mira la puerta (1 = +z, -1 = -z), metros hasta la calle] ----------
// Van en sitios fijos. No cambies el orden ni quites ninguno: las partidas guardan las casas por su número.
const CASAS=[[-100.9,3.7,1,2.5],[-195,10.1,1,1.5],[-321,26.4,1,1.5],[-272.7,30.1,1,2.5],[-39.6,32,1,2.5],[-88.9,31.9,1,1.5],[-192.7,39.5,-1,3],[-321,54,-1,3],[-77.4,59.5,-1,2],[-33.1,60.2,-1,2],[-233.6,76.2,1,5.5],[-23.5,87.4,1,3.5],[-41,87.9,1,1.5],[-157.1,114.5,-1,7],[-43,116,-1,3],[-243.5,124,1,3.5],[-320.8,140.9,1,2.5],[-136.6,142.1,1,2.5],[-242.5,159.2,-1,5],[-311.3,171.6,-1,1],[-35,174,-1,2],[-55.2,176.3,-1,2],[-90,193.7,1,1.5],[-52.9,193.4,1,1.5],[-200.2,209.6,1,2.5],[-81.7,219.7,-1,2],[-37,222.1,-1,2],[-212.5,238,1,2.5],[-39.8,251.2,1,2.5],[-109.6,253.5,1,1.5],[-59.9,253.5,1,1.5],[-219.3,267.5,-1,3]];
// ---------- más edificios de verdad: [x, z, hacia dónde mira la entrada, metros hasta la calle, tipo: 'h' casa, 'a' bloque de pisos, 't' torre de pisos] ----------
// Sitios fijos, sacados con un cálculo aparte (caben sin tocar calles, rotonda ni otros edificios). Van DETRÁS de CASAS: no cambies el orden ni quites ninguno, porque las partidas guardan los edificios por su número.
const NUEVAS=[[-304,22,1,7,'h'],[-224,9,1,5.5,'h'],[-195.9,241,1,3,'a'],[-177,10,1,5.5,'h'],[-144.1,249.1,1,3,'h'],[-131.4,220.8,-1,1.5,'h'],[-127.5,246,1,7,'h'],[-123.4,192.5,1,3.5,'h'],[-114.8,220,-1,2,'a'],[-106.8,177.1,-1,1.5,'h'],[-98.2,220,-1,2,'h'],[-93.1,248,1,6.5,'t'],[-84,83,1,7,'h'],[-78.1,116,-1,1.5,'h'],[-78,142,1,6.5,'a'],[-76.5,248,1,6.5,'h'],[-72.6,26,1,7,'h'],[-71.6,193.6,1,1.5,'h'],[-67,84,1,6.5,'h'],[-60.8,59.5,-1,1.5,'h'],[-61.5,116.1,-1,1.5,'a'],[-61.4,141,1,7,'h'],[-65.1,220.5,-1,2,'h'],[-44.8,139,1,7,'t'],[-36,191,1,4,'h'],[-28,137,1,7,'a'],[-26,116,-1,2,'h'],[-23.5,27,1,6.5,'h'],
 // bloques de pisos que rellenan huecos (añadidos al final)
 [-71.8,177.8,-1,.5,'a'],[-89.7,177.9,-1,.5,'t'],[-106.8,192.9,1,.5,'a'],[-56,31.5,1,.5,'a'],[-294.6,171.5,-1,.5,'a'],[-23.5,249.9,1,.5,'a'],[-94,61,-1,1,'t'],[-209.3,38.8,-1,1.5,'a'],[-288.2,57.5,-1,1,'a'],[-210.3,175.5,-1,4,'t'],
 // 10 bloques más
 [-153.3,173.4,-1,1,'a'],[-253.7,34,1,1,'a'],[-228.5,107.2,-1,1,'a'],[-172.5,132,1,1,'a'],[-259.6,255.4,-1,1,'a'],[-221.5,199.6,1,1,'a'],[-135.5,89.7,1,1,'a'],[-175.9,82.2,1,1,'a'],[-162.3,212.5,1,1,'a'],[-292,75,-1,1,'a']];
// casas que rellenan el resto de huecos. Se crean al terminar de cargar el juego, para que no cambien los números de los pisos
const MAS=[
 [-269.2,61.7,-1,1,'h'],[-264,131.2,1,1,'h'],[-240.4,262.3,-1,1,'h'],[-179.2,166.8,-1,1,'h'],[-244.1,226.9,1,1,'h'],[-174.4,45.9,-1,1,'h'],[-156.5,19.5,1,1,'h'],[-262.1,87,1,1,'h'],[-155.6,56,-1,1,'h'],[-137.5,28.2,1,1,'h'],[-280.7,100.2,1,1,'h'],[-191.6,100.3,1,1,'h'],[-304.5,250.5,1,1,'h'],[-291.1,232.2,1,1,'h'],[-277.1,212.3,1,1,'h'],[-118.9,83.8,-1,1,'h'],[-117.1,106.3,1,1,'h'],[-272.2,193.7,-1,1,'h'],[-120,10,1,1,'h'],[-105.9,124,1,1,'h'],[-285,13,1,1,'h'],[-311,189,-1,1,'h'],[-173.7,183.9,-1,1,'h'],[-55,13,1,1,'h'],[-321.5,70.7,-1,1,'h'],[-321,123,1,1,'h'],[-292,189,-1,1,'h'],[-195,57,-1,1,'h'],[-154.5,190.6,-1,1,'h'],[-266,13,1,1,'h'],[-174,64,-1,1,'h'],[-36,8,1,1,'h'],[-321,3,1,1,'h'],[-74,7,1,1,'h'],[-195.5,83.6,1,1,'h'],[-311,208,-1,1,'h'],[-321.5,91.9,-1,1,'h'],[-311,227,-1,1,'h']];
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
// ---------- unión con la ciudad: las calles que llegan a la ciudad acaban rectas y alineadas con su calle (z = 47, 101, 155, 209, 263) ----------
// Entre x=-76 y x=-40 la calle se va enderezando poco a poco (ssm) y desde x=-40 va recta por el centro de la calle de la ciudad. L.ciu = z de esa calle.
const UNION={x0:-76,x1:-40,boca:-22}; // empieza a enderezarse, ya va recta, empieza la boca (se ensancha hasta x=-14, borde de la ciudad)
// Donde había casas que estorbaban, el tramo recto va un poco separado (DZ, m) del centro de la calle de la ciudad, y en la boca vuelve al centro.
// La de z=263 no cabe recta (casas muy cerca): se queda como estaba y solo llega al centro en la boca.
const DZ={47:-.5,101:.5,155:0,209:-.5};
Ls.forEach(L=>{const e=L.P[L.P.length-1];if(e[0]<-12)return;const z0=[47,101,155,209,263].reduce((a,b)=>Math.abs(b-e[1])<Math.abs(a-e[1])?b:a);L.ciu=z0;
 const hacer=zt=>L.P.map(p=>{if(p[0]<=UNION.x0)return p;const z=p[1]+(zt-p[1])*ssm(UNION.x0,UNION.x1,p[0]);return[p[0],z+(z0-z)*ssm(UNION.boca-8,DB.x1-2,p[0])]});
 const best=z0 in DZ?hacer(z0+DZ[z0]):null;
 if(best)best.forEach((p,i)=>{L.P[i][1]=p[1]});L.P[L.P.length-1][1]=z0});
Ls.forEach(L=>{const xs=L.P.map(p=>p[0]),zs=L.P.map(p=>p[1]);L.bb=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)]}); // caja de cada calle (para no medir las que están lejos)
const cercaBB=(o,x,z,m)=>x>o.bb[0]-m&&x<o.bb[1]+m&&z>o.bb[2]-m&&z<o.bb[3]+m;
// ¿ese punto está sobre el asfalto de otra calle (o de la rotonda y su boca)? Ahí no van bordillos ni línea
const tapado=(L,x,z,m)=>enRot(x,z,ROT.r1+(L.u?5:1))||Ls.some(o=>o!==L&&cercaBB(o,x,z,8)&&dist(o.P,x,z)<o.w/2+m);
// ---------- aceras: ACERA m a cada lado de las calles (y alrededor de la rotonda) ----------
// Para que quepan, las casas y los pisos de CASAS/NUEVAS/MAS ya están apartados de las calles (se calculó una vez; MED = media anchura de un edificio).
// Siguen en el mismo orden (las partidas guardan los edificios por su número). Si mueves una calle, deja ACERA+0,5 m entre la calle y la casa.
const ACERA=2,GA=.11,MED=8,TODOS=CASAS.concat(NUEVAS,MAS),POS=TODOS.map(c=>[c[0],c[1]]),
 TDB=[[-158,3,20,16],[-58,237,20,16],[-140,5,16,20],[-252,68.5,16,20],[-156,133,16,20],[-294,208,16,20],[-321,246,16,20],[-304,3,16,16],[-205,192,16,16],[-111,237,16,16],[-321,264,16,16]]; // terrenos 41-51 (isla-grande-metro.js): x, z, ancho, fondo
// ¿ese punto cae dentro de un edificio o de un terreno? (ahí no va acera)
const ocupado=(x,z)=>POS.some(p=>Math.abs(x-p[0])<MED&&Math.abs(z-p[1])<MED)||TDB.some(q=>Math.abs(x-q[0])<q[2]/2&&Math.abs(z-q[1])<q[3]/2);
const A=G0(),B=G0(),W=G0(),AC=G0(),AM=G0(),AV=G0(); // AV: aceras // AC: asfalto de la ciudad (tramo recto de las uniones) · AM: raya amarilla
Ls.forEach(L=>{const P=L.P,h=L.w/2,mid=(i,off)=>{const n=nor(P,i);return[(P[i][0]+P[i+1][0])/2+n[0]*off,(P[i][1]+P[i+1][1])/2+n[1]*off]};
 tira(A,P,-h,h,.02);
 [[h,h+.35],[-h-.35,-h]].forEach(o=>{const sk=i=>{const m=mid(i,(o[0]+o[1])/2);return tapado(L,m[0],m[1],.25)||(L.ciu&&m[0]>UNION.boca)};tira(B,P,o[0],o[1],.11,sk);
  pared(B,P,o[0]>0?o[0]:o[1],.02,.11,sk)});
 if(L.w>=8)tira(W,P,-.08,.08,.03,i=>{if(i%3)return true;const m=mid(i,0);return tapado(L,m[0],m[1],1)||(L.ciu&&m[0]>UNION.x1)});
 [[h+.35,h+.35+ACERA],[-h-.35-ACERA,-h-.35]].forEach(o=>{const c=(o[0]+o[1])/2,ex=o[0]>0?o[1]:o[0];
  const s=Math.sign(ex),en=(i,a)=>{const e=mid(i,a);return ocupado(e[0],e[1])}, // ¿el borde de fuera de la acera se mete en una casa?
  no=i=>{const m=mid(i,c),e=mid(i,ex);return tapado(L,m[0],m[1],.3)||tapado(L,e[0],e[1],.1)||(L.ciu&&m[0]>UNION.boca)||m[0]<DB.x0+.5||m[0]>DB.x1-1||m[1]<DB.z0+.5||m[1]>DB.z1-.5},
  sk=i=>no(i)||en(i,ex-s*.2),         // acera entera
  sk2=i=>no(i)||!sk(i)||en(i,o[0]>0?h+1.1:-h-1.1), e2=s*(h+1.35); // donde no cabe entera (pocas casas muy justas): acera de 1 m
  tira(AV,P,o[0],o[1],GA,sk);pared(AV,P,ex,Y,GA,sk);
  tira(AV,P,o[0]>0?o[0]:e2,o[0]>0?e2:o[1],GA,sk2);pared(AV,P,e2,Y,GA,sk2)});
 if(L.ciu){const fuera=i=>mid(i,0)[0]<UNION.x1-2;tira(AC,P,-h,h,.024,fuera);tira(AM,P,-.12,.12,.032,fuera)}}); // tramo recto: asfalto y raya amarilla como en la ciudad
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
 tira(B,C,-.175,.175,.11,sk);pared(B,C,-.175,.02,.11,sk);pared(B,C,.175,.02,.11,sk);
 const CA=C.map(p=>[ROT.x+(p[0]-ROT.x)*(ROT.r1+.35+ACERA/2)/(ROT.r1+.17),ROT.z+(p[1]-ROT.z)*(ROT.r1+.35+ACERA/2)/(ROT.r1+.17)]),ska=i=>sk(i)||ocupado(CA[i][0],CA[i][1]);
 tira(AV,CA,-ACERA/2,ACERA/2,GA,ska);pared(AV,CA,ACERA/2,Y,GA,ska)} // acera alrededor de la rotonda
const ASFM=Object.assign(new THREE.MeshLambertMaterial({color:ASF,side:THREE.DoubleSide}),{defines:{TX:3}});
const ACM=Object.assign(new THREE.MeshLambertMaterial({color:ASF,side:THREE.DoubleSide}),{defines:{TX:1}}),AMM=new THREE.MeshLambertMaterial({color:0xe0c030,side:THREE.DoubleSide}),BORM=new THREE.MeshLambertMaterial({color:BORD,side:THREE.DoubleSide});
malla(A,ASFM,-1);malla(AV,new THREE.MeshLambertMaterial({color:0xb9b6ad,side:THREE.DoubleSide}),-2.5);malla(AC,ACM,-1.5);malla(AM,AMM,-3);malla(B,BORM,-2);malla(W,new THREE.MeshLambertMaterial({color:0xe8e8e8,side:THREE.DoubleSide}),-3);
// ---------- rotonda: calzada en anillo, bordillo, isleta de césped con fuente y árboles ----------
{const ring=new THREE.RingGeometry(ROT.r0,ROT.r1,56);ring.rotateX(-Math.PI/2);const m=new THREE.Mesh(ring,ASFM);m.position.set(ROT.x,.025,ROT.z);scene.add(m);
 const cy=(r,h,y,c,seg)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg||48),mat(c));q.position.set(ROT.x,y+h/2,ROT.z);scene.add(q);return q};
 cy(ROT.r0+.3,.18,0,BORD);cy(ROT.r0,.2,0,ISLA);                          // bordillo y césped de la isleta
 cy(3.4,.55,.2,0xb9b4a8,32);cy(3,.1,.62,0x4aa3d8,32);cy(.5,1.9,.7,0xb9b4a8,16);cy(1.4,.25,2.4,0xb9b4a8,24);cy(1.2,.08,2.6,0x4aa3d8,24); // fuente
 [[7.5,0],[-7.5,0],[0,7.5],[0,-7.5]].forEach((q,i)=>tree(ROT.x+q[0],.2,ROT.z+q[1],.8+i%2*.15,i%2,i));
 const r=ROT.r0*.72;colliders.push({x0:ROT.x-r,x1:ROT.x+r,z0:ROT.z-r,z1:ROT.z+r,y1:3,on:true})}  // la isleta no se puede atravesar (ni a pie ni en coche)
const RES=POS.map(p=>({c:[p[0],p[1]],ex:[1,0],ez:[0,1],W:2*MED,D:2*MED})); // sitio de cada edificio (ya apartado de las calles)
const dentroEd=(e,x,z,m)=>{const dx=x-e.c[0],dz=z-e.c[1],a=dx*e.ex[0]+dz*e.ex[1],b=dx*e.ez[0]+dz*e.ez[1];return Math.abs(a)<e.W/2+m&&Math.abs(b)<e.D/2+m}; // ¿el punto cae dentro de ese solar?
// bocas de las uniones con la ciudad: de x=-22 a x=-14 la calle se abre hasta 7 m a cada lado (o lo que dejen las casas: HB = media anchura a cada lado)
// con el bordillo en curva, como una esquina de la ciudad. La acera (1 m) del borde de la ciudad (x -15 a -14) deja un hueco en cada boca.
const HUECOS=[],AC2=G0(),B2=G0(),AM2=G0();
Ls.forEach(L=>{if(!L.ciu)return;const z0=L.ciu,h=L.w/2,xb=UNION.boca,xc=DB.x1,
  libre=s=>{let m=7;POS.forEach(c=>{if(c[0]+MED<xb-1||c[0]-MED>xc)return;const d=s>0?(c[1]-MED)-z0:z0-(c[1]+MED);if(d>-1)m=Math.min(m,d-.4)});return Math.max(h,m)};
 const HB=[libre(-1),libre(1)];HUECOS.push([z0-HB[0]-.4,z0+HB[1]+.4]);
 [-1,1].forEach((s,k)=>{const H=HB[k],cv=[];for(let j=0;j<=8;j++){const f=j/8,g=1-f,cx=xc-1.5,cz=z0+s*h;cv.push([g*g*xb+2*g*f*cx+f*f*xc,z0+s*(g*g*h+2*g*f*h+f*f*H)])} // curva del bordillo
  for(let j=0;j<cv.length-1;j++){const a=cv[j],b=cv[j+1];quad(AC2,[[a[0],.024,z0],[a[0],.024,a[1]],[b[0],.024,z0],[b[0],.024,b[1]]])}
  const cb=cv.map(p=>[p[0],p[1]+s*.17]);tira(B2,cb,-.175,.175,.11);pared(B2,cb,-.175,.02,.11);pared(B2,cb,.175,.02,.11)});
 const y=[[xb,.032,z0-.12],[xc+.5,.032,z0-.12],[xb,.032,z0+.12],[xc+.5,.032,z0+.12]];quad(AM2,[y[0],y[2],y[1],y[3]])}); // la raya amarilla llega hasta la ciudad
{HUECOS.sort((a,b)=>a[0]-b[0]);let z=DB.z0;const acera=(a,b)=>{if(b-a<.5)return;box(DB.x1-.5,0,(a+b)/2,1,G,b-a,0xb9b6ad,false);box(DB.x1-.08,0,(a+b)/2,.16,G+.03,b-a,BORD,false)};
 HUECOS.forEach(q=>{acera(z,q[0]);z=q[1]});acera(z,DB.z1)}
malla(AC2,ACM,-1.5);malla(B2,BORM,-2);malla(AM2,AMM,-3);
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
// ---------- árboles en las manzanas (los que caen encima de una calle no se ponen) ----------
ARB.forEach((a,i)=>{if(Ls.some(o=>o.P.some(p=>Math.hypot(p[0]-a[0],p[1]-a[1])<o.w/2+3))||enRot(a[0],a[1],ROT.r1+3)||RES.some(e=>dentroEd(e,a[0],a[1],1.5)))return;
 tree(a[0],0,a[1],a[2],a[3],i%3);colliders.push({x0:a[0]-.3,x1:a[0]+.3,z0:a[1]-.3,z1:a[1]+.3,y1:3,on:true})});
// ---------- los edificios de verdad (house() y apt() de edificios.js): se puede entrar y comprarlos. La semilla se guarda y se restaura ----------
{const sd0=seed,nC=CASAS.length,nN=NUEVAS.length;CASAS.forEach((c,i)=>{seed=5000+i*7919;house(POS[i][0],POS[i][1],c[2])});
 NUEVAS.forEach((c,i)=>{seed=5000+(nC+i)*7919;const p=POS[nC+i];if(c[4]==='h')house(p[0],p[1],c[2]);else apt(p[0],p[1],c[2],c[4]==='t')});seed=sd0}
// las casas de MAS van las últimas: detrás de todas las casas y de los pisos ya registrados
const masCasas=()=>{const sd0=seed,n0=CASAS.length+NUEVAS.length;MAS.forEach((c,i)=>{seed=9000+i*7919;house(POS[n0+i][0],POS[n0+i][1],c[2])});seed=sd0};
if(document.readyState==='complete')masCasas();else addEventListener('load',masCasas);
window.BARRIO={ROT,CALLES:Ls,EDIFICIOS:RES}; // para los pasos siguientes (edificios, mapa, coches)
})();
