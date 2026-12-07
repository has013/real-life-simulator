'use strict';
/* =================================================================================================
   COCHES DE MARCA (se carga justo después de mundo-base.js)
   Aquí están los modelos nuevos: sus medidas, su carrocería 3D y su precio en el concesionario.
   Usa SPEC, SE, packM, paintMat… de mundo-base.js. Para añadir un coche, copia una línea de CARX.
   Campos: nm nombre · l largo · w ancho · h altura (como el resto de SPEC) · max velocidad · acc aceleración
           tank depósito (L) · k consumo · upm multiplicador de precio del taller · ic icono · pr precio · col color
           fuel combustible ('gasolina'; más adelante 'hibrido' o 'electrico')
   P (carrocería): wr radio de rueda · yb altura del bajo · bh alto del cuerpo · bn redondez del cuerpo (más alto = más cuadrado)
           cab alto de cabina · cl largo de cabina (fracción de l) · cz posición de cabina (fracción de l, negativo = atrás)
           cn redondez de cabina · cw ancho de cabina (fracción de w) · ex lista de detalles (ver carMeshX)
   ================================================================================================= */
const CARX={
 // ---- Toiota ----
 yariz:{nm:'Toiota Yariz',l:3.95,w:1.7,h:.8,max:25,acc:11,tank:38,k:.0027,upm:1,ic:'🚗',pr:9000,col:0xd94a3a,
  P:{wr:.32,yb:.3,bh:.55,bn:4,cab:.62,cl:.56,cz:-.1,cn:3.2,cw:.88,ex:[]}},
 corolo:{nm:'Toiota Corolo',l:4.4,w:1.78,h:.8,max:30,acc:10,tank:48,k:.0033,upm:1.1,ic:'🚗',pr:14000,col:0xe8e8ec,
  P:{wr:.33,yb:.3,bh:.58,bn:4.2,cab:.6,cl:.56,cz:-.08,cn:3.4,cw:.88,ex:['roofspoiler']}},
 ravo:{nm:'Toiota Ravo',l:4.6,w:1.85,h:1,max:31,acc:9,tank:60,k:.0042,upm:1.3,ic:'🚙',pr:24000,col:0x3a5a40,
  P:{wr:.38,yb:.42,bh:.7,bn:4.4,cab:.62,cl:.62,cz:-.08,cn:4.4,cw:.88,ex:['suv','rails']}},
 hilax:{nm:'Toiota Hilax',l:5.3,w:1.9,h:1.05,max:29,acc:8,tank:80,k:.0048,upm:1.5,ic:'🛻',pr:27000,col:0xb8bcc2,
  P:{wr:.4,yb:.45,bh:.7,bn:4,cab:.62,cl:.34,cz:.14,cn:3.6,cw:.88,ex:['pickup']}},
 soupra:{nm:'Toiota Soupra',l:4.4,w:1.9,h:.6,max:50,acc:21,tank:52,k:.005,upm:2.2,ic:'🏎️',pr:48000,col:0xc0281e,
  P:{wr:.33,yb:.24,bh:.5,bn:3.4,cab:.4,cl:.4,cz:-.08,cn:3,cw:.86,ex:['coupe']}},
 landcruzer:{nm:'Toiota Land Cruzer',l:4.9,w:1.95,h:1.2,max:28,acc:7,tank:110,k:.0058,upm:1.8,ic:'🚙',pr:55000,col:0x2f3438,
  P:{wr:.46,yb:.55,bh:.9,bn:7,cab:.7,cl:.62,cz:-.07,cn:7,cw:.88,ex:['offroad']}},
 // ---- Volksvaguen ----
 polou:{nm:'Volksvaguen Polou',l:3.95,w:1.7,h:.8,max:26,acc:10,tank:40,k:.0029,upm:1,ic:'🚗',pr:9500,col:0x2a6fb8,
  P:{wr:.32,yb:.3,bh:.56,bn:5,cab:.6,cl:.58,cz:-.12,cn:4,cw:.88,ex:['roofspoiler']}},
 golfo:{nm:'Volksvaguen Golfo',l:4.3,w:1.78,h:.8,max:32,acc:11,tank:50,k:.0034,upm:1.2,ic:'🚗',pr:15500,col:0x9aa0a6,
  P:{wr:.33,yb:.3,bh:.58,bn:5,cab:.62,cl:.6,cz:-.1,cn:4,cw:.88,ex:['roofspoiler','redline']}},
 pasat:{nm:'Volksvaguen Pasat',l:4.8,w:1.82,h:.8,max:34,acc:10,tank:58,k:.0037,upm:1.3,ic:'🚘',pr:21000,col:0x1d2a3d,
  P:{wr:.34,yb:.3,bh:.6,bn:3.8,cab:.56,cl:.46,cz:-.06,cn:3.6,cw:.88,ex:['sedan']}},
 tiguan:{nm:'Volksvaguen Tigüan',l:4.5,w:1.85,h:1,max:32,acc:9.5,tank:60,k:.0042,upm:1.3,ic:'🚙',pr:26000,col:0x6b2430,
  P:{wr:.37,yb:.4,bh:.68,bn:4.4,cab:.6,cl:.6,cz:-.07,cn:4.4,cw:.88,ex:['suv','rails']}},
 beatle:{nm:'Volksvaguen Beatle',l:4.1,w:1.6,h:.8,max:24,acc:8,tank:40,k:.0032,upm:1,ic:'🐞',pr:17000,col:0xe3c24a,
  P:{wr:.3,yb:.28,bh:.5,bn:2.6,cab:.62,cl:.52,cz:-.02,cn:2.4,cw:.84,ex:[]}}, // su forma está en carMeshBeetle
 // (la Califurnia es la furgoneta 'van' de mundo-base.js: aquí solo se le cambia el nombre y se le pone la franja)
 // ---- SIAT ----
 ibitza:{nm:'SIAT Ibitza',l:4.05,w:1.72,h:.8,max:27,acc:10.5,tank:40,k:.0029,upm:1,ic:'🚗',pr:9000,col:0xf0a020,
  P:{wr:.32,yb:.3,bh:.56,bn:4,cab:.56,cl:.56,cz:-.1,cn:3,cw:.88,ex:['stripe']}},
 leyon:{nm:'SIAT Leyón',l:4.3,w:1.8,h:.8,max:33,acc:11.5,tank:50,k:.0035,upm:1.2,ic:'🚗',pr:14500,col:0x8a1f2a,
  P:{wr:.33,yb:.3,bh:.56,bn:3.6,cab:.56,cl:.55,cz:-.07,cn:3,cw:.88,ex:['ledbar']}},
 ateka:{nm:'SIAT Ateka',l:4.4,w:1.84,h:1,max:30,acc:9,tank:55,k:.004,upm:1.3,ic:'🚙',pr:19000,col:0x4a7a9a,
  P:{wr:.36,yb:.4,bh:.66,bn:4,cab:.62,cl:.6,cz:-.06,cn:4,cw:.88,ex:['suv','ledbar']}},
 alhambro:{nm:'SIAT Alhambro',l:4.8,w:1.9,h:1.1,max:28,acc:7.5,tank:70,k:.0044,upm:1.4,ic:'🚐',pr:25000,col:0xd8d8d0,
  P:{wr:.34,yb:.3,bh:.66,bn:4.2,cab:.85,cl:.78,cz:-.06,cn:3.6,cw:.9,ex:['mpv','rails']}}
};
const CARX_ORDER=Object.keys(CARX);

