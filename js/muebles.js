/* ===============================================================================================
   FICHA · muebles.js
   Qué hay:          Interiores y muebles de las tiendas (shopIn), del gimnasio (gymIn), de la peluquería (hairIn) y de los locales propios (LTYPES, localIn).
   Tócalo si quieres: cambiar los muebles o la decoración de dentro de las tiendas y negocios.
   Se carga justo después de edificios.js (antes de ciudad.js) y comparte variables con todos los demás.
   =============================================================================================== */
'use strict';
function shopIn(key,cx,cz,fz,w,d,zf){
 const S=SHOPS[key],L=d/2-.4,F=(x,y,l,sx,sy,sz,c,s)=>box(cx+x,G+.03+y,cz+fz*l,sx,sy,sz,c,s),big=w>20,bar=key==='bar'||key==='burger'||key==='pizza'||key==='ice',cl=()=>pick([0xd9473a,0x3a9ad9,0xe0b020,0x4aa35a,0xe8e8e8,0xff8a3a]);
 const gym=key==='gym',hair=key==='hair';F(0,0,-L+3.3,bar?9:5,1,.9,gym?0x2b2f33:0x8b5a2b,true);F(0,1,-L+3.3,bar?9.2:5.2,.06,1.05,gym?0xf39c12:0x2f2f2f,false);if(!gym)F(1.5,1.06,-L+3.3,.6,.35,.45,0x222222,false);
 if(gym)gymIn(F,L,w,cl); // gimnasio: sin estanterías (gymIn gasta los mismos números aleatorios que una tienda, para no alterar el mapa)
 else{F(0,0,-L+.35,w-3,2.4,.5,0xd7dbde,true);for(let r=0;r<4;r++)for(let x=-(w-4)/2;x<=(w-4)/2;x+=1.2)F(x,.35+r*.55,-L+.85,.9,.4,.3,cl(),false)}
 const wk=person(0x2255aa),wz=cz+fz*(-L+1.8);wk.position.set(cx,G+.03,wz);wk.rotation.y=fz>0?0:Math.PI;scene.add(wk);
 WORKERS.push({x:cx,z:wz,key,name:S.worker,sp:{x:cx,z:zf+fz*4.8}});
 F(0,1.5,-L+.02,big?10:6,.5,.04,parseInt(S.col.slice(1),16),false);
 if(key==='dealer'){[-12,-5,5,12].forEach((x,i)=>{const c=carMesh(['hatch','sport','van','moto'][i],[0x3a7bd5,0xd11f1f,0xeeeeee,0xffcc00][i]),zc=cz+fz*1.5;F(x,0,1.5,3.2,.1,5.8,0xe4e4e4,false);
  c.position.set(cx+x,G+.13,zc);c.rotation.y=fz>0?0:Math.PI;scene.add(c);colliders.push({x0:cx+x-1.3,x1:cx+x+1.3,z0:zc-2.8,z1:zc+2.8,y1:2,on:true})});
  F(-15,0,-L+1.5,2.4,.75,1.2,0x8b5a2b,true);F(-15,.75,-L+1.5,.8,.5,.06,0x111111,false);dealerExtras(F,L,w)}
 else if(bar){[-3.5,-1.75,0,1.75,3.5].forEach(x=>{IA(F(x,0,-L+4.5,.4,.65,.4,0xaa3333,false),'sit')});
  [[-5,1],[5,1],[-5,4],[5,4]].forEach(a=>{F(a[0],0,a[1],1.2,.75,1.2,0x6b4a2b,true);[[1,0],[-1,0],[0,1],[0,-1]].forEach(o=>IA(F(a[0]+o[0]*1,0,a[1]+o[1]*1,.45,.5,.45,0x3a2a1a,false),'sit'))});barExtras(F,L,w,key)}
 else if(key==='furn'){[[-5,0x3b6ea5],[5,0xa53b3b]].forEach(a=>{IA(F(a[0],0,1,3,.45,1.2,a[1],true),'sit');F(a[0],.45,1.6,3,.6,.3,a[1],false);F(a[0],0,-1,1.4,.4,.8,0x6b4a2b,true);
   IA(F(a[0],0,4.6,2,.4,3.2,0xdddddd,true),'bed');F(a[0],.4,4.6,1.8,.25,3,0xf4f4f4,false);F(a[0],.65,5.6,1.6,.15,.4,0xffffff,false)});F(0,0,5,1.6,2.2,.8,0x7a5a3a,true);furnExtras(F,L,w)}
 else if(key==='garage'){F(-4,0,1.5,3.6,.1,6,0x4a4f55,false);const c=carMesh('hatch',0xc0392b),zc=cz+fz*1.5;c.position.set(cx-4,G+.13,zc);c.rotation.y=fz>0?0:Math.PI;scene.add(c);colliders.push({x0:cx-4.9,x1:cx-3.1,z0:zc-2.2,z1:zc+2.2,y1:2,on:true});
  F(-4,.1,-2.2,3.6,.9,.15,0x6a6f75,false);F(-4,.1,5.2,3.6,.9,.15,0x6a6f75,false);
  F(5.5,0,1,1.4,.9,.7,0xc0392b,true);F(5.5,.9,1,1.5,.08,.8,0x333333,false);F(5.5,.45,.62,.9,.05,.05,0xdddddd,false);
  [0,1,2].forEach(i=>F(5.6,i*.3,4,.9,.3,.9,0x151515,false));[0,1].forEach(i=>F(6.6,i*.3,3.2,.9,.3,.9,0x151515,false));
  PALETTE_GARAGE.forEach((a,i)=>{F(-6.6+i*1.2,2.5,-L+.4,.5,.4,.1,a[1],false);F(6.2-i*.6,0,-L+3.2,.4,.45,.4,a[1],false)});
  F(-w/2+.6,0,-L+1.5,.8,1.6,.9,0x7a7f85,true);garageExtras(F,L,w)}
 else if(key==='estate'){[-5,5].forEach(x=>{F(x,0,1.5,2.4,.8,1.2,0x9c7a55,true);F(x,.8,1.5,.8,.5,.06,0x111111,false);F(x,0,3,.5,.5,.5,0x333333,false)});F(-6.5,1.2,L-.1,2.5,1.6,.05,0xdfe6ee,false);F(-6.5,1.2,L-.12,2,1.2,.05,0x4a8a5a,false);estateExtras(F,L,w)}
 else if(key==='shop'){[-5,5].forEach(x=>{F(x,1.5,1,2.4,.05,.05,0x888888,false);F(x-.9,0,1,.05,1.5,.05,0x888888,false);F(x+.9,0,1,.05,1.5,.05,0x888888,false);for(let i=-2;i<=2;i++)F(x+i*.4,.8,1,.25,.7,.1,cl(),false)});
  [-2.5,2.5].forEach(x=>{const m=person(0xdddddd);m.position.set(cx+x,G+.03,cz+fz*4);scene.add(m)});clothesExtras(F,L,w)}
 else if(hair)hairIn(F,L,w,cl);
 else if(!gym)(big?[-14,-10,-6,6,10,14]:[-6,-3.6,3.6,6]).forEach(x=>{F(x,0,.8,1,.1,6,0x999999,false);for(let r=0;r<3;r++)for(let q=0;q<2;q++){const m=F(x,.1+r*.6,-.7+q*3.1,.95,.4,2.8,cl(),true);if(r===1)IA(m,'shelf',key)}});
 // detalles: estructura de las estanterías, baldas del fondo, felpudo y plantas (sin números aleatorios, para no mover nada del mapa)
 if(!gym){for(let r=0;r<4;r++)F(0,.33+r*.55,-L+.85,w-3.6,.03,.42,0xb0b3b6,false)}
 if(!(gym||hair||bar||key==='dealer'||key==='furn'||key==='garage'||key==='estate'||key==='shop'))(big?[-14,-10,-6,6,10,14]:[-6,-3.6,3.6,6]).forEach(x=>{
  aisleSides(F,x);F(x,1.85,.8,1.08,.04,6.1,0xb8bcc0,false);for(let r=0;r<3;r++)F(x,.08+r*.6,.8,1,.03,6.1,0xc4c7ca,false)});
 if(!(gym||hair||bar||key==='dealer'||key==='furn'||key==='garage'||key==='estate'||key==='shop'))shopBasics(F,L,w,big,parseInt(S.col.slice(1),16));
 if(key!=='dealer'&&key!=='garage'){F(0,0,L-.35,1.8,.02,.8,0x34383c,false);
  if(typeof tree==='function')[-1,1].forEach(k=>{const px=k*(w/2-1.1),pz=L-.9;F(px,0,pz,.5,.4,.5,0xa65a3a,false);nst(tree(cx+px,G+.43,cz+fz*pz,.3,0,k>0?1:2))})}
}
// Estantería abierta por los lados (como una góndola de supermercado): postes en los extremos, listón de precios y filas de botellas/envases visibles en cada balda.
// Colores fijos, sin cl()/pick(), para no mover lo que se construye después en el mapa.
function aisleSides(F,x){const pc=[0xe0b020,0xd9473a,0x3a9ad9,0x4aa35a,0xff8a3a,0xe8e8e8,0x2e8b57,0xc0392b];
 [-1,1].forEach(sx=>{[-2.15,.85,3.85].forEach(l=>F(x+sx*.52,0,l,.05,1.88,.05,0xd9dcdf,false));
  for(let r=0;r<3;r++){F(x+sx*.535,.05+r*.6,.8,.03,.05,6,0xf2f2f2,false);
   for(let q=0;q<2;q++)for(let k=0;k<3;k++){const l=-.7+q*3.1-1.4+.467+k*.933,c=pc[(r*3+q*5+k*2+(sx>0?1:0)*3)%8];
    F(x+sx*.5,.12+r*.6,l,.05,.34,.88,c,false);F(x+sx*.5,.46+r*.6,l,.05,.04,.88,0xf4f4f4,false)}}})}
