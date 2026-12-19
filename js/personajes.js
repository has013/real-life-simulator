/* ===============================================================================================
   FICHA · personajes.js
   Qué hay:          Personajes (sección 2): modelo 3D de las personas, ropa y complementos (CLOTH), aspecto de la peluquería (lookOpts, outfitOpts), person(), redress/refreshLook y la animación (animPerson).
   Tócalo si quieres: cambiar cómo se ven o se mueven los personajes, añadir ropa o peinados
   Ojo:              Se carga justo después de mundo-base.js (antes de coches.js). Antes estaba dentro de mundo-base.js.
   Este fichero se carga en el orden de la lista de <script> de index.html y comparte variables con todos los demás.
   =============================================================================================== */
'use strict';
// =================================================================================================
// 2. PERSONAJES
//     Modelo 3D articulado de las personas, ropa y complementos (camisetas, pantalones, calzado,
//     gorros, gafas, mochilas…) y su animación.
// =================================================================================================
const SKIN=[0xf3d2b3,0xe8b98f,0xd29b6b,0xb07a4f,0x8a5a3a,0x5e3d28],HAIR=[0x16110d,0x2b1a10,0x4a2c17,0x7a4a24,0xb98a45,0xd9c58a,0x8d8d8d,0x7b2a14],
PANTS=[0x2a3550,0x3a3d45,0x544636,0x1d2740,0x4a5868,0x6a6a70,0x22303a,0x7a6a55],SHOE=[0x1a1a1a,0x1a1a1a,0xeeeeee,0x4a3020,0x2a3a6a],CAPS=[0xc0392b,0x2c3e50,0x27ae60,0x222222,0xf1c40f],IDLERS=[];
const shade=(c,k)=>new THREE.Color(c).multiplyScalar(k).getHex();
function mergeMesh(L,m){const Pp=[],Nn=[],Cc=[];L.forEach(a=>{const n=a[0].toNonIndexed(),c=new THREE.Color(a[1]),pa=n.attributes.position,na=n.attributes.normal;for(let i=0;i<pa.count;i++){Pp.push(pa.getX(i),pa.getY(i),pa.getZ(i));Nn.push(na.getX(i),na.getY(i),na.getZ(i));Cc.push(c.r,c.g,c.b)}});
 const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(Pp,3));bg.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));bg.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));return new THREE.Mesh(bg,m||charMat)}
