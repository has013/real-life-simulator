/* ===============================================================================================
   FICHA · pisos.js
   Qué hay:          El interior de los bloques de pisos. apt() (edificios.js) dibuja solo el exterior y llama a pisosInt():
                     planta baja = portal (escalera, ascensor, buzones); cada planta de arriba = recibidor central con escalera y
                     ascensor al fondo + Piso A (izquierda) y Piso B (derecha), de unos 78 m² con salón, cocina, baño y dormitorio.
   Tócalo si quieres: cambiar la distribución, los muebles, la escalera o el ascensor de los bloques de pisos.
   Se carga después de muebles.js y antes de ciudad.js (apt() se ejecuta al construir el mapa). No usa rnd(), pick() ni Math.random().
   =============================================================================================== */
'use strict';
// Medidas (en metros) en coordenadas del bloque: u = ancho (derecha positiva al entrar), v = fondo (la fachada con la entrada es v=+7.8).
// Mundo: x = px + fz*u ; z = pz + fz*v  (así el Piso A queda siempre a la izquierda al entrar, mire el bloque hacia donde mire).
const PIS={UH:2.5,   // los tabiques del recibidor están en u=±2.5 (grosor .15)
 UI:2.425,           // cara interior de esos tabiques
 UW:7.6,VF:7.8,      // cara interior de los muros exteriores (ancho y fondo)
 S0:-4,S1:3.8,       // hueco de la escalera: de v=-4 (fondo) a v=3.8 (portal), u de -2.425 a -.075
 DV:5,DW:1,          // puertas de los pisos: centro en v=5, 1 m de ancho
 CA:1.1};            // ancho del pasillo dentro de cada piso