// Bar, hamburguesería, pizzería y heladería (fase 3): barra con frente y reposapiés, taburetes con asiento, mesas con mantel y sillas con respaldo, y detalles de cada local.
// Se añade ENCIMA de los muebles de siempre (mismos tamaños y mismos IA 'sit'), todo con colores fijos y sin cl()/pick(): no mueve nada del mapa.
function barExtras(F,L,w,key){const P={bar:{fr:0x4a2f18,cu:0x8e1b1b,tb:0x3a2412,ac:0xd4af37},burger:{fr:0xc0392b,cu:0xe0b020,tb:0xf4f4f4,ac:0xe0b020},pizza:{fr:0x9c4a2b,cu:0x2e7d32,tb:0xd9473a,ac:0xf4f4f4},ice:{fr:0xf48fb1,cu:0x80deea,tb:0xfff3f8,ac:0x80deea}}[key],ch=0xc9ced2,cz=-L+3.3;
 // barra: frente con franja de color, reposapiés cromado y soportes
 F(0,0,cz+.47,9,.92,.04,P.fr,false);F(0,.8,cz+.49,9,.05,.03,P.ac,false);F(0,.14,cz+.7,8.6,.04,.04,ch,false);[-4.2,0,4.2].forEach(x=>F(x,0,cz+.7,.04,.14,.04,ch,false));
 // taburetes: asiento acolchado, aro cromado abajo y en medio
 [-3.5,-1.75,0,1.75,3.5].forEach(x=>{const l=-L+4.5;F(x,.65,l,.5,.08,.5,P.cu,false);F(x,.02,l,.5,.04,.5,ch,false);F(x,.3,l,.43,.03,.43,ch,false)});
 // mesas (tablero o mantel + objeto central) y sillas (cojín + respaldo)
 [[-5,1],[5,1],[-5,4],[5,4]].forEach(a=>{const x=a[0],l=a[1];F(x,.75,l,1.4,.05,1.4,P.tb,false);
  if(key==='pizza')[-.35,.35].forEach(d=>{F(x+d,.8,l,.35,.01,1.4,0xf4f4f4,false);F(x,.805,l+d,1.4,.01,.35,0xf4f4f4,false)});
  if(key==='bar'){F(x,.8,l,.1,.04,.1,ch,false);F(x,.84,l,.06,.12,.06,0xfff3c0,false)}
  else if(key==='burger'){F(x-.15,.8,l,.07,.18,.07,0xd9473a,false);F(x+.05,.8,l,.07,.18,.07,0xe0b020,false);F(x+.3,.8,l,.2,.02,.2,0xd9473a,false)}
  else if(key==='pizza'){F(x,.81,l,.08,.2,.08,0x6b8e23,false);F(x+.25,.81,l,.07,.1,.07,0xf4f4f4,false)}
  else{F(x,.8,l,.14,.06,.14,0xdfeef3,false);F(x,.86,l,.12,.1,.12,0xf48fb1,false);F(x,.96,l,.04,.06,.04,0xd9473a,false)}
  [[1,0],[-1,0],[0,1],[0,-1]].forEach(o=>{F(x+o[0],.5,l+o[1],.4,.06,.4,P.cu,false);F(x+o[0]*1.22,.5,l+o[1]*1.22,o[0]?.06:.45,.55,o[0]?.45:.06,P.cu,false)})});
 if(key==='bar'){ // grifos de cerveza, vasos, lámparas colgantes, barriles y gramola
  F(-2.4,1.36,cz,1.4,.06,.06,ch,false);[[-3,0xd4af37],[-2.4,0x8e1b1b],[-1.8,0x2e7d32]].forEach(a=>{F(a[0],1.06,cz,.05,.3,.05,ch,false);F(a[0],1.2,cz,.06,.18,.06,a[1],false)});
  for(let i=0;i<6;i++)F(2.4+i*.22,1.06,cz+.1,.1,.16,.1,0xdceef5,false);
  [-3.5,-1.75,0,1.75,3.5].forEach(x=>{const l=cz+.7;F(x,2.5,l,.02,.6,.02,0x222222,false);F(x,2.25,l,.34,.2,.34,0xd4af37,false);F(x,2.2,l,.16,.05,.16,0xfff3c0,false)});
  [-1,1].forEach(k=>{F(k*(w/2-1.1),0,-L+1.5,.9,.9,.9,0x8b5a2b,false);F(k*(w/2-1.1),.25,-L+1.5,.94,.06,.94,0x333333,false);F(k*(w/2-1.1),.6,-L+1.5,.94,.06,.94,0x333333,false)});
  F(w/2-1.1,0,L-3,.5,1.5,.9,0x7b1fa2,false);F(w/2-1.37,.9,L-3,.04,.5,.6,0xffe066,false)}
 else if(key==='burger'){ // plancha con campana, freidora, menús y hamburguesa de muestra
  F(-3,0,-L+1.5,2,.9,.9,ch,false);F(-3,.9,-L+1.5,2,.06,.9,0x2b2b2b,false);F(-3,1.9,-L+1.5,2.2,.3,1.1,ch,false);
  F(3,0,-L+1.5,1.6,.9,.9,ch,false);F(3,.9,-L+1.5,1.6,.06,.9,0x333333,false);F(2.7,.96,-L+1.5,.5,.04,.04,0x111111,false);F(3.3,.96,-L+1.5,.5,.04,.04,0x111111,false);
  [-5.5,5.5].forEach(x=>{F(x,1.6,-L+1.02,1.8,.9,.04,0x1a1a1a,false);[0xe0b020,0xf4f4f4,0xd9473a].forEach((c,i)=>F(x,1.75+i*.22,-L+1.05,1.4,.05,.02,c,false))});
  F(2.8,1.06,cz,.5,.04,.35,0xd9473a,false);F(2.8,1.1,cz,.5,.04,.35,0xe0b020,false);
  F(-2.8,1.06,cz,.34,.07,.34,0xc98a4b,false);F(-2.8,1.13,cz,.32,.05,.32,0x5a3a1e,false);F(-2.8,1.18,cz,.36,.03,.36,0x4aa35a,false);F(-2.8,1.21,cz,.34,.02,.34,0xe0b020,false);F(-2.8,1.23,cz,.34,.09,.34,0xc98a4b,false)}
 else if(key==='pizza'){ // horno de ladrillo con chimenea y leña, pizza en tabla, cajas y sacos de harina
  F(-4.5,0,-L+1.5,2.4,1.5,1.5,0x9c4a2b,false);F(-4.5,1.5,-L+1.5,2,.5,1.3,0x8a3f22,false);F(-4.5,.5,-L+2.26,1,.6,.04,0x1a1a1a,false);F(-4.5,.55,-L+2.27,.6,.25,.04,0xff8a3a,false);F(-4.5,2,-L+1.5,.5,1,.5,0x7a3a1f,false);F(-6.3,0,-L+1.5,.8,.7,.5,0x8b5a2b,false);
  F(-2.5,1.06,cz,.7,.03,.7,0xc9a66b,false);F(-2.5,1.09,cz,.62,.03,.62,0xe8c27a,false);F(-2.5,1.12,cz,.52,.01,.52,0xd9473a,false);[[-.12,.1],[.12,-.1],[.1,.14]].forEach(a=>F(-2.5+a[0],1.125,cz+a[1],.12,.01,.12,0xf4f4f4,false));
  [0,1,2].forEach(i=>F(2.8+i*.03,1.06+i*.06,cz,.5,.06,.5,0xe8d3a8,false));
  F(4.5,0,-L+1.5,.7,.7,.5,0xf1e6cf,false);F(5.4,0,-L+1.5,.7,.5,.5,0xf1e6cf,false)}
 else{ // heladería: vitrina de tarrinas, conos, toldo a rayas
  F(-2.5,1.06,cz,3.4,.1,.8,0xdfeef3,false);[0xf48fb1,0xfff3a0,0x8d6e63,0x80deea,0xa5d6a7,0xce93d8].forEach((c,i)=>F(-3.9+i*.56,1.16,cz,.45,.2,.6,c,false));
  [-4.2,-.8].forEach(x=>[-.4,.4].forEach(d=>F(x,1.06,cz+d,.04,.5,.04,0xdfeef3,false)));F(-2.5,1.56,cz,3.4,.04,.8,0xdfeef3,false);
  [2.5,2.9,3.3].forEach((x,i)=>{F(x,1.06,cz,.12,.2,.12,0xc98a4b,false);F(x,1.26,cz,.16,.14,.16,[0xf48fb1,0xfff3a0,0x80deea][i],false)});
  for(let i=-4;i<=4;i++){const c=i%2?0xf48fb1:0xffffff;F(i,2.45,-L+1.4,.98,.05,1.5,c,false);F(i,2.3,-L+2.12,.98,.15,.04,c,false)}}}
