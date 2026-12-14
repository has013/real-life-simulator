/* ===============================================================================================
   FICHA · muebles-catalogo.js
   Qué hay:          Muebles de negocio que se colocan con la herramienta 🛋️ del modo construcción (se añaden a FURN).
   Tócalo si quieres: añadir o cambiar el aspecto de un mueble para construir (supermercado, bar, boutique, panadería…)
   Este fichero se carga justo después de construccion.js (donde está FURN) y comparte variables con todos los demás.
   =============================================================================================== */
'use strict';
// Cada mueble: ico (icono), fp [ancho,fondo] en metros, h (alto, para chocar), it (null o 'sit' si te puedes sentar),
// wl:1 si va pegado a la pared de atrás, nc:true si se puede pisar, y p: a=>{…} que dibuja piezas con
// a(x, y, z, ancho, alto, fondo, color, ¿brilla?) donde x/z son desde el centro e y es la base de la pieza. El frente mira a +z.
// Después de añadirlo aquí, hay que ponerlo a la venta en la tienda de muebles (con cat:'Muebles' y el mismo nombre).
Object.assign(FURN,{
 // ---- Supermercado ----
 'Cinta de caja':{ico:'🧾',fp:[2.4,.9],h:1.3,it:null,p:a=>{a(0,0,0,2.3,.78,.84,0x5b6672);a(0,.06,.425,2.1,.5,.01,0x3d8bd9);a(.15,.78,.05,1.7,.04,.5,0x25282c);
  [-.3,.15,.6,1.05].forEach(x=>a(x,.8,.05,.03,.01,.5,0x3a3f45));a(.15,.78,-.24,1.7,.07,.04,0xb8bcc2);a(.15,.78,.34,1.7,.07,.04,0xb8bcc2);
  a(-.93,.78,0,.42,.05,.8,0xece4d4);a(1,.78,0,.3,.05,.8,0xb8bcc2);a(-.93,.83,-.1,.3,.14,.3,0x2b2f36);a(-.93,.97,-.2,.28,.18,.05,0x2b2f36);a(-.93,1,-.17,.22,.12,.01,0x7fe0a0,true);
  a(-.55,.82,.1,.2,.03,.12,0x111111);a(-.55,.835,.1,.12,.004,.07,0xff3b3b,true);a(-1.1,.83,-.38,.04,.32,.04,0x555a60);a(-1.1,1.15,-.38,.24,.14,.04,0x2ecc71,true)}},
 'Expositor de fruta':{wl:1,ico:'🍎',fp:[1.6,1],h:1.25,it:null,p:a=>{a(0,0,0,1.55,.4,.95,0x8a5a32);a(0,.4,-.3,1.55,.2,.35,0x8a5a32);
  [[-.5,0xc0392b],[0,0xe67e22],[.5,0xf1c40f]].forEach(q=>a(q[0],.4,.25,.5,.1,.4,q[1]));[[-.5,0x2ecc71],[0,0xe74c3c],[.5,0x8e44ad]].forEach(q=>a(q[0],.6,-.3,.5,.1,.3,q[1]));
  a(0,.4,.48,1.55,.03,.03,0x6b4423);a(0,.6,-.47,1.55,.6,.04,0x6b4423);a(0,.95,-.44,1,.2,.02,0x2e8b3a);a(0,1,-.43,.8,.1,.01,0xfff2a8,true)}},
 'Congelador de isla':{ico:'❄️',fp:[1.9,.95],h:.95,it:null,p:a=>{a(0,0,0,1.8,.74,.9,0xe8eaec);a(0,.3,.455,1.8,.12,.01,0x2f6fb0);a(0,.3,-.455,1.8,.12,.01,0x2f6fb0);a(0,.55,.457,1.4,.05,.01,0x9fe0ff,true);
  [0xe74c3c,0x3498db,0xf1c40f,0x2ecc71,0x9b59b6,0xe67e22].forEach((c,k)=>{a(-.75+k*.3,.74,-.2,.26,.1,.34,c);a(-.75+k*.3,.74,.2,.26,.08,.34,[0xecf0f1,0xe74c3c,0x3498db][k%3])});
  a(0,.74,.44,1.84,.14,.04,0xb8bcc2);a(0,.74,-.44,1.84,.14,.04,0xb8bcc2);a(-.9,.74,0,.04,.14,.92,0xb8bcc2);a(.9,.74,0,.04,.14,.92,0xb8bcc2)}},
 'Palé de cajas':{ico:'📦',fp:[1.3,1.1],h:1.4,it:null,p:a=>{[-.5,0,.5].forEach(x=>a(x,0,0,.14,.12,1,0xa8763e));[-.4,-.13,.13,.4].forEach(z=>a(0,.12,z,1.2,.03,.2,0xb98a52));
  [[-.28,-.24,0xc9a06a],[.28,-.24,0xb88b55],[-.28,.24,0xb88b55],[.28,.24,0xc9a06a]].forEach(q=>{a(q[0],.15,q[1],.54,.4,.46,q[2]);a(q[0],.55,q[1],.54,.4,.46,q[2]===0xc9a06a?0xb88b55:0xc9a06a)});
  a(-.28,.95,.24,.54,.4,.46,0xc9a06a);a(.28,.95,-.24,.54,.4,.46,0xb88b55);a(-.28,.3,.475,.2,.12,.01,0xffffff);a(.28,.7,.475,.2,.12,.01,0xffffff)}},
 'Expositor de ofertas':{ico:'🏷️',fp:[1,.9],h:2.1,it:null,p:a=>{a(0,0,0,1,.4,.9,0xc0392b);a(0,.4,0,.95,.04,.8,0xecf0f1);[0xf1c40f,0x3498db,0x2ecc71,0xe67e22].forEach((c,k)=>a(-.36+k*.24,.44,0,.2,.3,.6,c));
  a(0,.74,0,.95,.04,.7,0xecf0f1);[0xe74c3c,0x9b59b6,0x1abc9c].forEach((c,k)=>a(-.25+k*.25,.78,0,.2,.28,.5,c));a(0,1.06,0,.7,.04,.45,0xecf0f1);[0xf1c40f,0xe67e22].forEach((c,k)=>a(-.12+k*.24,1.1,0,.2,.26,.4,c));
  a(-.47,.4,-.42,.04,1.5,.04,0x555a60);a(.47,.4,-.42,.04,1.5,.04,0x555a60);a(0,1.75,-.4,1,.3,.06,0xe74c3c);a(0,1.82,-.365,.8,.14,.01,0xfff2a8,true)}}
});
