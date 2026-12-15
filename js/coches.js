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
 yariz:{nm:'Toiota Yariz',l:3.94,w:1.74,h:.8,max:25,acc:11,tank:38,k:.0027,upm:1,ic:'🚗',pr:9000,col:0xd94a3a,
  P:{wr:.32,yb:.3,bh:.55,bn:4,cab:.62,cl:.56,cz:-.1,cn:3.2,cw:.88,ex:[]}},
 corolo:{nm:'Toiota Corolo',l:4.37,w:1.79,h:.8,max:30,acc:10,tank:48,k:.0033,upm:1.1,ic:'🚗',pr:14000,col:0xe8e8ec,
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
 polou:{nm:'Volksvaguen Polou',l:4.07,w:1.75,h:.8,max:26,acc:10,tank:40,k:.0029,upm:1,ic:'🚗',pr:9500,col:0x2a6fb8,
  P:{wr:.32,yb:.3,bh:.56,bn:5,cab:.6,cl:.58,cz:-.12,cn:4,cw:.88,ex:['roofspoiler']}},
 golfo:{nm:'Volksvaguen Golfo',l:4.28,w:1.79,h:.8,max:32,acc:11,tank:50,k:.0034,upm:1.2,ic:'🚗',pr:15500,col:0x9aa0a6,
  P:{wr:.33,yb:.3,bh:.58,bn:5,cab:.62,cl:.6,cz:-.1,cn:4,cw:.88,ex:['roofspoiler','redline']}},
 pasat:{nm:'Volksvaguen Pasat',l:4.77,w:1.83,h:.8,max:34,acc:10,tank:58,k:.0037,upm:1.3,ic:'🚘',pr:21000,col:0x1d2a3d,
  P:{wr:.34,yb:.3,bh:.6,bn:3.8,cab:.56,cl:.46,cz:-.06,cn:3.6,cw:.88,ex:['sedan']}},
 tiguan:{nm:'Volksvaguen Tigüan',l:4.5,w:1.85,h:1,max:32,acc:9.5,tank:60,k:.0042,upm:1.3,ic:'🚙',pr:26000,col:0x6b2430,
  P:{wr:.37,yb:.4,bh:.68,bn:4.4,cab:.6,cl:.6,cz:-.07,cn:4.4,cw:.88,ex:['suv','rails']}},
 beatle:{nm:'Volksvaguen Beatle',l:4.06,w:1.54,h:.8,max:24,acc:8,tank:40,k:.0032,upm:1,ic:'🐞',pr:17000,col:0xe3c24a,
  P:{wr:.3,yb:.28,bh:.5,bn:2.6,cab:.62,cl:.52,cz:-.02,cn:2.4,cw:.84,ex:[]}}, // su forma está en carMeshBeetle
 // (la Califurnia es la furgoneta 'van' de mundo-base.js: aquí solo se le cambia el nombre y se le pone la franja)
 // ---- SIAT ----
 ibitza:{nm:'SIAT Ibitza',l:4.06,w:1.78,h:.8,max:27,acc:10.5,tank:40,k:.0029,upm:1,ic:'🚗',pr:9000,col:0xf0a020,
  P:{wr:.32,yb:.3,bh:.56,bn:4,cab:.56,cl:.56,cz:-.1,cn:3,cw:.88,ex:['stripe']}},
 leyon:{nm:'SIAT Leyón',l:4.37,w:1.8,h:.8,max:33,acc:11.5,tank:50,k:.0035,upm:1.2,ic:'🚗',pr:14500,col:0x8a1f2a,
  P:{wr:.33,yb:.3,bh:.56,bn:3.6,cab:.56,cl:.55,cz:-.07,cn:3,cw:.88,ex:['ledbar']}},
 ateka:{nm:'SIAT Ateka',l:4.4,w:1.84,h:1,max:30,acc:9,tank:55,k:.004,upm:1.3,ic:'🚙',pr:19000,col:0x4a7a9a,
  P:{wr:.36,yb:.4,bh:.66,bn:4,cab:.62,cl:.6,cz:-.06,cn:4,cw:.88,ex:['suv','ledbar']}},
 alhambro:{nm:'SIAT Alhambro',l:4.8,w:1.9,h:1.1,max:28,acc:7.5,tank:70,k:.0044,upm:1.4,ic:'🚐',pr:25000,col:0xd8d8d0,
  P:{wr:.34,yb:.3,bh:.66,bn:4.2,cab:.85,cl:.78,cz:-.06,cn:3.6,cw:.9,ex:['mpv','rails']}},
 // ---- Furgonetas de empresa (furgón cerrado; su forma está en CARY.transporte; la usan también los empleados, ver empleados.js) ----
 transporte:{nm:'Furgo de transporte',l:5.4,w:2,h:1.25,max:27,acc:6.5,tank:80,k:.005,upm:1.4,ic:'🚐',pr:22000,col:0xf4f4f4,
  P:{wr:.36,yb:.3,bh:.8,bn:4.4,cab:.9,cl:.7,cz:.1,cn:3.6,cw:.95,ex:[]}},
 // Camión de empresa: el mismo modelo que el camión de la autopista (carMeshTruck, caja blanca con franja del color elegido) y sus mismas medidas (SPEC.truck, ver abajo)
 camion:{nm:'Camión de empresa',l:9,w:2.5,h:1.6,max:18,acc:4,tank:200,k:.0075,upm:1.8,ic:'🚚',pr:45000,col:0x1f4e9c,
  P:{wr:.5,yb:.4,bh:1.2,bn:6,cab:1.2,cl:.2,cz:.4,cn:4,cw:.95,ex:[]}}
};
const CARX_ORDER=Object.keys(CARX);

// Se añaden a SPEC con el mismo formato que los coches de mundo-base.js
CARX_ORDER.forEach(k=>{const c=CARX[k];SPEC[k]={l:c.l,w:c.w,h:c.h,cab:c.P.cab,max:c.max,acc:c.acc,tank:c.tank,k:c.k,name:c.nm,fuel:'gasolina',P:c.P}});
['hatch','sport','van','truck','moto'].forEach(k=>{SPEC[k].fuel='gasolina'}); // los demás también llevan combustible
SPEC.van.name='Volksvaguen Califurnia'; // la furgoneta de siempre
if(SPEC.truck)SPEC.camion=Object.assign({},SPEC.truck,{name:CARX.camion.nm,fuel:'gasolina',P:CARX.camion.P}); // el camión de empresa conduce y choca como el camión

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