const PIS_TX={};     // texturas de los carteles de las puertas (una por texto)
function pisosInt(px,pz,fz,fl,H){
 const X=u=>px+fz*u,Z=v=>pz+fz*v,wc=0xf2efe8,lc=0xcfc8bc,
  Bu=(u,y,v,su,sy,sv,c,s)=>box(X(u),y,Z(v),su,sy,sv,c,s),
  R=(u0,u1,v0,v1)=>({u0,u1,v0,v1}),
  // resta un hueco h a un rectángulo r y devuelve los trozos que quedan
  sub=(r,h)=>{if(h.u1<=r.u0||h.u0>=r.u1||h.v1<=r.v0||h.v0>=r.v1)return[r];const o=[],a=Math.max(r.u0,h.u0),b=Math.min(r.u1,h.u1);
   if(h.u0>r.u0)o.push(R(r.u0,h.u0,r.v0,r.v1));if(h.u1<r.u1)o.push(R(h.u1,r.u1,r.v0,r.v1));
   if(h.v0>r.v0)o.push(R(a,b,r.v0,h.v0));if(h.v1<r.v1)o.push(R(a,b,h.v1,r.v1));return o},
  SE=R(-2.425,-.075,PIS.S0,PIS.S1),               // hueco de la escalera
  EE=R(.35,2.25,-7.65,-5.75);                       // hueco del ascensor (cabina)
 // ---- suelos de cada planta (con hueco de escalera y de ascensor). m=fl es el techo de la última planta, sin huecos ----
 const lo=[R(-PIS.UW,-PIS.UI,-PIS.VF,PIS.VF),R(PIS.UI,PIS.UW,-PIS.VF,PIS.VF)];
 sub(R(-PIS.UI,PIS.UI,-PIS.VF,PIS.VF),SE).forEach(r=>sub(r,EE).forEach(q=>lo.push(q)));
 for(let m=1;m<=fl;m++){
  if(m===fl){Bu(0,3*m-.3,0,2*PIS.UW,.3,2*PIS.VF,lc,false);continue}
  lo.forEach(r=>{const x0=Math.min(X(r.u0),X(r.u1)),x1=Math.max(X(r.u0),X(r.u1)),z0=Math.min(Z(r.v0),Z(r.v1)),z1=Math.max(Z(r.v0),Z(r.v1));
   box((x0+x1)/2,3*m-.3,(z0+z1)/2,x1-x0,.3,z1-z0,lc,false);FLOORS.push({x0,x1,z0,z1,y:3*m})})}
 // ---- escalera: un tabique alto a un lado y tramos en zigzag (el planta baja sube hacia el fondo, el siguiente baja hacia el portal...) ----
 const sx=Math.min(X(-2.425),X(-.075)),sX=Math.max(X(-2.425),X(-.075)),sz=Math.min(Z(PIS.S0),Z(PIS.S1)),sZ=Math.max(Z(PIS.S0),Z(PIS.S1)),
  run=PIS.S1-PIS.S0,a=Math.atan2(3,run);
 Bu(0,G,(PIS.S0+PIS.S1)/2,.15,H,run,0xd8d4cc,true);
 Bu(-PIS.UH,G,(PIS.S0+PIS.S1)/2,.15,3-G,run,wc,true);   // en la planta baja no hay tabique del Piso A: este muro cierra el lado oeste de la escalera (las plantas de arriba ya lo tienen)
 for(let k=0;k<fl-1;k++){const up=(k%2?1:-1)*fz,r=Bu(-1.25,0,(PIS.S0+PIS.S1)/2,2.35,.25,Math.hypot(run,3),0x8a8a90,false);
  r.position.y=3*k+1.5-.125;r.rotation.x=up>0?-a:a;RAMPS.push({x0:sx,x1:sX,z0:sz,z1:sZ,y0:3*k,up})}
 // ---- ascensor: al fondo del recibidor, con la puerta mirando al portal ----
 addElev(px,pz,fl,{e0:Math.min(X(EE.u0),X(EE.u1)),e1:Math.max(X(EE.u0),X(EE.u1)),z0:Math.min(Z(EE.v0),Z(EE.v1)),z1:Math.max(Z(EE.v0),Z(EE.v1)),
  ys:Array.from({length:fl},(_,m)=>3*m),bx:X(.05),dz:fz});
 // ---- cartel de puerta (texto en un lienzo); sd=+1 mira hacia +u, -1 hacia -u ----
 const cartel=(txt,u,v,y,sd)=>{let t=PIS_TX[txt];
  if(!t){const c=document.createElement('canvas');c.width=128;c.height=64;const g=c.getContext('2d');g.fillStyle='#2b2f36';g.fillRect(0,0,128,64);g.strokeStyle='#d4af37';g.lineWidth=4;g.strokeRect(3,3,122,58);
   g.fillStyle='#ffffff';g.font='bold 34px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,64,34);t=PIS_TX[txt]=new THREE.CanvasTexture(c)}
  const m=new THREE.Mesh(new THREE.PlaneGeometry(.5,.25),new THREE.MeshBasicMaterial({map:t}));m.position.set(X(u),y,Z(v));m.rotation.y=sd*fz*Math.PI/2;scene.add(m)};
 // ---- puerta de piso: hoja de madera con pomo, dentro de un grupo girado 90° para que quede a lo largo de z. Sin apt:true (no es la entrada del bloque) ----
 const puerta=(m,sd,tag)=>{const b=3*m,wx=X(sd*PIS.UH),zc=Z(PIS.DV),dw=PIS.DW,g=new THREE.Group();
  g.position.set(wx,b,zc-sd*fz*dw/2);g.rotation.y=-sd*fz*Math.PI/2;scene.add(g);const pv=new THREE.Group();g.add(pv);
  const lf=nst(box(dw/2,0,0,dw,2.1,.1,0x6b4a2b,false,pv));[-1,1].forEach(k=>nst(box(dw-.12,.95,k*.07,.08,.08,.05,0xd4af37,false,pv)));
  const col={x0:wx-.2,x1:wx+.2,z0:zc-dw/2,z1:zc+dw/2,y0:b,y1:b+2.1,on:true};colliders.push(col);
  DOORS.push({pv,col,x:wx,z:zc,fz:1,leaf:lf,open:false,ang:0,piso:tag})};
 // ---- una vivienda. sd=-1: Piso A (izquierda); sd=+1: Piso B (derecha, en espejo). a = distancia al tabique del recibidor ----
 const piso=(m,sd)=>{const b=3*m,fu=a=>sd*(PIS.UH+.075+a),
   Q=(a,y,v,sa,sy,sv,c,s)=>box(X(fu(a)),b+y,Z(v),sa,sy,sv,c,s),CA=PIS.CA,W=5,
   WA=(v,a0,a1)=>Q((a0+a1)/2,0,v,a1-a0,2.7,.12,wc,true),                       // pared atravesada
   WV=(a,v0,v1,gaps)=>{let s=v0;const sg=(p,q)=>{if(q-p>.01)Q(a,0,(p+q)/2,.12,2.7,q-p,wc,true)};      // pared a lo largo, con huecos de paso
    gaps.forEach(g=>{sg(s,g[0]);Q(a,2.1,(g[0]+g[1])/2,.12,.6,g[1]-g[0],wc,false);s=g[1]});sg(s,v1)};
  // tabiques: pasillo junto al recibidor, salón delante, cocina, baño y dormitorio al fondo
  WV(CA,-3.4,2.6,[[-2.3,-1.4],[1.4,2.3]]);WA(2.6,CA,W);WA(-.8,CA,W);WA(-3.4,CA,W);
  // salón-comedor
  Q(2.6,0,7.55,1.8,.45,.5,0x333333,true);IA(Q(2.6,.45,7.65,1.4,.8,.08,0x050505,false),'tv');
  Q(2.6,0,5.95,2.8,.02,2.6,0x5a7aa0,false);Q(2.6,0,6.2,1.3,.4,.7,0x6b4a2b,true);
  IA(Q(2.8,0,4.7,2.6,.45,1.0,0x3b6ea5,true),'sit');Q(2.8,.45,4.25,2.6,.6,.3,0x3b6ea5,false);Q(1.65,.45,4.7,.3,.35,1,0x3b6ea5,false);Q(3.95,.45,4.7,.3,.35,1,0x3b6ea5,false);
  Q(3,0,3.2,1.2,.75,.9,0x8b5a2b,true);IA(Q(2,0,3.2,.5,.5,.5,0x6b4a2b,false),'sit');IA(Q(4,0,3.2,.5,.5,.5,0x6b4a2b,false),'sit');
  Q(4.75,0,6.4,.4,.8,1.6,0x7a5a3a,true);Q(4.75,.8,6.4,.2,.4,.2,0xffe9a0,false);Q(4.7,0,7.45,.5,.6,.5,0x8a4a2a,false);Q(4.7,.6,7.45,.6,.7,.6,0x2a8a3a,false);
  Q(2.6,2.55,6,.8,.06,.8,0xfffbe0,false);Q(2.6,2.55,3.6,.8,.06,.8,0xfffbe0,false);
  // cocina
  IA(Q(4.6,0,-.4,.8,1.9,.8,0xf4f4f4,true),'fridge');Q(4.15,1,-.4,.05,.5,.05,0x888888,false);
  Q(4.62,0,1.3,.65,.9,2.5,0xe8e8e8,true);Q(4.62,.9,1.3,.7,.05,2.55,0x3a3a3a,false);IA(Q(4.62,.95,.8,.6,.03,.6,0x111111,false),'stove');Q(4.62,.95,1.9,.5,.05,.5,0xb0b8c0,false);Q(4.8,1.7,1.3,.4,.8,2.5,0xdcd0b8,false);
  Q(3,0,.7,1.3,.75,.8,0x8b5a2b,true);[[2.5,1.6],[3.2,1.6],[3,-.2]].forEach(p=>IA(Q(p[0],0,p[1],.45,.5,.45,0x6b4a2b,false),'sit'));Q(3,2.55,1.2,.8,.06,.8,0xfffbe0,false);
  // baño
  Q(3.05,0,-2.1,3.9,.02,2.6,0xcfe3ea,false);IA(Q(3.65,0,-3,2.4,.55,.8,0xffffff,true),'bath');Q(3.65,.5,-3,2.2,.05,.65,0x7fc8e8,false);
  IA(Q(4.75,0,-1.5,.45,.4,.7,0xffffff,true),'toilet');Q(4.88,.4,-1.5,.2,.45,.45,0xffffff,false);IA(Q(2,0,-1.2,.7,.85,.4,0xffffff,true),'sink');Q(2,1.3,-.88,.6,.7,.04,0xaadcee,false);Q(3.05,2.55,-2.1,.8,.06,.8,0xfffbe0,false);
  // dormitorio
  IA(Q(3.4,0,-6.7,2,.4,2.2,0x6b4a2b,true),'bed');Q(3.4,.4,-6.7,1.9,.2,2.1,0xf4f4f4,false);Q(3.4,.55,-6.2,1.9,.12,1.3,0x3b6ea5,false);Q(2.95,.6,-7.45,.7,.15,.4,0xffffff,false);Q(3.85,.6,-7.45,.7,.15,.4,0xffffff,false);Q(3.4,.4,-7.75,2.1,.9,.1,0x5a3b22,false);
  [2,4.7].forEach(a=>{Q(a,0,-7.5,.5,.5,.5,0x6b4a2b,true);Q(a,.5,-7.5,.2,.35,.2,0xffe9a0,false)});
  IA(Q(.45,0,-5.6,.8,2.2,2.4,0x7a5a3a,true),'wardrobe');Q(4.6,0,-4.3,.7,.75,1.4,0x8b5a2b,true);IA(Q(3.85,0,-4.3,.5,.5,.5,0x6b4a2b,false),'sit');
  Q(3.4,0,-6,3.4,.02,3,0xc0a060,false);Q(2.6,2.55,-5.6,.8,.06,.8,0xfffbe0,false);Q(.55,2.55,.5,.7,.06,.7,0xfffbe0,false)};
 // ---- plantas de arriba (m>=1) ----
 const nivel=m=>{const b=3*m,g0=PIS.DV-PIS.DW/2,g1=PIS.DV+PIS.DW/2,Wh=(u,v0,v1)=>{if(v1-v0>.01)Bu(u,b,(v0+v1)/2,.15,2.7,v1-v0,wc,true)};
  [-1,1].forEach(sd=>{const u=sd*PIS.UH;Wh(u,-PIS.VF,g0);Wh(u,g1,PIS.VF);Bu(u,b+2.1,PIS.DV,.15,.6,PIS.DW,wc,false);
   puerta(m,sd,m+(sd<0?'A':'B'));cartel(m+'º '+(sd<0?'A':'B'),sd*(PIS.UI-.01),6.1,b+1.6,-sd);piso(m,sd)});
  // barandilla en el extremo del hueco de la escalera donde NO llega el tramo de esta planta (así nadie cae al hueco)
  const far=m%2?PIS.S1:PIS.S0;Bu(-1.25,b,far,2.35,1.1,.1,0xb8bec4,true);Bu(-1.25,b+1.1,far,2.35,.05,.16,0x555a60,false);
  // recibidor: alfombra, luces y plantas
  Bu(1.25,b,4.5,1.6,.02,5,0xaa5555,false);Bu(1.25,b+2.55,2,.8,.06,.8,0xfffbe0,false);Bu(1.25,b+2.55,6,.8,.06,.8,0xfffbe0,false);Bu(-1.25,b+2.55,6.2,.8,.06,.8,0xfffbe0,false);
  Bu(1.95,b,7.3,.5,.6,.5,0x8a4a2a,false);Bu(1.95,b+.6,7.3,.6,.7,.6,0x2a8a3a,false)};
 // ---- planta baja: portal ----
 const portal=()=>{const b=G+.03,n=2*(fl-1);
  Bu(0,b,5.6,3.4,.02,3.2,0xaa5555,false);                                     // alfombra de la entrada
  Bu(-7.5,b+.95,0,.1,1.1,3.4,0x8a8f95,false);                                 // buzones: un panel con una cajita por piso (azul A, rojo B)
  for(let i=0;i<n;i++){const row=i>>3,col=i%8;Bu(-7.42,b+1.45-row*.3,-1.4+col*.4,.1,.22,.34,i%2?0xb5462e:0x3a6ea5,false)}
  IA(Bu(-5.6,b,6.8,2.4,.45,.6,0x7a5a3a,true),'sit');Bu(-5.6,b+.45,7.35,2.4,.5,.12,0x7a5a3a,false);  // banco junto a los buzones
  IA(Bu(5,b,6.6,3,.45,1,0x7a3b3b,true),'sit');Bu(5,b+.45,7.1,3,.6,.3,0x7a3b3b,false);Bu(5,b,5.2,1.4,.4,.8,0x6b4a2b,true);   // sofá de espera y mesita
  Bu(7.45,b+1.2,0,.08,.9,1.6,0xc9a36a,false);                                  // tablón de anuncios
  [[-7,7],[7,7],[-7,-7],[7,-7],[3,-3]].forEach(p=>{Bu(p[0],b,p[1],.6,.8,.6,0x8a4a2a,false);Bu(p[0],b+.8,p[1],.7,.8,.7,0x2a8a3a,false)});
  [[0,6],[-5,2],[5,2],[-5,-4],[5,-4],[1.25,0]].forEach(p=>Bu(p[0],b+2.55,p[1],.8,.06,.8,0xfffbe0,false))};
 portal();for(let m=1;m<fl;m++)nivel(m)}