// Tienda de ropa (fase 4): ropa doblada y cartel en los percheros, peanas de los maniquíes, espejos con marco dorado, puf, probadores con cortina y bolsas en el mostrador.
// Colores fijos, sin cl()/pick(): no mueve nada del mapa.
function clothesExtras(F,L,w){const ch=0xc9ced2,gd=0xd4af37,mx=-(w/2-.45),pc=[0xec407a,0x42a5f5,0xffca28,0x66bb6a,0xab47bc,0xef5350];
 [-5,5].forEach(x=>{[-.9,.9].forEach(d=>F(x+d,0,1,.05,.03,.6,ch,false));F(x,1.55,1,.5,.18,.03,0xec407a,false);
  [0,1,2].forEach(j=>{const k=j*2+(x>0?1:0);F(x-.7+j*.7,0,1,.5,.2,.45,pc[k%6],false);F(x-.7+j*.7,.2,1,.5,.2,.45,pc[(k+3)%6],false)})});
 [-2.5,2.5].forEach(x=>F(x,0,4,.8,.08,.8,0x333333,false));
 [-1,3].forEach(l=>{F(mx,.4,l,.05,1.8,1.3,0xcfe8f5,false);F(mx,.35,l,.07,.06,1.5,gd,false);F(mx,2.2,l,.07,.06,1.5,gd,false);[-.72,.72].forEach(d=>F(mx,.35,l+d,.07,1.9,.06,gd,false))});
 F(mx+1,0,1,.6,.4,1.2,0x7b4a7b,false);
 if(w/2-1.4>6.3){const x=w/2-1.4;[-2.4,-.4].forEach(l=>{F(x,0,l-.9,1.6,2.2,.05,0xb48ad8,false);F(x,0,l+.9,1.6,2.2,.05,0xb48ad8,false);F(x-.78,0,l,.04,2.1,1.7,0xe9d5f7,false);F(x-.78,2.1,l,.08,.15,1.8,0xb48ad8,false);F(x+.5,0,l,.4,.4,.4,0x7b4a7b,false);F(w/2-.45,.5,l,.04,1.5,.8,0xcfe8f5,false)})}
 F(-1.5,1.06,-L+3.3,.28,.34,.14,0xec407a,false);F(-1.1,1.06,-L+3.3,.28,.3,.14,0x42a5f5,false)}
// Peluquería (fase 4): tocadores con cajones, luces de espejo, secador y botellas; sillones con reposabrazos y reposacabezas; lavacabezas con pila y grifo; sala de espera con cojines y carteles.
// Colores fijos, sin cl()/pick(): no mueve nada del mapa.
function hairExtras(F,L,w){const ch=0xc9ced2,mx=-(w/2-.45);
 [-.5,3.2].forEach(l=>{F(mx+.3,0,l,.5,.8,1.8,0xc2185b,false);F(mx+.3,.8,l,.54,.06,1.84,0xf4f4f4,false);
  F(mx+.3,.86,l-.55,.1,.2,.1,0x222222,false);F(mx+.3,.86,l+.15,.08,.2,.08,0xec407a,false);F(mx+.3,.86,l+.35,.08,.16,.08,0x80deea,false);F(mx+.3,.86,l+.6,.05,.03,.25,0x6b4a2b,false);
  F(mx+.1,2.35,l,.08,.08,2.2,0xfff3c0,false);[-1.1,1.1].forEach(d=>F(mx+.1,1,l+d,.08,1.35,.06,0xfff3c0,false));
  F(-5.6,0,l,.6,.04,.6,0x9a9a9a,false);[-1,1].forEach(s=>{F(-5.6,.5,l+s*.5,.7,.05,.08,0x777777,false);F(-5.45,.35,l+s*.5,.06,.15,.06,0x777777,false)});F(-5.2,1.3,l,.12,.25,.5,0x1a1a1a,false);F(-6.2,.12,l,.5,.04,.8,ch,false)});
 F(5.8,.96,-1.2,.7,.04,.8,0xffffff,false);F(5.8,1,-1.2,.55,.01,.6,0x9fb8c4,false);F(6.3,1.3,-1.2,.06,.05,.06,0x888888,false);F(6.1,1.3,-1.2,.25,.05,.06,0x888888,false);
 F(5.3,.96,-1.95,.07,.2,.07,0xec407a,false);F(5.45,.96,-1.95,.07,.2,.07,0x80deea,false);F(5.4,.96,-.5,.3,.12,.25,0xf4f4f4,false);
 [2.4,4.2].forEach(l=>{F(5.8,.5,l,.5,.05,.5,0xe91e63,false);F(6.15,.5,l,.08,.5,.6,0xc2185b,false)});
 F(6.9,.5,3.3,.3,.02,.4,0xf4f4f4,false);
 [-.5,3.3].forEach(l=>{F(w/2-.45,1.2,l,.04,1.1,.8,0xec407a,false);F(w/2-.48,1.3,l,.03,.8,.5,0xffffff,false)})}
// Tienda de muebles (fase 5): cojines, alfombra, mesa con florero y lámpara en cada sofá; camas con cabecero, mantas, almohadas y mesitas con lámpara; armario con puertas; escritorio con ordenador y silla.
// Se añade encima de lo que ya había (mismo IA 'sit' y 'bed'), con colores fijos y sin cl()/pick(): no mueve nada del mapa.
function furnExtras(F,L,w){const gd=0xd4af37;
 [[-5,0x5a8cc4,0xe0b020,0x2a4f7a],[5,0xc65a5a,0x4aa35a,0x7a2a2a]].forEach(a=>{const x=a[0];
  F(x,.02,0,4,.01,3.2,a[3],false);
  [-.7,.7].forEach(d=>F(x+d,.45,1,1.3,.1,1,a[1],false));[-1.1,1.1].forEach(d=>F(x+d,.55,1.35,.4,.4,.12,a[2],false));
  [-1.5,1.5].forEach(d=>F(x+d,.45,1,.25,.35,1.2,a[1],false));
  F(x,.4,-1,1.6,.04,1,0x8b5a2b,false);F(x,.44,-1,.12,.2,.12,0x4aa35a,false);F(x-.4,.44,-.8,.4,.02,.3,0xf4f4f4,false);
  F(x+Math.sign(x)*2.2,0,1,.06,1.7,.06,0x333333,false);F(x+Math.sign(x)*2.2,1.5,1,.4,.3,.4,0xfff3c0,false);
  // cama
  F(x,.4,6.25,2,.9,.1,0x6b4a2b,false);F(x,0,2.95,2,.35,.08,0x6b4a2b,false);F(x,.65,3.9,1.8,.04,1.7,a[2],false);F(x,.69,3.2,1.8,.05,.3,a[3],false);
  [-.4,.4].forEach(d=>F(x+d,.8,5.65,.7,.1,.35,0xf4f4f4,false));
  [-1.5,1.5].forEach(d=>{F(x+d,0,5.8,.5,.5,.5,0x6b4a2b,false);F(x+d,.5,5.8,.2,.25,.2,0xfff3c0,false)})});
 // armario: puertas y tiradores por las dos caras
 [-1,1].forEach(t=>{F(0,.05,5+t*.41,.03,2.1,.02,0x4a3320,false);[-.15,.15].forEach(d=>F(d,1,5+t*.42,.04,.3,.03,gd,false))});
 // escritorio de exposición con ordenador y silla
 F(0,.7,2.8,1.6,.05,.7,0x8b5a2b,false);[-.75,.75].forEach(d=>F(d,0,2.8,.05,.7,.65,0x6b4a2b,false));F(.45,0,2.8,.5,.7,.65,0x6b4a2b,true);
 F(0,.75,2.95,.6,.4,.05,0x222222,false);F(0,.75,2.95,.1,.05,.1,0x333333,false);F(0,.75,2.6,.4,.02,.15,0x888888,false);
 IA(F(0,0,2.1,.45,.45,.45,0x333333,false),'sit');F(0,.45,1.9,.45,.5,.06,0x333333,false)}