// Se añaden a SPEC con el mismo formato que los coches de mundo-base.js
CARX_ORDER.forEach(k=>{const c=CARX[k];SPEC[k]={l:c.l,w:c.w,h:c.h,cab:c.P.cab,max:c.max,acc:c.acc,tank:c.tank,k:c.k,name:c.nm,fuel:'gasolina',P:c.P}});
['hatch','sport','van','truck','moto'].forEach(k=>{SPEC[k].fuel='gasolina'}); // los demás también llevan combustible
SPEC.van.name='Volksvaguen Califurnia'; // la furgoneta de siempre

// Carrocería 3D de los modelos de CARX (mismas luces y haces que el resto de coches)
function carMeshX(t,col){
 const s=SPEC[t],q=s.P,w=s.w,l=s.l,wr=q.wr,yb=q.yb,bh=q.bh,cy=yb+bh,cab=q.cab,cl=q.cl*l,cz=q.cz*l,ex=q.ex||[],has=e=>ex.indexOf(e)>=0,
 wz=l*.32,ww=has('offroad')||has('pickup')?.3:.26,
 Pn=[],G=[],H=[],T=[],K=[],p=(g,c)=>Pn.push([g,c==null?col:c]),
 A=(sx,sy,sz,x,y,z,c)=>{K.push([new THREE.BoxGeometry(sx,sy,sz).translate(x,y,z),c])},
 PB=(sx,sy,sz,x,y,z)=>{p(new THREE.BoxGeometry(sx,sy,sz).translate(x,y,z))},
 Cy=(r,wd,x,y,z,c)=>{const g=new THREE.CylinderGeometry(r,r,wd,18);g.rotateZ(Math.PI/2);g.translate(x,y,z);K.push([g,c])},
 CZ=(r,wd,x,y,z,c)=>{const g=new THREE.CylinderGeometry(r,r,wd,18);g.rotateX(Math.PI/2);g.translate(x,y,z);K.push([g,c])};
 let hy=yb+bh*.62,ty=yb+bh*.7,hx=w*.34,tx=w*.32;
 // cuerpo, cabina de cristal y techo
 p(SE(w,bh,l,q.bn,0,yb+bh/2,0));
 G.push([SE(w*q.cw,cab,cl,q.cn,0,cy+cab*.42,cz),0]);
 p(SE(w*q.cw*.92,cab*.28,cl*.9,q.cn,0,cy+cab*.9,cz));
 // ruedas
 [-1,1].forEach(m=>[-1,1].forEach(z=>{Cy(wr,ww,m*(w/2-.05),wr,z*wz,0x151515);Cy(wr*.6,ww+.02,m*(w/2-.05),wr,z*wz,0xb8bcc2)}));
 // parachoques, parrilla, matrícula
 const bc=has('offroad')?0x1a1a1a:0x2a2a2a;
 K.push([SE(w,.16,.18,3.5,0,yb+.08,l/2-.04),bc],[SE(w,.16,.18,3.5,0,yb+.08,-l/2+.04),bc]);
 A(w*.4,.14,.06,0,yb+bh*.4,l/2,0x111111);
 A(.5,.12,.04,0,yb+.14,-l/2-.07,0xffffff);
 // faros y pilotos
 [-1,1].forEach(m=>{H.push([SE(.34,.14,.1,3,m*hx,hy,l/2-.04),0]);if(!has('ledbar'))T.push([SE(.46,.1,.08,3,m*tx,ty,-l/2+.03),0])});
 if(has('ledbar'))T.push([SE(w*.82,.07,.07,3,0,ty,-l/2+.03),0]);
 // detalles de cada tipo de carrocería
 if(has('roofspoiler'))p(SE(w*.66,.05,.2,3,0,cy+cab*.72,cz-cl/2+.08));
 if(has('redline'))A(w*.38,.025,.04,0,yb+bh*.58,l/2+.005,0xcc1111);
 if(has('stripe')){const hl=l/2-(cz+cl/2)-.25,zh=cz+cl/2+.12+hl/2;[-1,1].forEach(m=>A(.12,.02,hl,m*.12,cy+.005,zh,0xffffff))}
 if(has('sedan')){p(SE(w*.7,.05,.22,3,0,cy+.03,-l/2+.3));A(w*.55,.03,.03,0,yb+bh*.5,-l/2+.01,0xc4c4c4)}
 if(has('suv')){K.push([SE(w+.02,.16,l*.72,3,0,yb+.1,0),0x26282b])}
 if(has('rails'))[-1,1].forEach(m=>A(.05,.05,cl*.85,m*w*.3,cy+cab*1.07,cz,0x222222));
 if(has('pickup')){const cr=cz-cl/2,bl=cr+l/2,bz=(cr-l/2)/2;
  A(w*.86,.05,bl-.1,0,cy+.01,bz,0x242424);[-1,1].forEach(m=>PB(.08,.36,bl,m*(w/2-.06),cy+.16,bz));
  PB(w*.9,.4,.08,0,cy+.18,-l/2+.04);PB(w*.9,.4,.08,0,cy+.18,cr+.06);
  K.push([SE(w,.16,.18,3.5,0,yb+.08,l/2-.04),0xb8bcc2])}
 if(has('coupe')){K.push([SE(w*.9,.06,.4,3,0,cy+.26,-l/2+.32),0x111111]);
  p(SE(.34,.03,cl*.9,3,0,cy+cab*1.04,cz),0xffffff);
  [-1,1].forEach(m=>{K.push([SE(.06,.25,.1,3,m*w*.3,cy+.12,-l/2+.32),0x111111]);CZ(.05,.12,m*.4,yb+.05,-l/2-.03,0xb8bcc2);A(.06,.08,l*.4,m*(w/2),yb+.08,0,0x111111)})}
 if(has('offroad')){CZ(.42,.26,.45,yb+bh*.75,-l/2-.16,0x151515);CZ(.26,.28,.45,yb+bh*.75,-l/2-.16,0xb8bcc2);
  A(w*.7,.08,.08,0,yb+.42,l/2+.07,0x1a1a1a);A(w*.7,.08,.08,0,yb+.62,l/2+.07,0x1a1a1a);
  [-1,1].forEach(m=>{A(.07,.4,.07,m*w*.33,yb+.42,l/2+.06,0x1a1a1a);A(.04,.06,cl*.9,m*w*.32,cy+cab*1.1,cz,0x222222);
   [-1,1].forEach(z=>A(.14,.08,wr*2+.25,m*(w/2+.02),yb+bh*.78,z*wz,0x1a1a1a))});
  [-.4,0,.4].forEach(m=>A(w*.64,.04,.05,0,cy+cab*1.1,cz+m*cl,0x222222));
  A(.07,.6,.07,w*.46,cy+cab*.55,cz+cl/2-.15,0x1a1a1a)}
 if(has('mpv')){[-1,1].forEach(m=>{[cl*.1,-cl*.3].forEach(z=>A(.03,bh*.7,.03,m*(w/2+.005),yb+bh*.52,cz+z,0x1c1c1c));A(.03,.03,cl*.4,m*(w/2+.005),yb+bh*.82,cz-cl*.1,0x1c1c1c)});
  p(SE(w*.7,.05,.2,3,0,cy+cab*.78,cz-cl/2+.06))}
 return carAsm(Pn,G,H,T,K,hx,hy,l/2,tx,ty,-l/2)}