const pG=(geo,c,x,y,z,sx,sy,sz)=>{if(sx!==undefined&&(sx!==1||sy!==1||sz!==1))geo.scale(sx,sy,sz);geo.translate(x,y,z);return[geo,c]},
pCyl=(rt,rb,h,c,x,y,z,sx,sy,sz)=>pG(new THREE.CylinderGeometry(rt,rb,h,14),c,x,y,z,sx===undefined?1:sx,sy===undefined?1:sy,sz===undefined?1:sz),
pSph=(r,c,x,y,z,sx,sy,sz)=>pG(new THREE.SphereGeometry(r,14,10),c,x,y,z,sx===undefined?1:sx,sy===undefined?1:sy,sz===undefined?1:sz),
pBx=(w,h,d,c,x,y,z)=>pG(new THREE.BoxGeometry(w,h,d),c,x,y,z,1,1,1);
// Catálogo de ropa y accesorios (tienda MODA) y lo que lleva puesto el jugador
const CLOTH={};
(function(){const A=(slot,name,price,g,o)=>{CLOTH[name]=Object.assign({slot,g,price},o)};
 // --- camisetas estampadas ---
 A('top','Camiseta calavera',30,'est',{s:'tee',c:0x1b1b1f,p:'skull',c2:0xf4f4f4});
 A('top','Camiseta corazón',28,'est',{s:'tee',c:0xf4f4f4,p:'heart',c2:0xe0314b});
 A('top','Camiseta estrella',28,'est',{s:'tee',c:0x24304f,p:'star',c2:0xf5c518});
 A('top','Camiseta rayo',28,'est',{s:'tee',c:0x2b2b30,p:'bolt',c2:0xf5c518});
 A('top','Camiseta smiley',26,'est',{s:'tee',c:0x2f7fe0,p:'smile',c2:0xf5c518});
 A('top','Camiseta arcoíris',30,'est',{s:'tee',c:0xf4f4f4,p:'rainbow',c2:0});
 A('top','Camiseta sol',28,'est',{s:'tee',c:0x2aa6a0,p:'sun',c2:0xffc107});
 A('top','Camiseta gato',30,'est',{s:'tee',c:0xf4f4f4,p:'cat',c2:0xf39c3a});
 A('top','Camiseta marinera',32,'est',{s:'tee',c:0xf4f4f4,p:'stripes',c2:0x1f3a6e});
 A('top','Camiseta de fútbol',40,'est',{s:'tee',c:0xd62828,p:'vstripes',c2:0xf4f4f4});
 // --- camisetas lisas y camisas ---
 A('top','Camiseta',25,'cam',{s:'tee',c:0xf4f4f4});
 A('top','Camiseta negra',25,'cam',{s:'tee',c:0x1f1f23});
 A('top','Camiseta roja',25,'cam',{s:'tee',c:0xc9302c});
 A('top','Camiseta azul',25,'cam',{s:'tee',c:0x2f6fc2});
 A('top','Polo',35,'cam',{s:'tee',c:0x2e6f5e,p:'polo'});
 A('top','Camisa',45,'cam',{s:'shirt',c:0x8fb4e0});
 A('top','Camisa blanca',48,'cam',{s:'shirt',c:0xf2f2f2});
 // --- abrigo ---
 A('top','Jersey de lana',50,'abr',{s:'sweater',c:0x8a3a3a,p:'band',c2:0xf0e6d2});
 A('top','Sudadera',55,'abr',{s:'hoodie',c:0x6b6f78});
 A('top','Chaqueta',95,'abr',{s:'jacket',c:0x3a2a22});
 A('top','Chaqueta vaquera',85,'abr',{s:'jacket',c:0x4f78b0});
 A('top','Chaqueta de cuero',140,'abr',{s:'jacket',c:0x1a1a1a});
 // --- pantalones ---
 A('legs','Vaqueros',60,'pan',{s:'jeans',c:0x4f78b0});
 A('legs','Vaqueros negros',65,'pan',{s:'jeans',c:0x1f2024});
 A('legs','Pantalón chino',55,'pan',{s:'jeans',c:0xc8b28a});
 A('legs','Pantalón de chándal',40,'pan',{s:'jeans',c:0x555a63});
 A('legs','Pantalón de traje',70,'pan',{s:'jeans',c:0x24262e});
 A('legs','Pantalón corto',30,'pan',{s:'shorts',c:0xb59a6a});
 A('legs','Bermudas vaqueras',35,'pan',{s:'shorts',c:0x4f78b0});
 // --- calzado ---
 A('feet','Zapatillas',80,'cal',{c:0xf2f2f2,sole:0xffffff,accent:0xd62828});
 A('feet','Zapatillas negras',85,'cal',{c:0x25252a,sole:0xdddddd,accent:0xffffff});
 A('feet','Zapatillas azules',80,'cal',{c:0x2f6fc2,sole:0xffffff,accent:0xf5c518});
 A('feet','Botas',110,'cal',{c:0x6b4423,sole:0x2a1a10,boot:.16});
 A('feet','Botas de agua',45,'cal',{c:0xf2c41d,sole:0x222222,boot:.3});
 A('feet','Zapatos de vestir',90,'cal',{c:0x111111,sole:0x3a2a1c});
 // --- gorros, sombreros y gafas ---
 A('head','Gorra',15,'cab',{s:'cap',c:0x1f3a6e});
 A('head','Gorra roja',15,'cab',{s:'cap',c:0xc9302c});
 A('head','Gorro de lana',20,'cab',{s:'beanie',c:0xc0392b});
 A('head','Sombrero',30,'cab',{s:'hat',c:0xd8c07e});
 A('head','Sombrero de copa',60,'cab',{s:'tophat',c:0x151515});
 A('head','Corona',250,'cab',{s:'crown',c:0xf5c518});
 A('eyes','Gafas de sol',20,'cab',{c:0x15181f});
 A('eyes','Gafas rosas',22,'cab',{c:0xe0568c});
 A('eyes','Gafas de espejo',28,'cab',{c:0x8fa6bf});
 A('eyes','Gafas graduadas',45,'cab',{c:0xcfeaf5});
 // --- cuello y muñeca ---
 A('neck','Bufanda',18,'cue',{c:0xc0392b});
 A('neck','Bufanda azul',18,'cue',{c:0x2f5fb0});
 A('neck','Corbata',25,'cue',{c:0xa11d2e,k:'tie'});
 A('neck','Pajarita',22,'cue',{c:0x1b1b1b,k:'bow'});
 A('neck','Collar de oro',120,'cue',{c:0xf5c518,k:'chain'});
 A('wrist','Reloj',35,'cue',{});
 A('wrist','Reloj dorado',150,'cue',{c:0xc9a227,f:0xf1d36b});
 A('wrist','Pulsera',12,'cue',{c:0xd62828,k:'band'});
 // --- mochilas y capas ---
 A('back','Mochila',40,'esp',{c:0x2e6f5e});
 A('back','Mochila roja',40,'esp',{c:0xc0392b});
 A('back','Mochila azul',40,'esp',{c:0x2f5fb0});
 A('back','Capa de superhéroe',75,'esp',{c:0xd62828,k:'cape'});
})();
// Aspecto de la peluquería/estética: L={hs peinado,hc color pelo,sk piel,ec ojos,mo boca,ns nariz,bd barba,mk sombra de ojos(-1 no),fr pecas}. Lo usan outfitOpts (jugador), mpOpts (otros jugadores) y el menú de la peluquería.
function lookOpts(o,L){if(L&&typeof L==='object'){if(L.hs)o.hs=L.hs;if(L.hc!=null)o.hair=L.hc;if(L.sk!=null)o.skin=L.sk;if(L.ec!=null)o.iris=L.ec;if(L.mo)o.mo=L.mo;if(L.ns)o.ns=L.ns;if(L.bd)o.bd=L.bd;if(L.mk!=null&&L.mk>=0)o.mk=L.mk;if(L.fr)o.fr=1}return o}
const worn={},MINE=[]; // MINE: modelos 3D del propio jugador (los rehace refreshLook al cambiar peinado)
function outfitOpts(w,dt){const mine=!w;w=w||worn;const o={noIdle:1,fixed:1,fem:false,skin:0xe8b98f,hair:0x3b2314,pants:0x2a3550,shoe:0x3a2a1c,top:{s:'tee',c:dt||0xdd3322}};
 // peinado propio (peluquería): flags.look={hs:estilo,hc:color}; flags aún no existe al cargar el mapa, por eso el try
 if(mine){o.mine=1;o.cap=false;o.hs='short';o.iris=0x3b2a1a;try{lookOpts(o,flags.look)}catch(e){}}
 for(const sl in w){const it=CLOTH[w[sl]];if(!it)continue;
  if(sl==='top')o.top={s:it.s,c:it.c,p:it.p,c2:it.c2};else if(sl==='legs'){o.legs={s:it.s};o.pants=it.c}else o[sl]=it}
 return o}