// Inmobiliaria (fase 5): mesas con teclado, teléfono y placa; sillas del agente y respaldos de los clientes; fichas de casas en el tablón, mapa en la pared, maqueta de una casa y archivador.
// Colores fijos, sin cl()/pick(): no mueve nada del mapa.
function estateExtras(F,L,w){const gd=0xd4af37;
 [-5,5].forEach(x=>{F(x,.8,1.85,.5,.02,.18,0x888888,false);F(x+.35,.8,1.9,.06,.03,.1,0x222222,false);F(x+.9,.8,1.5,.1,.14,.1,0xd9473a,false);F(x-.8,.8,1.6,.3,.01,.4,0xf4f4f4,false);F(x-.5,.8,1.9,.15,.05,.2,0x222222,false);F(x,.8,2.05,.4,.08,.05,gd,false);
  IA(F(x,0,.1,.5,.45,.5,0x333333,false),'sit');F(x,.45,-.15,.5,.5,.06,0x333333,false);
  F(x,.5,3,.5,.05,.5,0x555555,false);F(x,.5,3.27,.5,.45,.06,0x333333,false)});
 [0xe0b020,0x3b6ea5,0xd9473a,0x4aa35a].forEach((c,i)=>{F(-7.1+i*.6,1.4,L-.17,.5,.4,.03,c,false);F(-7.1+i*.6,1.95,L-.17,.5,.4,.03,[0xd9473a,0xe0b020,0x4aa35a,0x3b6ea5][i],false)});
 F(w/2-.45,1.3,-1,.04,1.4,2,0xcfe8f5,false);F(w/2-.48,1.3,-1,.03,.05,1.8,0xffffff,false);F(w/2-.48,1.9,-1.4,.03,1.0,.05,0xffffff,false);[[-1.5,1.7],[-.6,1.5],[-.2,2.1]].forEach(a=>F(w/2-.5,a[1],a[0],.04,.12,.12,0xd9473a,false));
 F(0,0,4,1.4,.7,1,0xdddddd,true);F(0,.7,4,.6,.25,.45,0xf4e4c1,false);F(0,.95,4,.7,.1,.5,0xc0392b,false);F(.55,.7,4.1,.15,.2,.15,0x4aa35a,false);F(-.55,.7,3.9,.15,.2,.15,0x4aa35a,false);
 F(-(w/2-.7),0,-2,.8,1.4,.6,0x7a7f85,false);[.3,.75,1.15].forEach(y=>{F(-(w/2-.7)+.41,y,-2,.03,.3,.5,0x666b70,false)})}
// Concesionario (fase 6): placas de precio y luces en cada peana, tablero de llaves, zona de espera con sofá y dispensador de agua.
// Colores fijos, sin cl()/pick(): no mueve nada del mapa.
function dealerExtras(F,L,w){const ch=0xc9ced2,xs=w/2-1.5;
 [[-12,0xd11f1f],[-5,0x3a7bd5],[5,0xeeeeee],[12,0xffcc00]].forEach(a=>{const x=a[0];F(x,0,-1.8,.1,.35,.1,ch,false);F(x,.35,-1.8,.9,.4,.05,0xf4f4f4,false);F(x,.4,-1.83,.7,.08,.03,a[1],false);
  [-1.55,1.55].forEach(d=>F(x+d,.1,1.5,.05,.05,5.8,0x3a9ad9,false))});
 F(-15,1.4,-L+1.0,1.8,.7,.04,0x2b2b2b,false);[0xd9473a,0xe0b020,0x3a9ad9,0x4aa35a,0xeeeeee,0xff8a3a].forEach((c,i)=>{F(-15.7+i*.28,1.6,-L+1.05,.08,.15,.02,c,false);F(-15.7+i*.28,1.85,-L+1.05,.04,.1,.02,ch,false)});
 IA(F(xs-.3,0,2,1,.45,2.2,0x3b6ea5,false),'sit');F(xs+.3,.45,2,.2,.5,2.2,0x3b6ea5,false);F(xs-2,0,2,.8,.4,1.2,0x8b5a2b,false);F(xs-2,.4,2,.3,.02,.4,0xf4f4f4,false);
 F(xs,0,-L+1.5,.45,1.1,.45,0xcfe8f5,false);F(xs,1.1,-L+1.5,.35,.3,.35,0x80deea,false)}
// Taller (fase 6): cajones y tiradores en la caja de herramientas, panel de herramientas en la pared, bidones, compresor y lámpara sobre el elevador.
// Colores fijos, sin cl()/pick(): no mueve nada del mapa.
function garageExtras(F,L,w){const ch=0xc9ced2;
 [0,1,2].forEach(i=>{F(5.5,.15+i*.25,.64,1.3,.02,.02,0x8e1b1b,false);F(5.5,.2+i*.25,.63,.4,.03,.03,ch,false)});
 F(w/2-.45,1.2,-1,.04,1.3,3,0x8a6a48,false);for(let i=0;i<7;i++)F(w/2-.5,1.5,-2.4+i*.45,.04,.5,.08,i%2?ch:0xd9473a,false);
 F(-6.5,0,-4.5,.6,.9,.6,0x2e6da4,false);F(-6.5,.3,-4.5,.62,.05,.62,0x222222,false);F(-6.5,0,-3.7,.6,.9,.6,0xd9473a,false);F(-6.5,.3,-3.7,.62,.05,.62,0x222222,false);
 F(w/2-1,0,-4.5,.8,.7,.5,0xd9473a,false);F(w/2-1,.7,-4.5,.6,.25,.4,0x333333,false);
 F(-4,2.3,1.5,1.9,.04,.2,0x333333,false);F(-4,2.26,1.5,1.8,.04,.14,0xfff3c0,false)}
// Gimnasio (fase 6): rack de mancuernas, árbol de discos, pelota, taquillas y fuente de agua.
// Colores fijos, sin cl()/pick(): no mueve nada del mapa.
function gymExtras(F,L,w){const ch=0xb0b6bb;
 F(1,0,-2.4,2.6,.55,.5,0x2b2f33,false);for(let i=0;i<8;i++)F(-.1+i*.3,.55,-2.4,.2,.14,.2,0x111111,false);
 F(-4.2,0,4.6,.08,1.2,.08,ch,false);[0,1,2,3].forEach(i=>F(-4.2,.1+i*.2,4.6,.5,.12,.5,0x111111,false));
 F(-.5,0,5.5,.6,.6,.6,0x1e88e5,false);
 [-6.9,-6.3,-5.7].forEach((l,i)=>{F(w/2-.7,0,l,.6,1.9,.55,[0x3b6ea5,0xc0392b,0x4aa35a][i],false);F(w/2-1.02,1,l,.03,.2,.04,ch,false)});
 F(w/2-1,0,5,.5,1.1,.4,0xcfd8dc,false)}