// Monta el grupo 3D con luces y haces: hx/hy/hz = faro (hz = z del faro), tx/ty/tz = piloto
function carAsm(Pn,G,H,T,K,hx,hy,hz,tx,ty,tz){
 const g=new THREE.Group();[[Pn,paintMat],[G,glassMat],[H,headMat],[T,tailMat],[K,carMat]].forEach(a=>{if(a[0].length)g.add(packM(a[0],a[1]))});
 const bm=new THREE.Group();bm.visible=false;
 [-1,1].forEach(m=>{const b=new THREE.Mesh(beamGeo,beamMat);b.position.set(m*hx,hy,hz-.02);bm.add(b);
  const gh=new THREE.Mesh(glowGeo,glowH);gh.position.set(m*hx,hy,hz+.04);g.add(gh);
  const gt=new THREE.Mesh(glowGeo,glowT);gt.rotation.y=Math.PI;gt.position.set(m*tx,ty,tz-.05);g.add(gt)});
 g.add(bm);g.userData.beams=bm;return g}

// Volksvaguen Beatle: escarabajo clásico con su propia silueta (capó que cae, aletas separadas, estribos, techo en cúpula, parachoques cromados)
function carMeshBeetle(col){
 const w=SPEC.beatle.w,l=SPEC.beatle.l,Pn=[],G=[],H=[],T=[],K=[],p=(g,c)=>Pn.push([g,c==null?col:c]),CH=0xcfd2d6,
 A=(sx,sy,sz,x,y,z,c)=>{K.push([new THREE.BoxGeometry(sx,sy,sz).translate(x,y,z),c])},
 Cy=(r,wd,x,y,z,c)=>{const g=new THREE.CylinderGeometry(r,r,wd,18);g.rotateZ(Math.PI/2);g.translate(x,y,z);K.push([g,c])},
 CZ=(r,wd,x,y,z,c)=>{const g=new THREE.CylinderGeometry(r,r,wd,18);g.rotateX(Math.PI/2);g.translate(x,y,z);K.push([g,c])};
 // carrocería: bañera central, capó delantero que cae, tapa del motor que cae por detrás
 p(SE(w*.9,.55,l*.92,3,0,.62,0));
 p(SE(w*.78,.3,1.3,2.6,0,.82,1.3,.22));
 p(SE(w*.78,.4,1.4,2.6,0,.85,-1.25,-.3));
 // aletas redondas, delanteras y traseras
 [-1,1].forEach(m=>{p(SE(.45,.42,1.15,2.4,m*(w/2-.2),.62,1.18,.12));p(SE(.5,.5,1.3,2.4,m*(w/2-.22),.66,-1.18,-.1))});
 // cabina en cúpula: cristal, techo y pilar trasero con ventanita
 G.push([SE(w*.78,.52,1.7,2.4,0,1.2,.05),0]);
 p(SE(w*.74,.16,1.3,2.4,0,1.47,-.1));
 p(SE(w*.72,.46,.6,2.4,0,1.12,-.98));
 G.push([SE(.55,.2,.05,3,0,1.15,-1.29),0]);
 [-1,1].forEach(m=>A(.04,.4,.04,m*(w*.39+.005),1.2,-.35,0x1a1a1a));
 // estribos negros, parachoques cromados con topes, tubo de escape
 [-1,1].forEach(m=>{A(.3,.05,1.5,m*(w/2-.1),.3,0,0x1a1a1a);A(.03,.03,1.5,m*(w/2+.03),.33,0,CH);
  A(.06,.22,.06,m*.42,.4,l/2-.01,CH);A(.06,.22,.06,m*.42,.4,-l/2+.01,CH)});
 K.push([SE(w*.96,.1,.14,3,0,.36,l/2-.04),CH],[SE(w*.96,.1,.14,3,0,.36,-l/2+.04),CH]);
 CZ(.04,.12,.28,.3,-l/2-.03,CH);A(.45,.11,.03,0,.56,-l/2-.05,0xffffff);
 // detalles del capó: manilla y emblema
 A(.1,.03,.06,0,.9,1.55,CH);A(.09,.09,.02,0,.88,1.88,CH);
 // ruedas con tapacubos cromados (dentro de las aletas)
 [-1,1].forEach(m=>[-1,1].forEach(z=>{Cy(.3,.2,m*(w/2-.08),.3,z*1.2,0x151515);Cy(.19,.22,m*(w/2-.08),.3,z*1.2,CH);Cy(.05,.24,m*(w/2-.08),.3,z*1.2,0x888c92)}));
 // faros redondos sobre las aletas con marco cromado, y pilotos pequeños detrás
 [-1,1].forEach(m=>{CZ(.17,.08,m*(w/2-.25),.92,1.62,CH);H.push([SE(.26,.26,.12,2.2,m*(w/2-.25),.92,1.67),0]);T.push([SE(.2,.12,.1,2.5,m*(w/2-.3),.86,-1.78),0])});
 return carAsm(Pn,G,H,T,K,w/2-.25,.92,1.67,w/2-.3,.86,-1.8)}

// carMesh de mundo-base.js pasa por aquí: los modelos nuevos usan carMeshX; la furgoneta recibe aspecto camper (franja lateral)
const carMesh0=carMesh;
carMesh=function(t,col){
 if(t==='beatle')return carMeshBeetle(col);
 if(CARX[t])return carMeshX(t,col);
 const g=carMesh0(t,col);
 if(t==='van'){const w=SPEC.van.w,L=[];[-1,1].forEach(m=>{L.push([new THREE.BoxGeometry(.02,.1,4.1).translate(m*(w/2+.03),.9,-.1),0xeceae4]);L.push([new THREE.BoxGeometry(.02,.05,4.1).translate(m*(w/2+.03),.76,-.1),0xe08a1e])});g.add(packM(L,carMat))}
 return g};