// ---- Carrocería por secciones ("loft") ----
// Cada sección = [z, semiancho, y de abajo, y de arriba, redondez de arriba, redondez de abajo] y van ordenadas de ATRÁS a DELANTE.
// Entre secciones se suaviza (Catmull-Rom) y los extremos se cierran con tapas planas. Devuelve dos geometrías: cuerpo y tapas.
function loftSmooth(sc,sub){const cr=(a,b,c,d,t)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t),o=[];
 for(let i=0;i<sc.length-1;i++){const a=sc[Math.max(i-1,0)],b=sc[i],c=sc[i+1],d=sc[Math.min(i+2,sc.length-1)];
  for(let k=0;k<sub;k++){const t=k/sub;o.push(b.map((_,m)=>m===0?b[0]+(c[0]-b[0])*t:cr(a[m],b[m],c[m],d[m],t)))}}
 o.push(sc[sc.length-1]);return o}
function loft(sc,seg,sub){seg=seg||28;const S=loftSmooth(sc,sub||5),P=[],I=[],
 pt=(s,j)=>{const t=j/seg*Math.PI*2,c=Math.cos(t),sn=Math.sin(t),e=2/(sn>=0?s[4]:s[5]),ym=(s[2]+s[3])/2,hh=(s[3]-s[2])/2;
  return [Math.sign(c)*Math.pow(Math.abs(c),e)*s[1],ym+Math.sign(sn)*Math.pow(Math.abs(sn),e)*hh,s[0]]};
 S.forEach(s=>{for(let j=0;j<seg;j++)P.push.apply(P,pt(s,j))});
 for(let i=0;i<S.length-1;i++)for(let j=0;j<seg;j++){const j2=(j+1)%seg,a=i*seg+j,b=i*seg+j2,c=(i+1)*seg+j2,d=(i+1)*seg+j;I.push(a,b,c,a,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
 const C=[],N=[];[[S[0],-1],[S[S.length-1],1]].forEach(a=>{const s=a[0],sg=a[1],ym=(s[2]+s[3])/2;
  for(let j=0;j<seg;j++){const p1=pt(s,j),p2=pt(s,(j+1)%seg),q=sg>0?[p1,p2]:[p2,p1];C.push(0,ym,s[0],q[0][0],q[0][1],q[0][2],q[1][0],q[1][1],q[1][2]);for(let k=0;k<3;k++)N.push(0,0,sg)}});
 const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(C,3));cg.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
 return [g,cg]}

// ---- Volksvaguen Beatle: escarabajo clásico (4,06 m de largo, 1,54 de ancho, 1,50 de alto, distancia entre ejes 2,40) ----
function carMeshBeetle(col){
 const w=SPEC.beatle.w,l=SPEC.beatle.l,Pn=[],G=[],H=[],T=[],K=[],CH=0xcfd2d6,
 LP=(sc,c,sg,sb)=>{loft(sc,sg,sb).forEach(g=>Pn.push([g,c==null?col:c]))},
 LG=(sc,sg,sb)=>{loft(sc,sg,sb).forEach(g=>G.push([g,0]))},
 A=(sx,sy,sz,x,y,z,c)=>{K.push([new THREE.BoxGeometry(sx,sy,sz).translate(x,y,z),c])},
 Cy=(r,wd,x,y,z,c)=>{const g=new THREE.CylinderGeometry(r,r,wd,20);g.rotateZ(Math.PI/2);g.translate(x,y,z);K.push([g,c])},
 CZ=(r,wd,x,y,z,c)=>{const g=new THREE.CylinderGeometry(r,r,wd,20);g.rotateX(Math.PI/2);g.translate(x,y,z);K.push([g,c])};
 // cuerpo inferior con las aletas: [z, semiancho, abajo, arriba, redondez arriba, redondez abajo]
 LP([[-1.98,.45,.42,.72,3,5],[-1.88,.58,.36,.80,3.4,6],[-1.65,.70,.28,.88,3.8,6],[-1.35,.76,.24,.93,4,6],[-1.1,.77,.23,.96,4,6],
  [-.6,.75,.22,.97,4,6],[-.1,.75,.22,.98,4,6],[.4,.75,.22,.98,4,6],[.85,.76,.23,.96,4,6],[1.2,.77,.24,.93,4,6],
  [1.55,.73,.27,.89,4,6],[1.8,.62,.33,.82,3.6,6],[1.93,.54,.37,.77,3.2,6],[1.99,.44,.40,.72,3,5]]);
 // cabina: cristales (parabrisas muy inclinado, cúpula) + techo + zaga maciza con ventanita
 LG([[-.6,.5,.90,1.40,2.4,4],[-.3,.55,.90,1.47,2.4,4],[.05,.58,.90,1.49,2.4,4],[.3,.58,.90,1.42,2.4,4],[.55,.58,.90,1.24,2.4,4],[.8,.57,.90,1.04,2.4,4],[.92,.56,.90,.97,2.4,4]]);
 LP([[-.6,.30,1.31,1.412,2.6,3],[-.3,.40,1.38,1.482,2.6,3],[.05,.42,1.40,1.502,2.6,3],[.3,.38,1.33,1.432,2.6,3]]);
 LP([[-1.32,.40,.90,.97,2.4,4],[-1.2,.47,.90,1.07,2.4,4],[-1.05,.52,.90,1.20,2.4,4],[-.85,.54,.90,1.31,2.4,4],[-.62,.53,.90,1.40,2.4,4]]);
 G.push([SE(.5,.16,.06,3,0,1.145,-1.12,.71),0]);

 // bajos, estribos negros con filete cromado, parachoques cromados con topes, escape, matrícula
 A(1.2,.04,3.5,0,.2,0,0x151515);
 [-1,1].forEach(m=>{A(.2,.05,1.15,m*.7,.27,0,0x1a1a1a);A(.02,.02,1.15,m*.8,.27,0,CH);
  A(.05,.2,.07,m*.44,.38,2.03,CH);A(.05,.2,.07,m*.44,.38,-2.03,CH);
  K.push([SE(.1,.1,.4,3,m*.64,.37,1.9),CH],[SE(.1,.1,.4,3,m*.64,.37,-1.9),CH])});
 K.push([SE(1.32,.1,.1,4,0,.37,2.03),CH],[SE(1.32,.1,.1,4,0,.37,-2.03),CH]);
 CZ(.04,.12,.28,.3,-2.06,CH);A(.45,.11,.03,0,.5,-2.0,0xffffff);
 // manilla y emblema del capó
 A(.12,.025,.08,0,.915,1.4,CH);A(.1,.1,.02,0,.66,1.995,CH);
 // ruedas con sombra de paso de rueda, neumático, tapacubos cromado y tapa central
 [-1,1].forEach(m=>[-1,1].forEach(z=>{Cy(.36,.02,m*.775,.36,z*1.2,0x0a0a0a);Cy(.31,.16,m*.71,.31,z*1.2,0x151515);Cy(.19,.2,m*.71,.31,z*1.2,CH);Cy(.05,.22,m*.71,.31,z*1.2,0x888c92)}));
 // faros redondos que sobresalen de las aletas, con marco cromado; pilotos pequeños detrás
 [-1,1].forEach(m=>{CZ(.135,.04,m*.52,.84,1.83,CH);H.push([SE(.24,.24,.22,2.2,m*.52,.84,1.8),0]);T.push([SE(.2,.1,.12,2.5,m*.6,.76,-1.74),0])});
 return carAsm(Pn,G,H,T,K,.52,.84,1.9,.6,.76,-1.8)}

// ---- Coches de 4 ruedas modernos por secciones (hatchbacks y berlina) ----
// CARY: perfil real de cada modelo (turismos, SUV, pickup, coupé y monovolumen). Todos los z van de atrás (negativo) a delante; L = mitad del largo.
//  bl línea de cintura (y) · rt cola [distancia desde atrás, y] (opcional, para berlinas con maletero)
//  hd capó [z, y]: el primer punto es la base del parabrisas · ct techo/cristales [z, y] de atrás a delante
//  cwf ancho de cabina (fracción) · wb distancia entre ejes · wr radio de rueda · hl/tl tamaño de faro/piloto · ex detalles
const CARY={
 van:{bl:1.12,gc:.22,bn:4.6,gn:5,tb:.9,rt:[[0,1],[.1,1.1],[.6,1.12]],hd:[[1.65,1.14],[2,1.1],[2.35,1.02],[2.5,.9]],ct:[[-2.42,1.4],[-2.4,1.72],[-2.28,1.84],[-1.4,1.88],[.2,1.88],[.85,1.84],[1.25,1.6],[1.65,1.14]],cwf:.95,wb:3.2,wr:.36,hl:[.4,.2,.16],tl:[.14,.5,.12],gw:.55,gy:.78,gh:.22,py:.85,ex:['rails','chrome','poptop','mpv']},
 hatch:{bl:.93,hd:[[.8,.92],[1.3,.87],[1.7,.8],[1.9,.72]],ct:[[-1.8,.95],[-1.62,1.1],[-1.2,1.36],[-.75,1.44],[-.05,1.45],[.25,1.36],[.55,1.18],[.8,.94]],cwf:.88,wb:2.4,wr:.3,hl:[.42,.12,.2],tl:[.3,.16,.12],ex:['spoiler']},
 sport:{bl:.85,gc:.1,bn:3.4,tb:.6,rt:[[0,.84],[.12,.9],[.6,.9],[1,.88]],hd:[[1,.86],[1.5,.82],[1.95,.74],[2.15,.68],[2.2,.62]],ct:[[-1.05,.87],[-.9,.98],[-.55,1.12],[-.1,1.18],[.25,1.17],[.6,1.07],[1,.88]],cwf:.86,wb:2.6,wr:.32,hl:[.5,.07,.15],tl:[.55,.08,.1],gw:1.1,gy:.42,gh:.18,py:.5,ex:['coupe']},
 yariz:{bl:.96,hd:[[.9,.95],[1.4,.89],[1.8,.82],[1.97,.74]],ct:[[-1.88,.97],[-1.7,1.14],[-1.3,1.42],[-.8,1.5],[-.1,1.51],[.25,1.42],[.6,1.22],[.9,.97]],cwf:.88,wb:2.56,wr:.31,hl:[.5,.1,.22],tl:[.1,.34,.18],ex:['spoiler']},
 corolo:{bl:.97,hd:[[.95,.96],[1.5,.9],[2,.8],[2.185,.74]],ct:[[-2.05,.98],[-1.85,1.15],[-1.4,1.38],[-.9,1.46],[-.1,1.46],[.35,1.38],[.7,1.2],[.95,.97]],cwf:.88,wb:2.64,wr:.33,hl:[.55,.1,.22],tl:[.5,.1,.1],ex:['spoiler','ledbar']},
 polou:{bl:.97,hd:[[.85,.95],[1.4,.91],[1.85,.84],[2.035,.76]],ct:[[-1.93,.98],[-1.78,1.12],[-1.35,1.4],[-.8,1.46],[-.05,1.47],[.25,1.38],[.55,1.2],[.85,.97]],cwf:.88,wb:2.55,wr:.31,hl:[.42,.14,.2],tl:[.3,.16,.12],ex:['spoiler']},
 golfo:{bl:.97,hd:[[.92,.95],[1.5,.91],[1.95,.85],[2.14,.78]],ct:[[-2.02,.98],[-1.82,1.14],[-1.4,1.38],[-.85,1.46],[-.1,1.46],[.3,1.38],[.65,1.2],[.92,.97]],cwf:.88,wb:2.62,wr:.33,hl:[.5,.1,.22],tl:[.3,.14,.1],ex:['spoiler','redline']},
 pasat:{bl:.98,rt:[[0,.9],[.1,.98],[.5,1],[1.1,1]],hd:[[1.2,.96],[1.8,.92],[2.25,.85],[2.385,.78]],ct:[[-1.4,.99],[-1.2,1.15],[-.9,1.36],[-.4,1.45],[.2,1.46],[.55,1.38],[.9,1.2],[1.2,.98]],cwf:.88,wb:2.79,wr:.34,hl:[.55,.1,.2],tl:[.45,.1,.1],ex:['sedan','chrome']},
 ibitza:{bl:.96,hd:[[.9,.95],[1.45,.9],[1.85,.83],[2.03,.76]],ct:[[-1.95,.98],[-1.75,1.12],[-1.3,1.36],[-.8,1.43],[-.05,1.43],[.3,1.34],[.62,1.16],[.9,.97]],cwf:.88,wb:2.56,wr:.32,hl:[.5,.09,.2],tl:[.4,.1,.1],ex:['spoiler','ledbar']},
 leyon:{bl:.97,hd:[[1,.95],[1.55,.91],[2,.84],[2.185,.78]],ct:[[-2.08,.98],[-1.85,1.13],[-1.4,1.36],[-.85,1.44],[-.1,1.45],[.35,1.37],[.72,1.18],[1,.97]],cwf:.88,wb:2.64,wr:.33,hl:[.55,.08,.2],tl:[.5,.08,.1],ex:['spoiler','ledbar']},
 // ---- SUV, pickup, coupé y monovolumen (usan además: gc altura libre · bn/gn redondez cuerpo/cabina · tb estrechamiento de cabina (más alto = más cuadrada)
 //      · bed largo de la caja · gw/gh/gy ancho/alto/altura de la parrilla · py altura de la matrícula) ----
 ravo:{bl:1.1,gc:.21,bn:4.6,gn:4.4,tb:.78,hd:[[1.25,1.08],[1.8,1.02],[2.15,.96],[2.3,.87]],ct:[[-2.1,1.12],[-2,1.4],[-1.8,1.6],[-1.4,1.69],[-.3,1.7],[.4,1.66],[.85,1.5],[1.25,1.12]],cwf:.88,wb:2.69,wr:.37,hl:[.5,.1,.2],tl:[.14,.3,.14],gw:.7,gy:.72,py:.8,ex:['suv','rails','spoiler']},
 hilax:{bl:1.2,gc:.28,bn:5,gn:4.5,tb:.8,bed:1.5,rt:[[0,.92],[.05,.97],[1.5,.97],[1.6,1.2],[3.9,1.2]],hd:[[1.3,1.2],[1.9,1.14],[2.4,1.07],[2.65,.98]],ct:[[-1,1.22],[-.95,1.5],[-.78,1.76],[-.4,1.82],[.3,1.82],[.7,1.72],[1.05,1.5],[1.3,1.21]],cwf:.86,wb:3.08,wr:.4,hl:[.5,.12,.2],tl:[.1,.3,.1],gw:.9,gy:.82,gh:.2,py:1.02,ex:['pickup','chrome']},
 soupra:{bl:.93,gc:.12,bn:3.4,tb:.6,rt:[[0,.92],[.12,.99],[.6,.99],[1,.95]],hd:[[.95,.95],[1.4,.9],[1.85,.82],[2.05,.76],[2.2,.7]],ct:[[-1.1,.95],[-.95,1.06],[-.6,1.22],[-.15,1.29],[.2,1.28],[.55,1.17],[.95,.96]],cwf:.86,wb:2.47,wr:.34,hl:[.5,.07,.15],tl:[.6,.08,.1],gw:1.1,gy:.46,gh:.2,py:.5,ex:['coupe']},
 landcruzer:{bl:1.28,gc:.23,bn:5,gn:5,tb:.85,hd:[[1.5,1.26],[1.95,1.2],[2.3,1.14],[2.45,1.05]],ct:[[-2.15,1.3],[-2.1,1.55],[-2,1.85],[-1.8,1.93],[-1.2,1.95],[.4,1.95],[.9,1.9],[1.15,1.74],[1.35,1.45],[1.5,1.28]],cwf:.88,wb:2.85,wr:.41,hl:[.45,.18,.2],tl:[.14,.36,.14],gw:1,gy:.98,gh:.22,py:.85,ex:['suv','offroad','rails','chrome']},
 tiguan:{bl:1.08,gc:.2,bn:4.6,gn:4.4,tb:.76,hd:[[1.2,1.05],[1.75,.99],[2.1,.92],[2.25,.82]],ct:[[-2.1,1.1],[-2,1.36],[-1.8,1.58],[-1.4,1.66],[-.2,1.67],[.35,1.63],[.85,1.45],[1.2,1.09]],cwf:.88,wb:2.68,wr:.36,hl:[.5,.1,.18],tl:[.4,.1,.1],gw:.8,gy:.72,py:.8,ex:['suv','rails','spoiler','chrome']},
 ateka:{bl:1.06,gc:.2,bn:4.6,gn:4.2,tb:.74,hd:[[1.15,1.03],[1.7,.97],[2.05,.9],[2.2,.8]],ct:[[-2.05,1.08],[-1.95,1.32],[-1.75,1.52],[-1.35,1.6],[-.2,1.61],[.35,1.57],[.8,1.4],[1.15,1.07]],cwf:.88,wb:2.64,wr:.36,hl:[.45,.09,.16],tl:[.4,.1,.1],gw:.7,gy:.7,py:.78,ex:['suv','rails','spoiler','ledbar']},
 alhambro:{bl:1.08,gc:.17,bn:4.4,gn:4,tb:.8,hd:[[1.6,1.04],[1.95,1],[2.25,.92],[2.4,.82]],ct:[[-2.2,1.1],[-2.15,1.4],[-2,1.66],[-1.7,1.74],[0,1.75],[.7,1.72],[1.15,1.5],[1.6,1.05]],cwf:.9,wb:2.92,wr:.34,hl:[.5,.1,.18],tl:[.14,.4,.12],gw:.75,gy:.66,py:.82,ex:['mpv','rails','spoiler','chrome']},
 // Furgo de transporte (5,4 m × 2,0 m × 2,14 m de alto): furgón de techo alto. 'closed' (ya puesto en ex) = cristales solo en la cabina, detrás chapa pintada; gz = z donde acaba el cristal
 transporte:{bl:1.15,gc:.2,bn:4.6,gn:5,tb:.9,gz:.45,rt:[[0,1.05],[.1,1.12],[.6,1.15]],hd:[[1.75,1.16],[2.2,1.1],[2.55,1],[2.7,.88]],ct:[[-2.66,1.95],[-2.64,2.05],[-2.52,2.12],[-1,2.14],[.6,2.14],[1.15,2.1],[1.5,1.85],[1.75,1.16]],cwf:.95,wb:3.5,wr:.36,hl:[.4,.2,.16],tl:[.14,.45,.12],gw:.6,gy:.75,gh:.24,py:.8,ex:['closed']}
};
function carMeshY(t,col,o){ // o (opcional): {ex:[...]} añade detalles a la ficha. 'closed' = furgón cerrado (cristales solo en la cabina, detrás va pintado; q.gz = z donde acaba el cristal, .35 por defecto)
 const s=SPEC[t],q=CARY[t],w=s.w,L=s.l/2,hw=w/2,bl=q.bl,ex=o&&o.ex?q.ex.concat(o.ex):q.ex,has=e=>ex.indexOf(e)>=0,Pn=[],G=[],H=[],T=[],K=[],
 d=(q.gc==null?.17:q.gc)-.17,tb=q.tb||.62,bn=q.bn||3.6,gn=q.gn||3.2,
 ip=(a,z)=>{if(z<=a[0][0])return a[0][1];for(let i=1;i<a.length;i++)if(z<=a[i][0]){const u=(z-a[i-1][0])/(a[i][0]-a[i-1][0]);return a[i-1][1]+(a[i][1]-a[i-1][1])*u}return a[a.length-1][1]},
 rt=(q.rt||[[0,bl-.08],[.12,bl],[.7,bl]]).map(a=>[-L+a[0],a[1]]),bt=rt.concat(q.hd),
 bb=[[-L,.42+d],[-L+.12,.28+d],[-L+.4,.2+d],[-L+1.2,.17+d],[L-1.1,.17+d],[L-.4,.2+d],[L-.15,.27+d],[L,.36+d]],
 bw=[[-L,.8],[-L+.15,.94],[-L+.65,1],[L-.65,1],[L-.15,.93],[L,.8]],
 side=(y,z)=>{const yb=ip(bb,z),yt=ip(bt,z),h=(yt-yb)/2,sv=Math.min(.999,Math.abs((y-(yb+yt)/2)/h)),n=y>=(yb+yt)/2?bn:6;return hw*ip(bw,z)*Math.pow(1-Math.pow(sv,n),1/n)}, // semiancho del cuerpo a esa altura y z
 A=(sx,sy,sz,x,y,z,c)=>{K.push([new THREE.BoxGeometry(sx,sy,sz).translate(x,y,z),c])},
 PB=(sx,sy,sz,x,y,z)=>{Pn.push([new THREE.BoxGeometry(sx,sy,sz).translate(x,y,z),col])},
 Cy=(r,wd,x,y,z,c)=>{const g=new THREE.CylinderGeometry(r,r,wd,22);g.rotateZ(Math.PI/2);g.translate(x,y,z);K.push([g,c])},
 CZ=(r,wd,x,y,z,c)=>{const g=new THREE.CylinderGeometry(r,r,wd,18);g.rotateX(Math.PI/2);g.translate(x,y,z);K.push([g,c])};
 // cuerpo
 const zs=[];[bt,bb,bw].forEach(a=>a.forEach(b=>{if(!zs.some(z=>Math.abs(z-b[0])<.06))zs.push(b[0])}));zs.sort((a,b)=>a-b);
 loft(zs.map(z=>[z,hw*ip(bw,z),ip(bb,z),ip(bt,z),bn,6]),28,4).forEach(g=>Pn.push([g,col]));
 // cabina: cristales y techo pintado
 const c0=q.ct[0][0],c1=q.ct[q.ct.length-1][0],mx=Math.max.apply(null,q.ct.map(a=>a[1])),gw=[];
 const gl=q.ct.map(a=>{const u=(a[0]-c0)/(c1-c0),tp=Math.min(1,tb+2*Math.min(u,1-u)),h=hw*q.cwf*tp;gw.push(h);return [a[0],h,bl-.08,a[1],gn,5]});
 if(has('closed')){const gz=q.gz==null?.35:q.gz,mk=z=>{const u=(z-c0)/(c1-c0);return [z,hw*q.cwf*Math.min(1,tb+2*Math.min(u,1-u)),bl-.08,ip(q.ct,z),gn,5]};
  loft([mk(gz)].concat(gl.filter(a=>a[0]>gz)),26,4).forEach(g=>G.push([g,0])); // cristal: solo la cabina
  loft(gl.filter(a=>a[0]<gz).concat([mk(gz)]),26,4).forEach(g=>Pn.push([g,col]))} // detrás: chapa pintada
 else loft(gl,26,4).forEach(g=>G.push([g,0]));
 const rf=[],rz=[];q.ct.forEach((a,i)=>{if(a[1]>=mx-.14){rf.push([a[0],gw[i]*.88,a[1]-.13,a[1]+.012,3,3]);rz.push(a[0])}});
 if(rf.length>2)loft(rf,24,4).forEach(g=>Pn.push([g,has('poptop')?0xeceae4:col])); // 'poptop': techo elevable claro (furgoneta camper)
 // bajos, ruedas con sombra de paso de rueda, llantas
 A(w*.8,.04,L*1.8,0,.15+d,0,0x151515);
 const wr=q.wr,wz=q.wb/2;
 [-1,1].forEach(m=>[-1,1].forEach(z=>{Cy(wr+.07,.012,m*(hw*.99+.004),wr+.04,z*wz,0x0a0a0a);Cy(wr,.2,m*(hw-.09),wr,z*wz,0x151515);Cy(wr*.66,.215,m*(hw-.09),wr,z*wz,0xc6cacf);Cy(.05,.23,m*(hw-.09),wr,z*wz,0x6a6e74)}));
 // frontal: calandra y toma de aire; trasera: matrícula
 const gy=q.gy||.62,gwd=q.gw||.7;
 A(gwd,q.gh||.12,.05,0,gy,L+.005,0x111111);A(hw*1.1,.1,.05,0,.42+d,L+.005,0x111111);A(.52,.12,.03,0,q.py||.6,-L-.01,0xffffff);
 if(has('chrome'))A(gwd*1.29,.03,.05,0,gy+.08+(q.gh?q.gh/2-.06:0),L+.012,0xcfd2d6);
 if(has('redline'))A(.7,.02,.05,0,.66,L+.012,0xcc1111);
 // retrovisores
 [-1,1].forEach(m=>{Pn.push([SE(.2,.12,.1,3,m*(hw*q.cwf+.1),bl+.1,c1-.12),col]);A(.04,.05,.06,m*(hw*q.cwf+.02),bl+.05,c1-.12,0x1a1a1a)});
 // alerón del portón / labio del maletero
 if(has('spoiler')){const a=q.ct[2],zz=a[0]-.1;Pn.push([SE(w*.6,.06,.22,3,0,ip(q.ct,zz)+.025,zz),col])}
 // pilar central oscuro
 {const z0=has('closed')?(q.gz==null?.35:q.gz):(c0+c1)/2-.1,u=(z0-c0)/(c1-c0),h0=ip(q.ct,z0)-bl+.04,hr=hw*q.cwf*Math.min(1,tb+2*Math.min(u,1-u));[-1,1].forEach(m=>A(.07,h0*.8,.1,m*hr*.985,bl-.04+h0*.4,z0,0x111111))}
 if(has('sedan'))Pn.push([SE(w*.7,.05,.22,3,0,ip(bt,-L+.45),-L+.45),col]);
 // ---- detalles de SUV, pickup, coupé y monovolumen ----
 if(has('suv')){[-1,1].forEach(m=>A(.05,.1,L*1.5,m*(side(.27+d,0)-.01),.27+d,0,0x1e2022));A(w*.5,.05,.2,0,.33+d,L-.04,0x8e9399);A(w*.5,.05,.2,0,.33+d,-L+.04,0x8e9399)}
 if(has('rails')){const r0=rz[0],r1=rz[rz.length-1];[-1,1].forEach(m=>{const rx=m*hw*q.cwf*.78;A(.045,.045,r1-r0,rx,mx+.035,(r0+r1)/2,0x2a2c2f);[r0+.15,(r0+r1)/2,r1-.15].forEach(z=>A(.045,.035,.04,rx,mx+.01,z,0x2a2c2f))})}
 if(has('pickup')){const bed=q.bed||1.5,fl=ip(bt,-L+.5),bz=-L+bed/2;
  A(w*.84,.015,bed-.14,0,fl+.01,bz,0x1a1a1a);
  [-1,1].forEach(m=>PB(.07,.35,bed,m*(hw-.05),fl+.08,bz));
  PB(w*.94,.35,.07,0,fl+.08,-L+.04);PB(w*.94,.35,.07,0,fl+.08,-L+bed-.02);
  A(w*.92,.12,.2,0,.5,-L-.02,0xb8bcc2);A(w*.9,.12,.15,0,.5,L-.02,0xb8bcc2);
  [-1,1].forEach(m=>A(.04,.06,.1,m*(hw-.2),fl+.26,-L+.02,0x777b80))}
 if(has('coupe')){Pn.push([SE(w*.72,.05,.26,3,0,ip(bt,-L+.2)+.03,-L+.22),col]);
  A(w*.6,.1,.3,0,.27+d,-L+.1,0x111111);A(w*.88,.04,.22,0,.3,L-.06,0x111111);
  [-1,1].forEach(m=>{CZ(.05,.14,m*.42,.45+d,-L-.04,0xb8bcc2);A(.05,.09,q.wb*.78,m*(side(.28+d,0)-.005),.28+d,0,0x111111)})}
 if(has('offroad'))[-1,1].forEach(m=>{A(.18,.05,q.wb*.85,m*(hw-.02),.3+d,0,0x222222);[-1,1].forEach(z=>A(.1,.06,wr*2+.25,m*(hw+.01),wr*2+.03,z*wz,0x1a1a1a))});
 if(has('mpv'))[-1,1].forEach(m=>{A(.02,.04,1.9,m*(side(.98,-.5)+.004),.98,-.5,0x1b1b1b);[.55,-1.5].forEach(z=>A(.012,.55,.02,m*(side(.7,z)+.004),.7,z,0x1b1b1b))});
 // faros y pilotos
 const zh=L-.18,zt=-L+.12,hx=hw*ip(bw,zh)*.62,tx=hw*ip(bw,zt)*.7,hy=ip(bt,zh)-.09,ty=ip(bt,zt)-.1;
 [-1,1].forEach(m=>{H.push([SE(q.hl[0],q.hl[1],q.hl[2],3,m*hx,hy,zh),0]);if(!has('ledbar'))T.push([SE(q.tl[0],q.tl[1],q.tl[2],3,m*tx,ty,zt),0]);else T.push([SE(q.tl[0],q.tl[1],q.tl[2],3,m*tx,ty,zt),0])});
 if(has('ledbar'))T.push([SE(w*.5,.04,.05,3,0,ty,zt-.01),0]);
 return carAsm(Pn,G,H,T,K,hx,hy,zh+.05,tx,ty,zt)}

// ---- Moto deportiva carenada (2,1 m): depósito, asiento y colín, carenado con parabrisas, horquilla, escape y ruedas con disco ----
// Mismo conductor que antes (g.userData.rider, lo mueve el juego). Eje z = hacia delante; ruedas en z=±.78 y radio .34.
function carMeshMoto(col){
 const Pn=[],G=[],H=[],T=[],K=[],BK=0x1a1a1a,CH=0xcfd2d6,
 LP=(sc,c)=>{loft(sc,20,4).forEach(g=>Pn.push([g,c==null?col:c]))},
 LK=(sc,c)=>{loft(sc,18,4).forEach(g=>K.push([g,c]))},
 A=(sx,sy,sz,x,y,z,c,rx)=>{const g=new THREE.BoxGeometry(sx,sy,sz);if(rx)g.rotateX(rx);g.translate(x,y,z);K.push([g,c])},
 PB=(sx,sy,sz,x,y,z)=>{Pn.push([new THREE.BoxGeometry(sx,sy,sz).translate(x,y,z),col])},
 Cy=(r,wd,x,y,z,c)=>{const g=new THREE.CylinderGeometry(r,r,wd,20);g.rotateZ(Math.PI/2);g.translate(x,y,z);K.push([g,c])},
 CZ=(r,wd,x,y,z,c)=>{const g=new THREE.CylinderGeometry(r,r,wd,14);g.rotateX(Math.PI/2);g.translate(x,y,z);K.push([g,c])};
 // ruedas: neumático, llanta, buje y disco de freno
 [.78,-.78].forEach(z=>{Cy(.34,.14,0,.34,z,0x151515);Cy(.22,.15,0,.34,z,0xb8bcc2);Cy(.16,.16,0,.34,z,0x2a2b2f);Cy(.05,.18,0,.34,z,0x777b80);Cy(.17,.02,.085,.34,z,CH)});
 // chasis, motor, basculante y amortiguador
 [-1,1].forEach(m=>{A(.05,.06,.85,m*.11,.34,-.45,0x2a2b2f);A(.05,.07,.8,m*.11,.7,-.05,0x303136,.12)});
 A(.27,.36,.5,0,.5,.02,0x2c2d30);A(.2,.22,.26,0,.72,.2,0x3a3b3f,-.35);A(.24,.05,.3,0,.34,.02,0x1c1d20);
 A(.05,.36,.05,0,.6,-.5,0xe0a020,.25);A(.045,.03,.7,.12,.34,-.4,0x333333);
 // escape: tubo cromado y silenciador
 CZ(.045,.95,.2,.3,-.22,CH);CZ(.075,.5,.2,.42,-.74,0x8a8d92);CZ(.06,.02,.2,.42,-1,0x333333);
 // depósito, carenado delantero y paneles laterales (pintura)
 LP([[-.3,.1,.78,.96,2.8,3],[-.1,.17,.72,1.06,2.8,3],[.18,.18,.72,1.08,2.8,3],[.42,.11,.8,.98,2.8,3]]);
 LP([[.5,.13,.88,1.22,2.8,3],[.68,.17,.9,1.3,2.8,3],[.86,.12,.96,1.22,2.8,3]]);
 [-1,1].forEach(m=>PB(.04,.3,.5,m*.15,.62,.32));
 PB(.14,.03,.5,0,.73,.84);PB(.16,.03,.5,0,.72,-.82); // guardabarros
 // asiento y colín
 LK([[-.8,.08,.86,.93,2.6,3],[-.5,.13,.82,.95,2.6,3],[-.25,.14,.82,.94,2.6,3]],0x1a1a1a);
 LP([[-1,.06,.86,.99,2.6,3],[-.85,.1,.84,1.02,2.6,3],[-.62,.13,.84,.99,2.6,3]]);
 // parabrisas, horquilla, manillar, espejos y reposapiés
 G.push([SE(.3,.26,.03,3,0,1.4,.72,-.55),0]);
 [-1,1].forEach(m=>{A(.04,.76,.04,m*.08,.71,.7,0xaaaaaa,-.213);A(.06,.06,.05,m*.3,1.12,.58,0x111111);
  Pn.push([SE(.1,.07,.03,3,m*.28,1.22,.62),col]);A(.02,.1,.02,m*.26,1.16,.6,BK);A(.04,.04,.04,m*.2,1.08,.84,0xf0a020);A(.04,.04,.04,m*.1,.94,-1.01,0xf0a020);
  A(.05,.03,.2,m*.19,.38,-.15,BK)});
 A(.3,.05,.06,0,1.08,.62,BK);A(.62,.04,.04,0,1.12,.58,BK);A(.12,.03,.1,0,1.1,.64,0x111111);A(.2,.12,.02,0,.74,-1.01,0xffffff);
 // luces: un faro delantero y un piloto trasero
 H.push([SE(.22,.2,.12,3,0,1.08,.88),0]);T.push([SE(.14,.06,.06,3,0,.9,-1.03),0]);
 const g=new THREE.Group();[[Pn,paintMat],[G,glassMat],[H,headMat],[T,tailMat],[K,carMat]].forEach(a=>{if(a[0].length)g.add(packM(a[0],a[1]))});
 const bm=new THREE.Group();bm.visible=false;
 {const b=new THREE.Mesh(beamGeo,beamMat);b.position.set(0,1.06,.9);bm.add(b);
  const gh=new THREE.Mesh(glowGeo,glowH);gh.scale.set(.6,.6,.6);gh.position.set(0,1.08,.96);g.add(gh);
  const gt=new THREE.Mesh(glowGeo,glowT);gt.scale.set(.5,.5,.5);gt.rotation.y=Math.PI;gt.position.set(0,.9,-1.07);g.add(gt)}
 g.add(bm);g.userData.beams=bm;
 // conductor (igual que el modelo antiguo)
 const rd=person(0xdd3322,outfitOpts());rd.userData.P.mode=2;rd.userData.P.pm=2;rd.userData.P.mw=1;animPerson(rd,0,0,1);rd.scale.set(.85,.85,.85);rd.position.set(0,.54,-.3);rd.visible=false;g.add(rd);g.userData.rider=rd;
 return g}

// ---- Camión rígido de reparto (9 m × 2,5 m): cabina alta con parabrisas casi vertical, caja blanca con franja del color elegido,
//      chasis con depósito y escape, 6 ruedas (2 delante, 4 gemelas detrás). Eje z = hacia delante ----
function carMeshTruck(col){
 const Pn=[],G=[],H=[],T=[],K=[],BK=0x1a1a1a,CH=0xcfd2d6,
 LP=(sc,c,sg)=>{loft(sc,sg||28,4).forEach(g=>Pn.push([g,c==null?col:c]))},
 A=(sx,sy,sz,x,y,z,c)=>{K.push([new THREE.BoxGeometry(sx,sy,sz).translate(x,y,z),c])},
 Cy=(r,wd,x,y,z,c)=>{const g=new THREE.CylinderGeometry(r,r,wd,22);g.rotateZ(Math.PI/2);g.translate(x,y,z);K.push([g,c])},
 CZ=(r,wd,x,y,z,c)=>{const g=new THREE.CylinderGeometry(r,r,wd,16);g.rotateX(Math.PI/2);g.translate(x,y,z);K.push([g,c])},
 CV=(r,hh,x,y,z,c)=>{K.push([new THREE.CylinderGeometry(r,r,hh,12).translate(x,y,z),c])};
 // chasis: largueros, travesaños y depósito
 [-1,1].forEach(m=>{A(.14,.22,8.3,m*.5,.78,0,0x1f1f21);A(.04,.18,2.7,m*1.15,.62,.85,0x2a2a2d)});
 [-3.8,-2,0,2,3.9].forEach(z=>A(1.2,.12,.14,0,.78,z,0x222222));
 CZ(.3,1.5,1.12,.78,.9,0x9a9ea4);CZ(.3,1.5,-1.12,.78,.9,0x9a9ea4);
 // cabina (pintura): frontal casi vertical, techo alto
 LP([[2.65,1.12,1,3.05,4,5],[2.85,1.2,.95,3.25,4,5],[3.7,1.22,.9,3.4,4,5],[4.2,1.2,.9,3.35,4,5],[4.45,1.12,.95,3.0,3.4,5],[4.52,1,1,2.7,3,5]],col,26);
 Pn.push([SE(2.3,.7,1.3,4,0,3.5,3.3),col]); // deflector del techo
 Pn.push([SE(2.3,.08,.35,3,0,2.9,4.5),col]); // visera
 // caja: blanca, con franja de color y puertas traseras
 LP([[-4.5,1.2,1.1,3.62,8,8],[-4.4,1.25,1.05,3.66,8,8],[2.35,1.25,1.05,3.66,8,8],[2.45,1.2,1.1,3.62,8,8]],0xf0efe9,28);
 LP([[-4.46,1.265,1.42,1.72,3,3],[-4.4,1.27,1.42,1.72,3,3],[2.35,1.27,1.42,1.72,3,3],[2.42,1.265,1.42,1.72,3,3]],col,24);
 // cristales: parabrisas y ventanillas de puerta
 G.push([SE(2.1,.95,.05,3,0,2.4,4.49),0]);
 [-1,1].forEach(m=>G.push([SE(.05,.82,1.05,3,m*1.215,2.45,3.6),0]));
 // frontal: calandra con barras, defensa con peldaño, matrícula
 A(1.25,.85,.04,0,1.45,4.54,BK);[1.2,1.4,1.6].forEach(y=>A(1.2,.04,.03,0,y,4.57,0xc4c4c4));
 K.push([SE(2.5,.5,.35,3.5,0,.72,4.4),0x2a2a2a],[new THREE.BoxGeometry(2.2,.25,.15).translate(0,.38,4.35),0x2a2a2a]);
 A(.5,.12,.04,0,.72,4.6,0xffffff);A(2.3,.1,.05,0,1.0,4.54,CH);
 // trasera: puertas dobles, manillas, defensa antiempotramiento
 [-1,1].forEach(m=>{A(1.1,2.3,.03,m*.56,2.35,-4.515,0xe2e1da);A(.05,.5,.05,m*.1,2.2,-4.55,0xaaaaaa);A(.04,2.2,.04,m*.35,2.35,-4.55,0xaaaaaa);A(.35,.12,2.4,m*1.1,1.12,-2.15,0x222222)});
 A(.04,2.3,.04,0,2.35,-4.525,0x555555);A(2.3,.2,.2,0,.62,-4.55,0x2a2a2a);A(.5,.14,.04,0,.62,-4.67,0xffffff);
 // lados de la cabina: peldaño, puerta, manilla, retrovisores de brazo largo, escape vertical
 [-1,1].forEach(m=>{A(.25,.08,.55,m*1.25,.7,3.75,0x222222);A(.03,1.5,.03,m*1.21,2.05,2.95,BK);A(.04,.05,.2,m*1.22,2.1,3.1,BK);
  A(.55,.05,.05,m*1.45,2.55,4.15,BK);A(.12,.6,.2,m*1.7,2.45,4.1,BK);A(.1,.3,.15,m*1.6,1.95,4.3,BK);
  A(.4,.4,.04,m*1.1,.72,4.5,0xf4f0e0);
  H.push([SE(.45,.25,.1,3,m*.9,1.3,4.52),0]);T.push([SE(.2,.5,.08,3,m*1.1,1.4,-4.52),0]);
  Pn.push([new THREE.BoxGeometry(.5,.07,1.3).translate(m*1.1,1.08,3.3),col]); // aleta delantera
  // ruedas: delante simples; detrás gemelas
  Cy(.5,.3,m*1.05,.5,3.3,0x151515);Cy(.3,.32,m*1.05,.5,3.3,0xb8bcc2);Cy(.1,.34,m*1.05,.5,3.3,0x555a60);
  [-1.5,-2.8].forEach(zz=>{Cy(.5,.28,m*1.08,.5,zz,0x151515);Cy(.5,.28,m*.76,.5,zz,0x151515);Cy(.3,.3,m*1.08,.5,zz,0xb8bcc2);Cy(.1,.32,m*1.08,.5,zz,0x555a60);
   A(.5,.04,1.2,m*1.0,1.02,zz,0x222222);A(.04,.5,.3,m*1.1,.6,zz-.62,0x111111)})});
 CV(.08,1.6,1.12,2.2,2.55,CH);
 return carAsm(Pn,G,H,T,K,.9,1.3,4.52,1.1,1.4,-4.52)}

// carMesh de mundo-base.js pasa por aquí: todos los vehículos de 4 ruedas, el camión y la moto usan los modelos de este fichero
// (los antiguos de mundo-base.js quedan solo de reserva); la furgoneta recibe aspecto camper (franja lateral). Bici y patinete no cambian
const carMesh0=carMesh;
carMesh=function(t,col){
 if(t==='beatle')return carMeshBeetle(col);
 if(t==='moto')return carMeshMoto(col);
 if(t==='truck')return carMeshTruck(col);
 if(t==='camion')return maleteroPon(carMeshTruck(col),t,col);
 if(CARY[t]){const g=carMeshY(t,col);
  if(t==='van'){const w=SPEC.van.w,L=[];[-1,1].forEach(m=>{L.push([new THREE.BoxGeometry(.02,.1,3.4).translate(m*(w/2+.005),.88,-.3),0xeceae4]);L.push([new THREE.BoxGeometry(.02,.05,3.4).translate(m*(w/2+.005),.76,-.3),0xe08a1e])});g.add(packM(L,carMat))}
  return t==='transporte'?maleteroPon(g,t,col):g}
 if(CARX[t])return carMeshX(t,col);
 return carMesh0(t,col)};

// ---- Puertas traseras que se abren (Furgo de transporte y Camión de empresa) ----
// Dos hojas con bisagra a los lados, puestas por fuera de la trasera, con un hueco oscuro detrás (se ve al abrir).
// maletero(malla,segundos) las abre y se cierran solas al pasar ese tiempo. Lo llaman cajas.js (E en la furgo, almacén) y empleados.js (al cargar y descargar).
// MAL_D: x = media anchura (bisagras) · y0,y1 = abajo y arriba · z = dónde van · sy = altura del rótulo de la empresa en la puerta (empleados.js)
const MAL_D={transporte:{x:.46,y0:.55,y1:1.92,z:-2.745,sy:1.5},camion:{x:1,y0:1.2,y1:3.5,z:-4.6,sy:2.9,c:0xe2e1da}};
function maleteroPon(g,t,col){const d=MAL_D[t],w=d.x,h=d.y1-d.y0,yc=(d.y0+d.y1)/2,pint=!d.c,mt=new THREE.MeshLambertMaterial({color:pint?col:d.c}),
  hm=new THREE.MeshLambertMaterial({color:0x9a9ea4}),dk=new THREE.Mesh(new THREE.BoxGeometry(2*w-.04,h-.04,.01),new THREE.MeshLambertMaterial({color:0x17140f}));
 dk.position.set(0,yc,d.z+.02);g.add(dk); // hueco oscuro de la caja (detrás de las puertas)
 const hoja=s=>{const pv=new THREE.Group();pv.position.set(s*w,yc,d.z);const m=new THREE.Mesh(new THREE.BoxGeometry(w-.01,h,.04),mt);m.position.x=-s*w/2;pv.add(m);
  const b=new THREE.Mesh(new THREE.BoxGeometry(.04,h*.55,.05),hm);b.position.set(-s*(w-.12),0,-.03);pv.add(b); // barra de cierre
  [-.36,.36].forEach(f=>{const q=new THREE.Mesh(new THREE.BoxGeometry(.06,.12,.06),hm);q.position.set(-s*.04,f*h,-.01);pv.add(q)}); // bisagras
  g.add(pv);return pv};
 const L=hoja(-1),Rr=hoja(1);
 if(t==='transporte'){const pl=new THREE.Mesh(new THREE.BoxGeometry(.5,.12,.01),new THREE.MeshLambertMaterial({color:0xffffff}));pl.position.set(w/2,.82-yc,-.025);L.add(pl)} // matrícula en la hoja izquierda
 if(g.userData.col===undefined)g.userData.col=col;
 const M=g.userData.mal={L,R:Rr,w,yc,sy:d.sy,a:0,hasta:0,mat:mt,pint,col};dk.userData.malM=M; // también en el hueco, por si otro fichero cambia g.userData
 [L,Rr].forEach(o=>o.matrixAutoUpdate=true);return g}
const MAL=new Set();
function maletero(m,s){if(m&&m.m&&!m.isObject3D)m=m.m; // vale la malla o el coche
 let M=m&&m.userData&&m.userData.mal;if(!M&&m&&m.children){const o=m.children.find(q=>q.userData&&q.userData.malM);M=o&&o.userData.malM}if(!M)return;M.hasta=performance.now()+(s||5)*1000;MAL.add(M)}
window.maletero=maletero;
let malU=0;
function malTick(now){requestAnimationFrame(malTick);const dt=malU?Math.min(.05,(now-malU)/1000):0;malU=now;
 MAL.forEach(M=>{const obj=now<M.hasta?1.6:0;M.a+=Math.max(-2.2*dt,Math.min(2.2*dt,obj-M.a));M.L.rotation.y=M.a;M.R.rotation.y=-M.a;if(!obj&&M.a<=0){M.a=0;M.L.rotation.y=M.R.rotation.y=0;MAL.delete(M)}M.L.updateMatrix();M.R.updateMatrix()})} // updateMatrix: por si el coche está «congelado» (matrixAutoUpdate=false) para ir más rápido
requestAnimationFrame(malTick);
// si pintas la furgo en el taller, las puertas cogen el color nuevo (c.col)
setInterval(()=>{if(typeof cars==='undefined')return;cars.forEach(c=>{const M=c.m&&c.m.userData.mal;if(M&&M.pint&&c.col!==undefined&&M.col!==c.col){M.col=c.col;M.mat.color.setHex(c.col)}})},1000);