// Letreros de las tiendas (cada uno ambientado en su tienda): cartel de 1024x256 dibujado en un canvas, con marco, e icono a los dos lados.
// Lo llama shop() de edificios.js. Colores y textos fijos (no usa rnd()/pick()). Para cambiar el estilo de una tienda, toca su «case».
function shopSign(key,S,x,y,z,w,fz){const W=1024,H=256,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),n=S.n,
 E={super:'🛒',dealer:'🚗',food:'🥖',furn:'🛋️',shop:'👗',bar:'🍺',burger:'🍔',pizza:'🍕',ice:'🍦',estate:'🏠',hair:'✂️',gym:'💪',hotel:'🛎️',garage:'🔧',gas:'⛽',town:'🏛️',bank:'🏦',pet:'🐾'},
 grad=(a,b)=>{const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,W,H)},
 frame=(col,t)=>{g.strokeStyle=col;g.lineWidth=t;g.strokeRect(t/2,t/2,W-t,H-t)},
 bands=(y0,hh,c1,c2,k)=>{for(let i=0;i*k<W;i++){g.fillStyle=i%2?c1:c2;g.fillRect(i*k,y0,k,hh)}},
 diag=(y0,hh,c1,c2)=>{g.save();g.beginPath();g.rect(0,y0,W,hh);g.clip();g.fillStyle=c1;g.fillRect(0,y0,W,hh);g.fillStyle=c2;for(let i=-4;i<W/40+4;i++){g.beginPath();g.moveTo(i*40,y0+hh);g.lineTo(i*40+20,y0+hh);g.lineTo(i*40+20+hh,y0);g.lineTo(i*40+hh,y0);g.fill()}g.restore()},
 txt=(font,col,o)=>{o=o||{};g.font=font;g.textAlign='center';g.textBaseline='middle';try{g.letterSpacing=o.ls||'0px'}catch(e){}
  if(o.glow){g.shadowColor=o.glow;g.shadowBlur=26}if(o.st){g.lineWidth=10;g.lineJoin='round';g.strokeStyle=o.st;g.strokeText(n,512,o.y||132,660)}g.fillStyle=col;g.fillText(n,512,o.y||132,660);g.shadowBlur=0;try{g.letterSpacing='0px'}catch(e){}},
 ico=(e,sz)=>{g.font=sz+'px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(e,100,134);g.fillText(e,924,134)};
 switch(key){
  case 'super':grad('#1fa855','#0e6b34');bands(200,56,'#ffd23f','#fff3b0',64);frame('#fff',10);txt('bold 112px sans-serif','#fff',{y:112,st:'#0b4d27'});break;
  case 'dealer':grad('#2b2f36','#111317');for(let i=0;i<W/32;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#fff':'#111';g.fillRect(i*32,j*16,32,16)}g.fillStyle='#d11f1f';g.fillRect(0,214,W,16);frame('#c9ced2',8);txt('italic bold 118px sans-serif','#fff',{y:128,ls:'4px'});break;
  case 'food':g.fillStyle='#fff3d6';g.fillRect(0,0,W,H);bands(0,72,'#e8891e','#fff3d6',64);frame('#a85a10',10);txt('bold 100px Georgia, serif','#a85a10',{y:150});break;
  case 'furn':grad('#8a5a32','#5a371c');g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=3;for(let i=0;i<16;i++){g.beginPath();g.moveTo(0,i*17+6);g.bezierCurveTo(300,i*17-6,700,i*17+18,W,i*17+6);g.stroke()}frame('#e3c08a',12);txt('bold 110px Georgia, serif','#fbe9c8',{st:'#3a2410'});break;
  case 'shop':grad('#6a1b9a','#ec407a');frame('#f4d27a',6);g.fillStyle='#f4d27a';g.font='40px serif';g.textAlign='center';g.fillText('✦  ✦  ✦',512,36);g.fillText('✦  ✦  ✦',512,226);txt('italic 106px Georgia, serif','#fff',{ls:'8px',y:132});break;
  case 'bar':grad('#2b1a0e','#150b05');frame('#7a4a22',16);txt('bold 116px sans-serif','#ffcf7a',{glow:'#ff8a00',y:122});g.strokeStyle='#ff4d6d';g.lineWidth=6;g.shadowColor='#ff4d6d';g.shadowBlur=20;g.beginPath();g.moveTo(230,206);g.lineTo(794,206);g.stroke();g.shadowBlur=0;break;
  case 'burger':grad('#d32f2f','#9a1b1b');bands(214,42,'#ffd54f','#d32f2f',64);frame('#ffd54f',8);txt('900 124px Impact, sans-serif','#ffd54f',{st:'#6b0f0f',y:112});break;
  case 'pizza':g.fillStyle='#fff3e0';g.fillRect(0,0,W,H);g.fillStyle='#2e7d32';g.fillRect(0,0,W/3,26);g.fillStyle='#fff';g.fillRect(W/3,0,W/3,26);g.fillStyle='#c62828';g.fillRect(2*W/3,0,W/3+1,26);for(let i=0;i<W/32;i++)for(let j=0;j<2;j++){g.fillStyle=(i+j)%2?'#fff':'#c62828';g.fillRect(i*32,H-64+j*32,32,32)}frame('#2e7d32',8);txt('italic bold 112px Georgia, serif','#c62828',{y:128});break;
  case 'ice':grad('#b2ebf2','#ffd1e8');g.fillStyle='#ff8ab8';for(let i=0;i<13;i++){g.fillRect(i*80+8,0,60,28+(i%3)*16);g.beginPath();g.arc(i*80+38,28+(i%3)*16,30,0,Math.PI);g.fill()}frame('#ffffff',8);txt('bold 108px "Comic Sans MS", cursive, sans-serif','#d81b60',{st:'#fff',y:150});break;
  case 'estate':grad('#1f5fa8','#123d6e');g.fillStyle='rgba(255,255,255,.12)';[[160,150,60],[240,120,70],[320,170,50],[640,140,70],[730,110,60],[800,160,50]].forEach(a=>g.fillRect(a[0],H-a[1],a[2],a[1]));frame('#fff',6);txt('bold 104px Georgia, serif','#fff',{ls:'3px'});break;
  case 'hair':grad('#ec407a','#ad1457');frame('#f4d27a',8);txt('italic bold 108px "Brush Script MT", cursive, serif','#fff',{glow:'#6a0a3a'});break;
  case 'gym':grad('#1a1a1a','#000');g.fillStyle='#f39c12';[[0,0],[W-150,0]].forEach(a=>{g.beginPath();g.moveTo(a[0]+30,0);g.lineTo(a[0]+150,0);g.lineTo(a[0]+90,H);g.lineTo(a[0]-30,H);g.fill()});txt('italic 900 122px Impact, sans-serif','#fff',{glow:'#f39c12',ls:'4px'});break;
  case 'hotel':grad('#3b1456','#220a33');frame('#f4d27a',8);g.strokeStyle='#f4d27a';g.lineWidth=2;g.strokeRect(22,22,W-44,H-44);g.fillStyle='#f4d27a';g.font='44px serif';g.textAlign='center';g.fillText('★ ★ ★ ★ ★',512,52);txt('bold 94px Georgia, serif','#f4d27a',{y:150,ls:'6px'});break;
  case 'garage':grad('#37474f','#263238');diag(0,28,'#ffd600','#111');diag(H-28,28,'#ffd600','#111');txt('900 112px Impact, sans-serif','#ffd600',{ls:'3px'});break;
  case 'gas':grad('#c62828','#8e1b1b');bands(0,24,'#fff','#c62828',64);bands(H-24,24,'#fff','#c62828',64);txt('bold 112px sans-serif','#fff',{st:'#6b0f0f'});break;
  case 'town':grad('#6d7580','#454b53');g.fillStyle='rgba(255,255,255,.16)';for(let i=0;i<6;i++){g.fillRect(24+i*18,20,10,216);g.fillRect(W-24-10-i*18,20,10,216)}frame('#d4af37',10);txt('bold 94px Georgia, serif','#f4e6b5');break;
  case 'bank':grad('#0b6b5c','#06433a');frame('#d4af37',14);g.strokeStyle='#d4af37';g.lineWidth=3;g.strokeRect(26,26,W-52,H-52);txt('bold 112px Georgia, serif','#f1d27a',{ls:'6px'});break;
  case 'pet':grad('#ff9ec4','#e0457b');g.fillStyle='rgba(255,255,255,.3)';for(let i=0;i<7;i++){const a=190+i*100,b=i%2?40:210;g.beginPath();g.arc(a,b,12,0,7);g.arc(a+22,b-10,8,0,7);g.arc(a-20,b-10,8,0,7);g.fill()}frame('#fff',8);txt('bold 108px "Comic Sans MS", cursive, sans-serif','#fff',{st:'#b0285a'});break;
  default:g.fillStyle=S.c;g.fillRect(0,0,W,H);txt('bold 110px sans-serif','#fff')}
 if(E[key])ico(E[key],key==='hotel'?100:120);
 const ww=w>8?7.2:w*.8,h=ww/4,yc=G+2.83+h/2,tex=new THREE.CanvasTexture(c);tex.anisotropy=4; // más pequeño y subido: el borde de abajo queda por encima del raíl de la puerta (G+2.6)
 const m=new THREE.Mesh(new THREE.PlaneGeometry(ww,h),new THREE.MeshBasicMaterial({map:tex}));
 m.position.set(x,yc,z+fz*.43);if(fz<0)m.rotation.y=Math.PI;scene.add(m);box(x,yc-h/2-.08,z+fz*.32,ww+.2,h+.16,.2,0x2b2f33,false)}
// Piezas básicas del supermercado y las tiendas con pasillos (fase 2): caja con pantalla y cinta, carteles de pasillo, neveras, cestas y carrito.
// OJO: no usar rnd()/pick()/cl() aquí (colores fijos), para no mover lo que se construye después en el mapa.
function shopBasics(F,L,w,big,col){const ax=big?14:6;
 // caja del mostrador (el mostrador y la caja registradora los pone shopIn, en x=0 y x=1.5, l=-L+3.3)
 F(1.5,1.4,-L+3.1,.42,.3,.04,0x1b3a4b,false);F(1.5,1.06,-L+3.1,.12,.34,.12,0x333333,false); // pantalla y pie
 F(1.5,1.06,-L+3.55,.5,.06,.2,0x888888,false);                                      // cajón del dinero
 F(-1.4,1.06,-L+3.3,2,.04,.7,0x222222,false);F(-2.45,1.06,-L+3.3,.05,.08,.7,0x555555,false);F(-.35,1.06,-L+3.3,.05,.08,.7,0x555555,false); // cinta y topes
 F(.4,1.06,-L+3.1,.12,.1,.25,0x111111,false);                                       // lector de códigos
 F(2.2,0,-L+3.3,.5,.7,.5,0xd9d2c0,false);F(2.2,.7,-L+3.3,.5,.04,.5,0x777777,false);  // soporte de bolsas
 F(0,.02,-L+3.3-.7,4.6,.01,.5,0x2f3438,false);                                       // alfombrilla del cajero
 // carteles colgados sobre cada pasillo, mirando a la puerta
 (big?[-14,-10,-6,6,10,14]:[-6,-3.6,3.6,6]).forEach(x=>{F(x,2.05,3.9,.9,.28,.04,col,false);F(x,1.95,3.9,.04,.12,.04,0x888888,false)});
 // neveras de bebidas y lácteos en las paredes laterales (solo si no tocan los pasillos)
 if(w/2-.9>ax+.6)[-1,1].forEach(sx=>[L-3.4,L-4.7].forEach(l=>{const x=sx*(w/2-.6);
  F(x,0,l,.6,1.9,1.2,0xe8eef2,true);F(x-sx*.31,.12,l,.04,1.5,1.05,0x9fc5d6,false);F(x-sx*.33,1.72,l,.04,.14,1.05,0x3a9ad9,false);
  [0,1,2].forEach(r=>F(x-sx*.34,.3+r*.5,l,.04,.28,.9,[0xe0b020,0x3a9ad9,0xd9473a][(r+(sx>0?1:0))%3],false))}));
 // cestas apiladas junto a la puerta
 [0,1,2].forEach(i=>F(-1.8,.04+i*.2,L-.8,.7-i*.04,.2,.5-i*.03,0xd9473a,false));F(-1.8,0,L-.8,.5,.04,.35,0x8e1b1b,false);
 // carrito
 F(2.6,.3,L-1.3,.6,.04,.9,0x9aa0a5,false);F(2.31,.3,L-1.3,.03,.5,.9,0xb4babf,false);F(2.89,.3,L-1.3,.03,.5,.9,0xb4babf,false);
 F(2.6,.3,L-.85,.6,.5,.03,0xb4babf,false);F(2.6,.85,L-1.78,.6,.04,.04,0x333333,false);F(2.6,.3,L-1.75,.6,.5,.03,0xb4babf,false);
 [[2.35,-.45],[2.85,-.45],[2.35,.45],[2.85,.45]].forEach(a=>F(a[0],0,L-1.3+a[1],.06,.1,.06,0x111111,false))}
// Interior del gimnasio (local de 16x16 que antes era una inmobiliaria). Coordenadas como en shopIn: x a lo ancho, l hacia la puerta (l=-L es la pared del fondo).
// Mostrador de recepción y monitora: los pone shopIn. Aquí: cintas (oeste), bancos de pesas (centro), sacos (este), tablón del monitor y espejo.
// Las actividades están en «Gimnasio, parte 2». OJO: no usar rnd()/pick(). Al principio se gastan en vacío los mismos cl() que una tienda normal
// (estantería del fondo + pasillos de estanterías) para que lo que se construye después no cambie de sitio.
function gymIn(F,L,w,cl){const mt=0x2b2f33,ch=0xb0b6bb,ac=0xf39c12,
 cyl=(r,h,x,y,l,c,rz)=>{const m=F(x,y,l,.01,.01,.01,c,false);m.geometry.dispose();m.geometry=new THREE.CylinderGeometry(r,r,h,16);m.position.y=G+.03+y;if(rz)m.rotation.z=rz;return m};
 for(let r=0;r<4;r++)for(let x=-(w-4)/2;x<=(w-4)/2;x+=1.2)cl();for(let i=0;i<(w>20?6:4)*3*2;i++)cl();
 F(0,0,0,w-.8,.02,2*L,0x3a3f45,false);
 for(const l of[-3.6,-1.2,1.2]){F(-6.4,0,l,2,.22,.85,mt,false);F(-6.4,.22,l,1.7,.02,.55,0x111111,false);
  for(const s of[-1,1])F(-7.35,.22,l+s*.38,.06,1.05,.06,ch,false);IA(F(-7.35,1.27,l,.12,.28,.8,0x1e88e5,false),'gymrun')}
 for(const x of[-2.6,2.2]){const l=3.6;F(x,.38,l,.45,.08,1.4,0x1b1b1b,false);F(x,0,l-.4,.08,.38,.08,ch,false);F(x,0,l+.4,.08,.38,.08,ch,false);
  for(const s of[-1,1])F(x+s*.6,0,l-.65,.07,1.15,.07,ch,false);IA(cyl(.03,2,x,1.12,l-.65,ch,Math.PI/2),'gymlift');for(const s of[-1,1])cyl(.24,.1,x+s*.82,1.12,l-.65,0x111111,Math.PI/2)}
 F(5.6,0,-1.2,3.6,.03,5.6,0xc0392b,false);
 for(const l of[-3,.6]){const x=5.8;F(x,2.05,l,.04,2.1,.04,0x888888,false);const b=IA(cyl(.26,1.2,x,1.45,l,0x8e1b1b),'gymbox');
  colliders.push({x0:b.position.x-.26,x1:b.position.x+.26,z0:b.position.z-.26,z1:b.position.z+.26,y0:G+.9,y1:G+2.1,on:true})}
 F(7.55,1.1,3,.05,1.2,1.8,0xffffff,false);F(7.52,1.65,3,.03,.12,1.4,ac,false);IA(F(7.25,.8,3,.3,.3,.5,ac,false),'gymtips');
 F(-7.55,.4,4,.04,2,3,0xcfe8f5,false);gymExtras(F,L,w)}
// Interior de la peluquería: sillones con espejo (oeste), lavacabezas y sala de espera (este). El fondo (estantería con productos) lo pone shopIn.
// OJO: no usar rnd()/pick(). Se gastan en vacío los mismos cl() que los pasillos de una tienda normal para no mover lo que se construye después.
function hairIn(F,L,w,cl){for(let i=0;i<(w>20?6:4)*3*2;i++)cl();
 [-.5,3.2].forEach(l=>{F(-7.55,1,l,.05,1.3,2.2,0xcfe8f5,false);F(-7.5,.9,l,.06,.05,2.3,0xd4af37,false);
  F(-5.6,0,l,.3,.35,.3,0x9a9a9a,true);IA(F(-5.6,.35,l,.9,.15,.9,0x1a1a1a,false),'hairchair');F(-5.2,.5,l,.15,.8,.9,0x1a1a1a,false);F(-6.2,.2,l,.5,.05,.8,0x777777,false)});
 F(5.8,0,-1.2,1.2,.9,1.6,0xeeeeee,true);F(5.8,.9,-1.2,1,.06,1.4,0xcfd8dc,false);F(6.3,.9,-1.2,.1,.4,.1,0x888888,false);
 [2.4,4.2].forEach(l=>IA(F(5.8,0,l,.6,.5,.6,0xc2185b,false),'sit'));F(6.9,0,3.3,.5,.5,.9,0x6b4a2b,true);
 F(0,2.55,-L+.05,6,.5,.05,0xec407a,false);F(-3.3,0,L-1.2,.8,1.2,.8,0x4a8a5a,true);hairExtras(F,L,w)}
// Interior de tienda para los locales comerciales: quita los muebles de casa y monta una tienda
const LTYPES={super:{n:'SUPERMERCADO',i:'🛒',c:'#27ae60',m:1.15,fl:0xe9e9e4,d:'Pasillos con productos, neveras y caja.'},
 bar:{n:'BAR',i:'🍺',c:'#a0522d',m:1.1,fl:0x8a6a48,d:'Barra con taburetes, botellas, mesas y gramola.'},
 ropa:{n:'BOUTIQUE',i:'👕',c:'#8a2be2',m:1,fl:0xdcd4e4,d:'Percheros, maniquíes, probadores y espejo.'},
 muebles:{n:'MUEBLES',i:'🛋️',c:'#2980b9',m:1.2,fl:0xcdb892,d:'Sofás, camas, mesas y armarios de exposición.'},
 pan:{n:'PANADERÍA',i:'🥖',c:'#d68910',m:.95,fl:0xe8d3a8,d:'Horno, vitrina de pan y mesitas.'}};
// Letrero de un local propio: a doble resolución y, si el local es sucursal de una empresa (emp), con su nombre en una etiqueta pequeña abajo a la derecha.
// est = adornos elegidos por el jugador (nombres.js): c color · s diseño · f letra · i dibujo · x,y letras movidas (píxeles del lienzo de 512×128). Sin nada, sale liso como siempre.
const LET_F={normal:'sans-serif',elegante:'Georgia,serif',maquina:'"Courier New",monospace',fuerte:'Impact,"Arial Black",sans-serif',divertida:'"Comic Sans MS","Comic Neue",cursive'};
// lo que ha elegido el jugador para el letrero del local id (vacío mientras se carga el mapa, cuando aún no existe flags)
const letCfg=id=>{if(typeof flags==='undefined')return{n:'',e:{}};return{n:(flags.letreros&&flags.letreros[id])||'',e:(flags.letEst&&flags.letEst[id])||{}}};
const letLim=(v,a,b)=>Math.max(a,Math.min(b,v)); // propio: el letrero se dibuja al cargar el mapa
function signCanvas(text,col,emp,est){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d'),e=est||{},st=e.s||'liso',base=e.c||col,F=LET_F[e.f]||LET_F.normal;
 let ink=base==='#f1c40f'||base==='#f4f4f4'?'#222':'#fff';
 g.fillStyle=base;g.fillRect(0,0,512,128);
 if(st==='rayas'){g.fillStyle='rgba(255,255,255,.22)';for(let x=-128;x<512;x+=64){g.beginPath();g.moveTo(x,128);g.lineTo(x+32,128);g.lineTo(x+160,0);g.lineTo(x+128,0);g.fill()}}
 else if(st==='degradado'){const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'rgba(255,255,255,.45)');gr.addColorStop(.5,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=gr;g.fillRect(0,0,512,128)}
 else if(st==='marco'){g.strokeStyle='#ffd54a';g.lineWidth=10;g.strokeRect(5,5,502,118);g.lineWidth=3;g.strokeRect(16,16,480,96)}
 else if(st==='bombillas'){const luz=(x,y)=>{g.fillStyle='rgba(255,230,120,.45)';g.beginPath();g.arc(x,y,9,0,7);g.fill();g.fillStyle='#fff6b0';g.beginPath();g.arc(x,y,5,0,7);g.fill()};for(let x=11;x<512;x+=35){luz(x,11);luz(x,117)}for(const y of[46,82]){luz(11,y);luz(501,y)}}
 else if(st==='madera'){ink='#fff3d6';for(let i=0;i<4;i++){g.fillStyle=i%2?'#7a4a24':'#8b5a2b';g.fillRect(0,i*32,512,32);g.fillStyle='#4a2c14';g.fillRect(0,i*32,512,3)}g.strokeStyle=base;g.lineWidth=10;g.strokeRect(5,5,502,118)}
 else if(st==='neon'){g.fillStyle='#10101c';g.fillRect(0,0,512,128);const luz=base==='#111111'?'#37e6e6':base;ink='#fff';g.strokeStyle=luz;g.shadowColor=luz;g.shadowBlur=18;g.lineWidth=5;g.strokeRect(12,12,488,104);g.shadowBlur=24}
 g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;
 const by=emp?44:66,y=letLim(by+(e.y||0),30,98),max=e.i?330:452;let px=emp?56:60;g.font='bold '+px+'px '+F;
 const w=Math.min(max,g.measureText(text).width);c.maxX=Math.max(0,Math.floor(244-w/2-(e.i?68:0)));const tx=256+letLim(e.x||0,-c.maxX,c.maxX); // maxX: cuánto se pueden mover sin salirse
 g.fillText(text,tx,y,max);if(st==='neon')g.fillText(text,tx,y,max);g.shadowBlur=0;
 if(e.i){g.font='48px sans-serif';g.fillText(e.i,tx-w/2-42,y);g.fillText(e.i,tx+w/2+42,y)}
 if(emp){g.font='bold 26px sans-serif';const tw=Math.min(300,g.measureText(emp).width),x1=486,x0=x1-tw-24,y0=72,y1=104,r=10;
  g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.moveTo(x0+r,y0);g.arcTo(x1,y0,x1,y1,r);g.arcTo(x1,y1,x0,y1,r);g.arcTo(x0,y1,x0,y0,r);g.arcTo(x0,y0,x1,y0,r);g.fill();
  g.fillStyle='#fff';g.textAlign='right';g.fillText(emp,x1-12,y0+17,300)}
 return c}
function signE(text,x,y,z,w,fz,col,emp,est){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(signCanvas(text,col,emp,est))}));
 m.position.set(x,y,z+fz*.3);if(fz<0)m.rotation.y=Math.PI;scene.add(m)}