function person(shirt,o){o=o||{};const R=Math.random,pk=a=>a[R()*a.length|0],
 fem=o.fem!=null?!!o.fem:R()<.5,skin=o.skin||pk(SKIN),hair=o.hair||pk(HAIR),pants=o.pants||pk(PANTS),shoe=(o.feet&&o.feet.c)||o.shoe||pk(SHOE),
 T=o.top||{s:(o.sleeve!=null?!!o.sleeve:R()<.3)?'long':'tee',c:shirt},ts=T.s,tc=T.c,lng=ts!=='tee',jk=ts==='jacket'?.012:0,jj=ts==='jacket'?.006:0,
 shorts=!!(o.legs&&o.legs.s==='shorts'),HD=o.head,hat=!!(HD&&HD.s==='hat'),hds=HD&&HD.s,cover=!!(hds==='beanie'||hds==='tophat'),cap=HD?HD.s==='cap':(o.cap!=null?!!o.cap:(!fem&&R()<.15)),capC=(HD&&HD.s==='cap')?HD.c:pk(CAPS),
 hs=o.hs||(fem?(R()<.75?'long':'short'):(R()<.08?'bald':'short')),
 nk={s:.85,l:1.3}[o.ns]||1,bd=o.bd||'none',
 sh=fem?.185:.21,wst=fem?.145:.165,hipR=fem?.185:.17,skD=shade(skin,.92),hD=shade(hair,.8),iris=o.iris!=null?o.iris:pk([0x3b2a1a,0x2a4a6a,0x3a5a3a]),
 zf=y=>(wst+jk+(sh-wst)*((y-.02)/.56))*.58;
 const g=new THREE.Group(),hips=new THREE.Group(),up=new THREE.Group();hips.position.y=.94;g.add(hips);hips.add(up);
 // torso + pelvis + hombros
 const TM=[pCyl(sh+jk,wst+jk,.56,tc,0,.3,0,1,1,.58),pCyl(wst+.015,hipR,.22,pants,0,-.06,0,1,1,.62),pCyl(wst+.012,wst+.012,.05,shade(pants,.5),0,.05,0,1,1,.62),
  pSph(.07+jj,tc,sh+.012,.52,0),pSph(.07+jj,tc,-sh-.012,.52,0)];
 if(fem)TM.push(pSph(.06,tc,.065,.4,.05,1,1,.8),pSph(.06,tc,-.065,.4,.05,1,1,.8));
 if(ts==='shirt'){TM.push(pCyl(.082,.088,.035,shade(tc,.92),0,.595,.005,1,1,.95));for(let k=0;k<4;k++){const y=.5-k*.11;TM.push(pSph(.0085,0xf4f4f4,0,y,zf(y)+.004))}}
 if(ts==='jacket'){TM.push(pCyl(.09,.098,.045,shade(tc,.85),0,.6,.005,1,1,1));const zg=new THREE.BoxGeometry(.012,.54,.008);zg.rotateX(.0466);TM.push(pG(zg,0xbfc3c8,0,.3,zf(.3)+.004,1,1,1),pBx(.07,.012,.01,shade(tc,.7),.1,.2,zf(.2)+.003),pBx(.07,.012,.01,shade(tc,.7),-.1,.2,zf(.2)+.003))}
 const rad=y=>wst+jk+(sh-wst)*((y-.02)/.56),zc=y=>zf(y)+.005,
  dsc=(r,c,x,y,z)=>{const g=new THREE.CylinderGeometry(r,r,.008,16);g.rotateX(Math.PI/2);return pG(g,c,x,y,z,1,1,1)},
  rbx=(w,h,c,x,y,z,rz,rx)=>{const g=new THREE.BoxGeometry(w,h,.008);if(rx)g.rotateX(rx);g.rotateZ(rz||0);return pG(g,c,x,y,z,1,1,1)};
 const TP=T.p,c2=T.c2;
 if(TP==='heart'){TM.push(dsc(.036,c2,-.032,.44,zc(.44)),dsc(.036,c2,.032,.44,zc(.44)),rbx(.07,.07,c2,0,.41,zc(.41),Math.PI/4))}
 else if(TP==='star'){TM.push(rbx(.1,.1,c2,0,.42,zc(.42),0),rbx(.1,.1,c2,0,.42,zc(.42)+.001,Math.PI/4))}
 else if(TP==='bolt'){TM.push(rbx(.032,.1,c2,.012,.455,zc(.45),.5),rbx(.032,.1,c2,-.012,.375,zc(.38),.5),rbx(.075,.026,c2,0,.415,zc(.415)+.001,0))}
 else if(TP==='skull'){TM.push(dsc(.05,c2,0,.445,zc(.44)),rbx(.056,.044,c2,0,.39,zc(.39),0),dsc(.014,0x111111,-.021,.447,zc(.44)+.003),dsc(.014,0x111111,.021,.447,zc(.44)+.003),rbx(.012,.014,0x111111,0,.425,zc(.43)+.003,0),rbx(.005,.03,0x111111,-.012,.39,zc(.39)+.003,0),rbx(.005,.03,0x111111,.012,.39,zc(.39)+.003,0))}
 else if(TP==='smile'){TM.push(dsc(.065,c2,0,.41,zc(.41)),dsc(.009,0x111111,-.022,.427,zc(.42)+.003),dsc(.009,0x111111,.022,.427,zc(.42)+.003));[[-.03,.396],[-.015,.386],[0,.382],[.015,.386],[.03,.396]].forEach(q=>TM.push(dsc(.0065,0x111111,q[0],q[1],zc(.39)+.003)))}
 else if(TP==='rainbow'){[0xe53935,0xfb8c00,0xfdd835,0x43a047,0x1e88e5].forEach((c,i)=>TM.push(dsc(.075-i*.012,c,0,.4,zc(.4)+i*.0015)));TM.push(rbx(.17,.07,tc,0,.362,zc(.4)+.01,0))}
 else if(TP==='sun'){[0,Math.PI/2,Math.PI/4,-Math.PI/4].forEach(a=>TM.push(rbx(.012,.125,c2,0,.41,zc(.41),a)));TM.push(dsc(.04,c2,0,.41,zc(.41)+.002))}
 else if(TP==='cat'){TM.push(pCyl(0,.022,.045,c2,-.034,.462,zc(.46)),pCyl(0,.022,.045,c2,.034,.462,zc(.46)),dsc(.052,c2,0,.41,zc(.41)),dsc(.008,0x111111,-.02,.418,zc(.41)+.003),dsc(.008,0x111111,.02,.418,zc(.41)+.003),dsc(.008,0xe58a9b,0,.4,zc(.4)+.003),rbx(.05,.004,0x444444,0,.392,zc(.39)+.003,.2),rbx(.05,.004,0x444444,0,.392,zc(.39)+.003,-.2))}
 else if(TP==='stripes'){for(let y=.1;y<.56;y+=.1)TM.push(pCyl(rad(y+.0175)+.004,rad(y-.0175)+.004,.035,c2,0,y,0,1,1,.58))}
 else if(TP==='vstripes'){[-.07,-.03,.03,.07].forEach(x=>TM.push(rbx(.02,.5,c2,x,.3,zc(.3),0,.0466)));TM.push(dsc(.016,c2,.085,.5,zc(.5)))}
 else if(TP==='band'){TM.push(pCyl(rad(.44)+.004,rad(.36)+.004,.08,c2,0,.4,0,1,1,.58))}
 else if(TP==='polo'){TM.push(pCyl(.085,.092,.04,shade(tc,1.25),0,.595,.005,1,1,.95),pBx(.03,.14,.008,shade(tc,.85),0,.5,zc(.5)));for(let k=0;k<2;k++)TM.push(pSph(.0085,0xf4f4f4,0,.54-k*.045,zc(.5)+.004))}
 if(ts==='hoodie'){TM.push(pSph(.1,tc,0,.6,-.075,1.3,.75,.95),pCyl(.088,.095,.04,shade(tc,.8),0,.6,.005,1,1,1),pBx(.2,.09,.01,shade(tc,.85),0,.14,zf(.14)+.006),pBx(.01,.1,.008,0xeeeeee,-.032,.5,zc(.5)),pBx(.01,.1,.008,0xeeeeee,.032,.5,zc(.5)));TM.push(pCyl(rad(.08)+.004,rad(.02)+.004,.06,shade(tc,.82),0,.05,0,1,1,.58))}
 if(ts==='sweater'){TM.push(pCyl(.085,.092,.06,shade(tc,.88),0,.6,.005,1,1,1),pCyl(rad(.08)+.004,rad(.02)+.004,.06,shade(tc,.82),0,.05,0,1,1,.58))}
 if(o.neck){const nc=o.neck.c,nk=o.neck.k;
  if(!nk)TM.push(pCyl(.078,.085,.075,nc,0,.605,.005,1,1,1),pCyl(.0805,.0875,.02,shade(nc,.7),0,.6,.005,1,1,1),pBx(.07,.3,.03,nc,.05,.43,.12));
  else{if(ts!=='shirt'&&nk!=='chain')TM.push(pCyl(.084,.09,.035,0xf4f4f4,0,.595,.005,1,1,.98));
   if(nk==='tie')TM.push(pBx(.034,.04,.02,nc,0,.575,zf(.575)+.012),pBx(.048,.2,.012,nc,0,.465,zf(.465)+.01),pBx(.04,.04,.012,nc,0,.35,zf(.35)+.01));
   else if(nk==='bow')TM.push(pSph(.016,shade(nc,1.3),0,.575,zf(.575)+.01),pBx(.045,.032,.012,nc,.036,.575,zf(.575)+.008),pBx(.045,.032,.012,nc,-.036,.575,zf(.575)+.008));
   else if(nk==='chain'){const tg=new THREE.TorusGeometry(.088,.007,6,22);tg.rotateX(Math.PI/2);const pg=new THREE.BoxGeometry(.03,.03,.014);pg.rotateZ(Math.PI/4);TM.push(pG(tg,nc,0,.586,.0,1,1,1.38),pBx(.007,.03,.007,nc,0,.565,.126),pG(pg,nc,0,.538,.127,1,1,1),pSph(.008,0xd62828,0,.538,.136))}}}
 //
 if(o.back&&o.back.k==='cape'){const bc=o.back.c,cg=new THREE.BoxGeometry(.4,.8,.016);cg.rotateX(.07);TM.push(pG(cg,bc,0,.18,-.145,1,1,1),pCyl(.1,.108,.045,shade(bc,.8),0,.6,-.005,1,1,1),pSph(.02,0xf5c518,.095,.585,.05),pSph(.02,0xf5c518,-.095,.585,.05),pBx(.2,.012,.012,0xf5c518,0,.585,.1))}
 if(o.back&&!o.back.k){const bc=o.back.c;TM.push(pBx(.3,.38,.14,bc,0,.33,-.175),pBx(.3,.08,.15,shade(bc,.85),0,.55,-.175),pBx(.2,.14,.06,shade(bc,1.2),0,.2,-.24),pBx(.045,.34,.015,0x1b1b1b,.1,.36,.118),pBx(.045,.34,.015,0x1b1b1b,-.1,.36,.118),pBx(.045,.015,.2,0x1b1b1b,.1,.545,-.0),pBx(.045,.015,.2,0x1b1b1b,-.1,.545,-.0))}
 up.add(mergeMesh(TM));
 // cabeza
 const H=[pCyl(.045,.05,.1,skin,0,.04,0),pSph(.115,skin,0,.19,0,.92,1.08,1),pSph(.026,skD,.108,.19,0,.5,1,.8),pSph(.026,skD,-.108,.19,0,.5,1,.8),
  pSph(.019*nk,shade(skin,.96),0,.172,.118+(nk-1)*.01,.9,1.1,1.2)];
 // boca (mo: normal, smile, lips), con la barba completa un poco más adelante
 {const mc=fem?0xb04a55:0x8a4a4a,mz=bd==='full'?.118:.106;
  if(o.mo==='smile')H.push(pBx(.02,.008,.01,mc,0,.126,mz),pBx(.016,.008,.01,mc,.019,.132,mz-.003),pBx(.016,.008,.01,mc,-.019,.132,mz-.003));
  else if(o.mo==='lips')H.push(pBx(.05,.014,.012,0xc2185b,0,.13,mz+.001),pBx(.04,.008,.012,0xa01048,0,.121,mz));
  else H.push(pBx(.042,.008,.01,mc,0,.13,mz))}
 [-1,1].forEach(s=>{H.push(pSph(.017,0xf5f5f5,s*.04,.205,.097,1,.8,.5),pSph(.0105,iris,s*.04,.205,.103,1,1,.5),pBx(.045,.008,.01,hD,s*.04,.228,.106));if(o.mk!=null)H.push(pBx(.046,.014,.01,o.mk,s*.04,.22,.105))});
 if(o.fr)[[.05,.17],[.066,.163],[.04,.161]].forEach(q=>[-1,1].forEach(s=>{const x=q[0]*s,z=.115*Math.sqrt(Math.max(0,1-(x/.1058)*(x/.1058)-((q[1]-.19)/.1242)*((q[1]-.19)/.1242)));H.push(pSph(.005,shade(skin,.62),x,q[1],z-.001,1,1,.6))}));
 // barba (bd: stubble, mustache, goatee, full) del color del pelo
 if(bd!=='none'){const bg=(R,t0,tl)=>new THREE.SphereGeometry(R,14,8,0,Math.PI,Math.PI*t0,Math.PI*tl);
  if(bd==='stubble')H.push(pG(bg(.1185,.56,.34),new THREE.Color(skin).lerp(new THREE.Color(hair),.55).getHex(),0,.19,0,.92,1.08,1));
  if(bd==='full')H.push(pG(bg(.126,.5,.4),hair,0,.19,0,.92,1.08,1),pSph(.06,hair,0,.075,.055,1.1,.9,1));
  if(bd!=='stubble'&&bd!=='full')H.push(pBx(.07,.014,.02,hair,0,.148,.114));
  if(bd==='mustache')H.push(pBx(.02,.012,.02,hair,.04,.142,.108),pBx(.02,.012,.02,hair,-.04,.142,.108));
  if(bd==='goatee')H.push(pBx(.04,.05,.03,hair,0,.1,.082))}
 if(hs!=='bald'){const fr=!cap&&!hat&&!cover,hr=hs==='buzz'?.118:.123; // fr: sin gorra/sombrero encima · estilos: short, buzz, long, ponytail, bun, afro, mohawk
  if(hs==='mohawk'){if(fr)for(let q=-4;q<=3;q++){const z=q*.022;H.push(pBx(.03,.08,.036,hair,0,.19+.124*Math.sqrt(Math.max(0,1-(z/.115)*(z/.115)))+.02,z))}}
  else if(hs==='afro'&&fr)H.push(pSph(.16,hair,0,.27,-.05,1,.9,.85));
  else{if(fr)H.push(pG(new THREE.SphereGeometry(hr,10,8,0,Math.PI*2,0,Math.PI*.37),hair,0,.2,-.006,.94,1.1,1.02));
   H.push(pG(new THREE.SphereGeometry(hr,10,8,Math.PI,Math.PI,0,Math.PI*(hs==='long'?.8:.72)),hair,0,.2,-.006,.94,1.1,1.02));
   if(hs!=='buzz')H.push(pBx(.016,.05,.04,hair,.1,.2,.03),pBx(.016,.05,.04,hair,-.1,.2,.03));
   if(hs==='long')H.push(pSph(.13,hair,0,.02,-.06,.92,1.55,.62));
   if(hs==='ponytail')H.push(pSph(.03,hair,0,.2,-.13),pCyl(.032,.016,.2,hair,0,.11,-.145));
   if(hs==='bun'&&fr)H.push(pSph(.05,hair,0,.325,-.04))}}
 if(cap)H.push(pG(new THREE.SphereGeometry(.13,10,8,0,Math.PI*2,0,Math.PI*.5),capC,0,.236,0,.95,1,1.04),pBx(.17,.012,.1,capC,0,.236,.12));
 if(hat)H.push(pCyl(.085,.095,.11,HD.c,0,.31,0),pCyl(.0965,.0965,.026,0x5a3a22,0,.2675,0),pCyl(.19,.19,.01,HD.c,0,.255,0,1,1,1.04));
 if(hds==='beanie'){const bc=HD.c;H.push(pG(new THREE.SphereGeometry(.13,12,8,0,Math.PI*2,0,Math.PI*.5),bc,0,.245,0,.96,1.06,1.05),pCyl(.134,.134,.05,shade(bc,1.18),0,.252,0,.96,1,1.05),pSph(.032,shade(bc,1.25),0,.385,0))}
 if(hds==='tophat'){const hc=HD.c;H.push(pCyl(.09,.095,.2,hc,0,.37,0),pCyl(.1,.1,.035,0x8a1f2b,0,.29,0),pCyl(.16,.16,.012,hc,0,.272,0,1,1,1.04))}
 if(hds==='crown'){const gc=HD.c;H.push(pCyl(.1,.088,.06,gc,0,.32,0,1,1,1.02));for(let k=0;k<6;k++){const an=k*Math.PI/3;H.push(pCyl(0,.026,.07,gc,Math.sin(an)*.094,.385,Math.cos(an)*.094*1.02),pSph(.011,k%2?0x3a9ad9:0xd62828,Math.sin(an)*.095,.325,Math.cos(an)*.097))}}
 if(o.eyes){const lc=o.eyes.c,fr=0x0a0a0a;[-1,1].forEach(s=>{H.push(pBx(.056,.042,.01,fr,s*.04,.205,.1155),pBx(.05,.036,.012,lc,s*.04,.205,.119),pBx(.008,.008,.12,fr,s*.095,.208,.05))});H.push(pBx(.02,.008,.012,fr,0,.212,.1165))}
 const headG=new THREE.Group();headG.position.y=.58;headG.add(mergeMesh(H));up.add(headG);
 // brazos
 const mkArm=s=>{const a=new THREE.Group();a.position.set(s*(sh+.025),.52,0);a.rotation.z=s*.07;
  a.add(mergeMesh(lng?[pCyl(.052+jj,.044+jj,.28,tc,0,-.14,0),pSph(.045+jj,tc,0,-.28,0)]:[pCyl(.052,.046,.17,tc,0,-.085,0),pCyl(.046,.041,.115,skin,0,-.2275,0),pSph(.043,skin,0,-.28,0)]));
  const F=[pCyl(.042+jj,.034+jj,.25,lng?tc:skin,0,-.125,0),pSph(.04,skin,0,-.285,.006,.85,1.2,.65)];
  if(lng&&ts!=='tee')F.push(pCyl(.036+jj,.036+jj,.03,shade(tc,.8),0,-.235,0));
  if(s===1&&o.wrist){const wb=o.wrist.c||0x1d1d1d;if(o.wrist.k==='band')F.push(pCyl(.0385,.0365,.03,wb,0,-.2,0),pSph(.01,0xf4f4f4,.039,-.2,0));else F.push(pCyl(.0385,.0365,.028,wb,0,-.2,0),pBx(.013,.034,.034,o.wrist.f||0xcfd2d6,.04,-.2,0),pBx(.006,.024,.024,o.wrist.f?0x3a2c0a:0x101010,.0465,-.2,0))}
  const e=new THREE.Group();e.position.y=-.28;e.add(mergeMesh(F));a.add(e);up.add(a);return[a,e]};
 const[aP,eP]=mkArm(1),[aM,eM]=mkArm(-1);
 // piernas
 const sole=(o.feet&&o.feet.sole)||0x222222,acc=o.feet&&o.feet.accent;
 const mkLeg=s=>{const l=new THREE.Group();l.position.set(s*.09,-.02,0);
  l.add(mergeMesh(shorts?[pCyl(.09,.084,.22,pants,0,-.11,0),pCyl(.085,.085,.02,shade(pants,.88),0,-.22,0),pCyl(.0775,.066,.24,skin,0,-.34,0),pSph(.066,skin,0,-.46,0)]:[pCyl(.088,.066,.46,pants,0,-.23,0),pSph(.066,pants,0,-.46,0)]));
  const k=new THREE.Group();k.position.y=-.46;
  const K=[pCyl(.064,.05,.41,shorts?skin:pants,0,-.205,0),pBx(.1,.06,.26,shoe,0,-.43,.05),pSph(.052,shoe,0,-.425,.16,.95,.75,1.1),pBx(.104,.014,.27,sole,0,-.453,.05)];
  if(acc)K.push(pBx(.104,.04,.06,acc,0,-.43,-.045));
  if(o.feet&&o.feet.boot){const bh=o.feet.boot;K.push(pCyl(.07,.062,bh,shoe,0,-.41+bh/2,0),pCyl(.073,.073,.02,shade(shoe,.8),0,-.41+bh,0))}
  k.add(mergeMesh(K));l.add(k);hips.add(l);return[l,k]};
 const[lP,kP]=mkLeg(1),[lM,kM]=mkLeg(-1);
 g.userData.P={hips,up,headG,aP,aM,eP,eM,lP,lM,kP,kM,amp:0,mode:0,pm:1,mw:0,ph0:R()*6.28};
 if(!o.fixed)g.scale.setScalar(.94+R()*.12);
 if(!o.noIdle)IDLERS.push(g);
 if(o.mine)MINE.push(g);
 return g}