// Interior del local comercial: vacío al comprarlo; al elegir negocio se monta según el tipo (se reconstruye al mejorar)
function localIn(h,t){const q=h.inner;if(!q)return;
 if(LTYPES[t]&&typeof locQuita==='function')locQuita(h); // el negocio trae sus muebles: los que puso el dueño vuelven al inventario
 const rm=(ms,cs,is)=>{ms.forEach(m=>{scene.remove(m);if(m.geometry)m.geometry.dispose()});const C=new Set(cs),I=new Set(is);
  for(let i=colliders.length-1;i>=0;i--)if(C.has(colliders[i]))colliders.splice(i,1);for(let i=INTERACTS.length-1;i>=0;i--)if(I.has(INTERACTS[i])||I.has(INTERACTS[i].m))INTERACTS.splice(i,1)};
 if(!h.lcl)rm(q.meshes,q.cols,q.meshes);else rm(h.lcl.m,h.lcl.c,h.lcl.i);
 const s0=scene.children.length,c0=colliders.length,i0=INTERACTS.length,T=LTYPES[t]||null,lv=h.lv||1,emp=typeof sucEmp==='function'?sucEmp(h):'';h.signEmp=emp;const cfg=letCfg(h.id);h.signNom=JSON.stringify(cfg); // cfg: nombre y adornos de tu letrero · emp: nombre de la empresa si el local es sucursal (sucEmp, tiendas-negocios.js)
 
 const cx=q.cx,cz=q.cz,fz=q.fz,w=q.w,L=q.d/2-.4,F=(x,y,l,sx,sy,sz,c,s)=>box(cx+x,G+.03+y,cz+fz*l,sx,sy,sz,c,s),cl=()=>pick([0xd9473a,0x3a9ad9,0xe0b020,0x4aa35a,0xe8e8e8,0xff8a3a]),
 P=(x,l,col)=>{const p=person(col);p.position.set(cx+x,G+.03,cz+fz*l);p.rotation.y=fz>0?0:Math.PI;scene.add(p);return p},
 backRows=(c0,n,fn)=>{for(let r=0;r<n;r++)for(let x=-(w-4)/2;x<=(w-4)/2;x+=1.2)F(x,.35+r*.55,-L+.85,.9,.4,.3,fn(),false)},
 till=(x,l)=>{F(x,1.06,l,.6,.35,.45,0x222222,false);F(x-2.4,1.06,l,.5,.3,.4,0xffffff,false)};
 F(0,0,0,w-.8,.02,q.d-.8,T?T.fl:0xe6e1d6,false);
 if(T){let wx=0,wl=-L+1.9;
  if(t==='super'){F(0,0,-L+.35,w-3,2.4,.5,0xcfe6f2,true);backRows(0,4,cl);F(0,2.55,-L+.02,6,.4,.04,0x27ae60,false);
   F(0,0,-L+3.3,5,1,.9,0x8b5a2b,true);F(0,1,-L+3.3,5.2,.06,1.05,0x2f2f2f,false);till(1.5,-L+3.3);
   [-6,-3.6,3.6,6].forEach(x=>{F(x,0,.8,1,.1,6,0x999999,false);for(let r=0;r<3;r++)for(let k=0;k<2;k++){const m=F(x,.1+r*.6,-.7+k*3.1,.95,.4,2.8,cl(),true)}});
   [-2.2,-1.4].forEach(x=>F(x,0,L-.8,.7,.4,.5,0xd9473a,false));F(2.2,0,L-.8,.9,.8,.6,0x999999,false)}
  else if(t==='bar'){wl=-L+1.8;F(0,0,-L+.35,w-3,2.4,.5,0x3a2a1a,true);backRows(0,3,()=>pick([0x2e8b57,0xc0392b,0xe0b020,0x8e44ad,0xdcdcdc]));
   F(0,2.55,-L+.02,7,.2,.04,0xff4d6d,false);F(-5.5,1.6,-L+.05,1.6,.9,.05,0x111111,false);F(5.5,1.6,-L+.05,1.6,.9,.05,0x111111,false);
   F(0,0,-L+3.3,9,1.05,.9,0x5a3a1e,true);F(0,1.05,-L+3.3,9.3,.07,1.1,0x2a1a0e,false);till(1.5,-L+3.3);
   [-3.5,-1.75,0,1.75,3.5].forEach(x=>IA(F(x,0,-L+4.5,.4,.65,.4,0xaa3333,false),'sit'));
   [[-5.5,.8],[5.5,.8],[-5.5,2.8],[5.5,2.8]].forEach(a=>{F(a[0],0,a[1],1.1,.75,1.1,0x6b4a2b,true);[[1,0],[-1,0]].forEach(o=>IA(F(a[0]+o[0]*.95,0,a[1],.45,.5,.45,0x3a2a1a,false),'sit'))});
   F(w/2-1.2,0,L-1,.9,1.5,.5,0x8e44ad,true);F(w/2-1.2,.9,L-1.27,.6,.4,.05,0xffe066,false)}
  else if(t==='ropa'){wx=0;wl=-L+1.3;F(0,0,-L+.35,w-3,2.4,.5,0xf0e8f5,true);backRows(0,4,cl);F(0,2.55,-L+.02,6,.4,.04,0x8a2be2,false);
   F(0,0,-L+2.4,4,1,.9,0xf2f2f2,true);till(.8,-L+2.4);
   [-3.5,3.5].forEach(x=>[.5,2.8].forEach(l=>{F(x,1.5,l,2.4,.05,.05,0x888888,false);F(x-1.1,0,l,.05,1.5,.05,0x888888,false);F(x+1.1,0,l,.05,1.5,.05,0x888888,false);for(let i=-2;i<=2;i++)F(x+i*.45,.8,l,.25,.7,.1,cl(),false)}));
   [-2,2].forEach(x=>P(x,1.5,0xdddddd));
   [-1.5,1.5].forEach(l=>{F(-6.4,0,l,1.5,2.3,1.5,0xb48ad8,true);F(-5.65,0,l,.06,2.1,1.3,0xe9d5f7,false)});F(w/2-1,.3,L-2.5,.1,1.8,1.2,0xdfe6ee,false)}
  else if(t==='muebles'){wx=w/2-1.5;wl=L-2.6;
   [[-5,0x3b6ea5],[5,0xa53b3b]].forEach(a=>{IA(F(a[0],0,1.6,3,.45,1.2,a[1],true),'sit');F(a[0],.45,2.2,3,.6,.3,a[1],false);F(a[0],0,-.2,1.4,.4,.8,0x6b4a2b,true);
    IA(F(a[0],0,-L+2,2,.4,3.2,0xdddddd,true),'bed');F(a[0],.4,-L+2,1.8,.25,3,0xf4f4f4,false);F(a[0],.65,-L+3,1.6,.15,.4,0xffffff,false)});
   F(0,0,-L+.6,3,2.2,.8,0x7a5a3a,true);F(-2.4,0,-L+.6,.3,1.6,.3,0xfffbe0,false);F(2.4,0,-L+.6,.3,1.6,.3,0xfffbe0,false);
   F(0,0,.2,2.4,.8,1.4,0x7a5a3a,true);[[-1.6,.2],[1.6,.2]].forEach(a=>IA(F(a[0],0,a[1],.5,.5,.5,0x3a2a1a,false),'sit'));F(0,.02,.2,3.6,.02,2.4,0xc0584a,false);
   F(wx,0,L-1.2,2,1,.8,0x8b5a2b,true);till(wx+1,L-1.2)}
  else if(t==='pan'){wl=-L+2.3;F(0,0,-L+.7,5,2,1.2,0x9c4a2b,true);F(0,.5,-L+1.32,3,.8,.05,0x1a1a1a,false);F(0,.6,-L+1.35,2.6,.5,.03,0xff9933,false);
   [-5.5,5.5].forEach(x=>{F(x,0,-L+.5,3.5,2.2,.7,0xc08a4a,true);for(let r=0;r<4;r++)for(let i=-1;i<=1;i++)F(x+i*1.1,.3+r*.5,-L+.9,.8,.3,.3,pick([0xc98a4b,0xe0b070,0xa8672b]),false)});
   F(0,0,-L+3.6,5.5,1,.9,0xcfe8f0,true);for(let i=-2;i<=2;i++)F(i*1,1,-L+3.6,.7,.25,.5,pick([0xc98a4b,0xe0b070,0xa8672b]),false);F(0,1.3,-L+3.6,5.7,.05,1,0xeeeeee,false);till(2,-L+3.6);
   [[-5,.8],[5,.8],[-5,2.9],[5,2.9]].forEach(a=>{F(a[0],0,a[1],.9,.75,.9,0xe8d3a8,true);IA(F(a[0]-.9,0,a[1],.4,.5,.4,0x8a5a2b,false),'sit');IA(F(a[0]+.9,0,a[1],.4,.5,.4,0x8a5a2b,false),'sit')})}
  P(wx,wl,0x2255aa);
  const sp=[[-2,1],[2,2.5],[-2,3.3],[2,0],[-2,-.8]];for(let i=0;i<Math.min(lv+1,5);i++)P(sp[i][0],Math.min(sp[i][1],L-.8),pick([0xd9473a,0x3a9ad9,0xe0b020,0x4aa35a,0x888888]));
  signE(cfg.n||T.n,cx,G+3,cz+fz*q.d/2,5,fz,T.c,emp,cfg.e)}
 h.lcl={m:scene.children.slice(s0),c:colliders.slice(c0),i:INTERACTS.slice(i0),t:T?t:''}}

// =================================================================================================
// LOCALES VACÍOS + MODO MUEBLES (vista desde arriba, igual que en los terrenos)
// Los locales en venta (LOCAL_IDS de edificios.js) no traen muebles. Junto a la puerta, por dentro, hay un cuadro de reformas
// (IA 'locmue'): con la E y siendo el dueño se abre el editor de construccion.js con SOLO la herramienta de muebles y borrar.
// El local se trata como un «terreno de mentira» (h.lt) del tamaño del interior; los muebles salen del inventario y se guardan en
// flags.locMue={idCasa:datos} (los mismos datos que bmSer/bmDes de construccion.js). Solo los ve su dueño (no pasa por server.js).
// =================================================================================================
const LOC={on:false,pl:null,cp0:null};
// cuadro de reformas pegado a la pared de la entrada (al lado derecho de la puerta). Se llama desde house() (edificios.js) solo para los locales
function locPanel(px,cz,fz,w,d,id){
 const x=px+2.25,z=cz+fz*(d/2-.24),B=(dx,y,dz,sx,sy,sz,c)=>box(x+dx,G+y,z+fz*dz,sx,sy,sz,c,false);
 const m=B(0,.95,0,1,1.2,.08,0x2a4d7a);B(0,1.05,-.05,.84,1,.02,0xe8f0fa);
 B(-.22,1.55,-.065,.3,.12,.02,0x8b5a2b);B(.15,1.5,-.065,.36,.2,.02,0x3b6ea5);B(-.15,1.15,-.065,.5,.28,.02,0x7a3f30);B(.28,1.12,-.065,.2,.2,.02,0x4aa35a);
 B(0,.8,-.06,.9,.06,.02,0xd4af37); // rótulo dorado
 m.userData.hid=id;IA(m,'locmue')}