// reconstruye el aspecto de un personaje (conserva postura y animación)
function redress(g){const u=g.userData.P,keep=u?{mode:u.mode,pm:u.pm,mw:u.mw,amp:u.amp,ph0:u.ph0}:{},n=person(0xdd3322,outfitOpts());
 {const k=MINE.indexOf(n);if(k>=0)MINE.splice(k,1)}
 while(g.children.length){const c=g.children[0];g.remove(c);c.traverse(x=>{if(x.geometry)x.geometry.dispose()})}
 const hp=n.children[0];n.remove(hp);g.add(hp);g.userData.P=Object.assign(n.userData.P,keep)}
function applyOutfit(){redress(body);redress_riders()}
function redress_riders(){cars.forEach(c=>{const rd=c.m&&c.m.userData&&c.m.userData.rider;if(rd){redress(rd);animPerson(rd,0,0,1)}})}
const POSE={1:{hy:.54,th:-1.5,kn:1.5,ar:-.45,el:-.95,lean:.04,hd:0},2:{hy:.54,th:-1.2,kn:1.45,ar:-2.15,el:-.2,lean:.95,hd:-.7}};
function setSit(g,on){const u=g.userData.P;if(u){u.mode=on?1:0;if(on)u.pm=1}}
function animPerson(g,ph,amp,dt){const u=g.userData.P;if(!u)return;const k=Math.min(1,10*dt),t=performance.now()/1000+u.ph0;
 u.amp+=(amp-u.amp)*k;u.mw+=((u.mode?1:0)-u.mw)*k;if(u.mode)u.pm=u.mode;
 const a=u.amp,w=u.mw,p=POSE[u.pm],s=Math.sin(ph),c=Math.cos(ph),c2=-c,L=(x,y)=>x+(y-x)*w,q=1-Math.min(1,a);
 u.hips.position.y=L(.94,p.hy);
 u.lP.rotation.x=L(-s*.65*a,p.th);u.lM.rotation.x=L(s*.65*a,p.th);
 u.kP.rotation.x=L(Math.max(0,c)*.95*a+.04*a,p.kn);u.kM.rotation.x=L(Math.max(0,c2)*.95*a+.04*a,p.kn);
 u.aP.rotation.x=L(s*.55*a+Math.sin(t*1.3)*.03*q,p.ar);u.aM.rotation.x=L(-s*.55*a+Math.sin(t*1.3+1.7)*.03*q,p.ar);
 u.eP.rotation.x=L(-(.18+a*(.25-.2*s)),p.el);u.eM.rotation.x=L(-(.18+a*(.25+.2*s)),p.el);
 u.up.rotation.x=L(.05*a,p.lean);u.up.rotation.y=L(s*.12*a,0);
 u.up.scale.set(1,1+.006*Math.sin(t*1.8),1+.012*Math.sin(t*1.8));
 u.headG.rotation.x=L(0,p.hd);u.headG.rotation.y=L(-s*.12*a+Math.sin(t*.45)*.28*q,0)}