IDEF.locmue={txt:o=>'E: amueblar tu local · vista desde arriba',act:o=>locEdit(HOUSES[o.m.userData.hid])};
function locEdit(h){
 if(!h||!h.owned){toast('🔒 Solo el dueño del local puede amueblarlo');return}
 if(h.lcl&&h.lcl.t){toast('🏪 Este local ya tiene un negocio montado: sus muebles vienen puestos');return}
 if(typeof bmEnter!=='function'){toast('Falta actualizar construccion.js');return}
 bmEnter(locT(h))}
// «terreno de mentira» con la rejilla de 3 m dentro del local (centrado, w×d del interior). by = altura del suelo del local (los muebles se apoyan en by+.14)
function locT(h){if(h.lt)return h.lt;const q=h.inner;h.lt={id:'L'+h.id,local:h,owned:true,x:q.cx,z:q.cz,w:q.w,d:q.d,by:G-.09};bmData(h.lt);return h.lt}
// guarda los muebles del local en la partida (flags se guarda solo)
function locSave(t){const h=t.local,o=bmSer(t);flags.locMue=flags.locMue||{};if(o)flags.locMue[h.id]=o;else delete flags.locMue[h.id];h._lsrc=o||null}
// el dueño monta un negocio: sus muebles vuelven al inventario
function locQuita(h){const t=h.lt;if(!t||!t.b||!t.b.m.size)return;if(typeof BM!=='undefined'&&BM.on&&BM.t===t)bmExit();bmFReturn(t);bmRebuild(t);locSave(t);toast('🛋️ Los muebles que habías puesto vuelven a tu inventario')}
// mientras amueblas se corta todo lo que hay por encima de 3 m (techo, plantas de arriba, tejado) con un plano de corte; al salir se quita
function locClip(on){if(on===LOC.on)return;LOC.on=on;document.body.classList.toggle('bmloc',on);
 if(on){LOC.cp0=ren.clippingPlanes;LOC.pl=LOC.pl||new THREE.Plane(new THREE.Vector3(0,-1,0),G+3.09);ren.clippingPlanes=[LOC.pl]}else ren.clippingPlanes=LOC.cp0||[]}
// cada segundo: pone o quita los muebles de tus locales según flags.locMue (así también salen al cargar la partida)
function locTick(){if(typeof flags==='undefined'||!flags||typeof bmDes!=='function'||typeof HOUSES==='undefined')return;
 const d=flags.locMue||{};
 for(const h of HOUSES){if(!h.local||!h.inner)continue;const s=(h.owned&&!(h.lcl&&h.lcl.t)&&d[h.id])||null;if((h._lsrc||null)===s)continue;
  if(typeof BM!=='undefined'&&BM.on&&BM.t===h.lt)continue; // no toques lo que estás editando
  h._lsrc=s;const t=locT(h);t.b=null;bmData(t);if(s)bmDes(t,s);else bmRebuild(t)}}
setInterval(locTick,1000);
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:'body.bmloc #bmLvs,body.bmloc #bmBz,body.bmloc #bmTools button[data-w],body.bmloc #bmTools button[data-s]{display:none!important}'}));
