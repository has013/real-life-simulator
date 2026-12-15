'use strict';
// Cajas de la fábrica: lo que compras en el mayorista va a UNA caja (máx. 40 uds) que llevas en las manos.
// La descargas en el almacén desde la ventana de tu negocio (L). Se guarda en flags.caja={it:{nombre:uds},n:total,v:euros pagados}.
const CAJA_MAX=40;
let cajaH=null,cajaMesh=null;
const cajaGet=()=>flags.caja&&flags.caja.n>0?flags.caja:null;
const cajaNom=k=>k.replace(/^i:/,'');
function cajaTxt(c){return Object.keys(c.it).map(k=>cajaNom(k)+' ×'+c.it[k]).join(', ')}
// Mete un pack de 10 en la caja (la compra ya pasó por aquí: cobra y apunta)
function cajaCompra(key,coste){
  const c=flags.caja&&flags.caja.n>0?flags.caja:{it:{},n:0,v:0};
  if(c.n+10>CAJA_MAX){toast('📦 La caja está llena ('+c.n+'/'+CAJA_MAX+'). Llévala a tu negocio y descárgala');return false}
  if(!pay(coste))return false;
  c.it[key]=(c.it[key]||0)+10;c.n+=10;c.v=(c.v||0)+coste;flags.caja=c;
  toast('📦 En la caja: '+cajaNom(key)+' ×10 ('+c.n+'/'+CAJA_MAX+')');cajaSync();
  if(facW)talk(facW);return true}
// Sustituyen a las compras de siempre (tiendas-negocios.js): ahora van a la caja y no al almacén
whBuy=function(k,i){const q=PRODS[k][i];cajaCompra(q[0],Math.round(q[1]*10))};
whBuyI=function(i){const q=ING[i];cajaCompra('i:'+q[0],Math.round(q[1]*10))};
function cajaHtml(donde){
  const c=cajaGet();
  if(donde==='fab'){
    if(!c)return'<p>📦 <b>Sin caja.</b> Cada compra va a una caja de máx. '+CAJA_MAX+' uds. Solo puedes llevar una.</p>';
    return'<div class="r"><i class="ic">📦</i><span>Llevas una caja: <b>'+c.n+'/'+CAJA_MAX+'</b><br><small>'+cajaTxt(c)+'</small></span><button onclick="cajaDevolver()" style="background:#666">Devolver</button></div>'}
  if(!c)return'';
  return'<div class="r"><i class="ic">📦</i><span>Llevas una caja: <b>'+c.n+'/'+CAJA_MAX+'</b><br><small>'+cajaTxt(c)+'</small></span><button onclick="cajaVaciar()">Descargar en la tienda</button></div>'}
// Descargar la caja en tu negocio (desde la ventana L): lo que vende la tienda va a sus estanterías (h.stock, hasta stCap);
// lo que no cabe, lo que no vende y los ingredientes (i:…, para hornear) van al almacén (wh), como hacen los empleados
function cajaVaciar(){
  const c=cajaGet();if(!c)return;
  const h=cajaH,P=h&&typeof PRODS!=='undefined'&&PRODS[h.ty],cap=P&&typeof stCap==='function'?stCap(h):0;let ti=0,al=0;
  Object.keys(c.it).forEach(k=>{let u=c.it[k];
    if(P&&P.some(q=>q[0]===k)){h.stock=h.stock||{};const cabe=Math.max(0,Math.min(u,cap-(h.stock[k]||0)));h.stock[k]=(h.stock[k]||0)+cabe;u-=cabe;ti+=cabe}
    if(u>0){wh[k]=(wh[k]||0)+u;al+=u}});
  toast('📦 Caja descargada: '+(ti?ti+' uds a la tienda':'')+(ti&&al?' y ':'')+(al?al+' uds al almacén':''));flags.caja=null;cajaSync();
  if(typeof saveGame==='function')saveGame();
  if(cajaH)dlg.innerHTML=bizHtml(cajaH)}
// Devolver la caja a la fábrica: te devuelve lo que pagaste
function cajaDevolver(){
  const c=cajaGet();if(!c)return;
  money+=Math.round(c.v||0);sfx.cash();toast('Caja devuelta. Recuperas '+Math.round(c.v||0)+' €');flags.caja=null;cajaSync();
  if(facW)talk(facW)}
// Ventanas: se añade la caja arriba de la ventana de la fábrica y de la mercancía del negocio
const whHtml0=whHtml,bizStock0=bizStock;
whHtml=function(fk){return cajaHtml('fab')+whHtml0(fk).replace('Se guardan en tu almacén y luego los repones en tu local (L).','Van a tu caja (máx. '+CAJA_MAX+' uds, una caja a la vez). Llévala a tu local (L) y descárgala: va a las estanterías (lo que no quepa, al almacén).')};
bizStock=function(h){cajaH=h;return cajaHtml('loc')+bizStock0(h)};
// Caja 3D en las manos del jugador (se crea y se quita sola; se revisa cada 0,5 s por si refreshLook rehace el modelo)
function cajaSync(){
  const c=cajaGet();
  if(c&&!cajaMesh){
    const g=new THREE.Group(),m=new THREE.Mesh(new THREE.BoxGeometry(.6,.42,.5),new THREE.MeshLambertMaterial({color:0xb8864b})),
      t=new THREE.Mesh(new THREE.BoxGeometry(.14,.43,.52),new THREE.MeshLambertMaterial({color:0xd9c29a}));
    g.add(m);g.add(t);g.position.set(0,1.0,.42);cajaMesh=g}
  if(c&&cajaMesh&&cajaMesh.parent!==body)body.add(cajaMesh);
  if(!c&&cajaMesh){if(cajaMesh.parent)cajaMesh.parent.remove(cajaMesh);cajaMesh=null}}
setInterval(cajaSync,500);

// ---------- Cajas en las furgos ----------
// Furgos con zona de carga (tipo de coche → cajas). Hay que ser dueño (c.owned). La carga vive en c.cj=[{it,n,v},…] y se guarda con el coche.
const CAJ_FURGO={transporte:8,van:3,camion:20};
const cajaCap=c=>CAJ_FURGO[c.t]||0;
// Lee la carga guardada (valida los datos) y se la pone al coche: la llama loadGame (guardado-sonido-movil.js)
function cajaCarga(c,cj){
  const cap=cajaCap(c);if(!cap||!Array.isArray(cj))return;
  c.cj=cj.slice(0,cap).map(b=>{
    if(!b||typeof b.it!=='object'||!b.it)return null;
    const it={};let n=0;
    Object.keys(b.it).slice(0,12).forEach(k=>{const u=Math.floor(Number(b.it[k]));if(u>0&&k.length<=40){it[k]=Math.min(CAJA_MAX,u);n+=it[k]}});
    return n>0&&n<=CAJA_MAX?{it,n,v:Math.max(0,Number(b.v)||0)}:null}).filter(Boolean)}
// Punto de carga detrás de la furgo: un objeto con E que sigue al coche (x, z e y son calculados)
function cajaFurgoIA(c){
  const m=new THREE.Object3D();IA(m,'cajaFurgo',{car:c});
  const e=INTERACTS[INTERACTS.length-1],d=()=>((SPEC[c.t]&&SPEC[c.t].l)||5)/2+.7;
  Object.defineProperty(e,'x',{get:()=>c.x-Math.sin(c.h)*d()});
  Object.defineProperty(e,'z',{get:()=>c.z-Math.cos(c.h)*d()});
  Object.defineProperty(e,'y',{get:()=>typeof py==='number'?py:0});
  c.cjE=e}
// Cada segundo: crea el punto de carga de tus furgos y quita el de las que ya no son tuyas
function cajaFurgoSync(){
  if(typeof cars==='undefined'||typeof INTERACTS==='undefined'||typeof IA!=='function')return;
  cars.forEach(c=>{if(c.owned&&cajaCap(c)&&!c.cjE)cajaFurgoIA(c)});
  for(let i=INTERACTS.length-1;i>=0;i--){const e=INTERACTS[i];
    if(e.type==='cajaFurgo'&&(!cars.includes(e.extra.car)||!e.extra.car.owned)){delete e.extra.car.cjE;INTERACTS.splice(i,1)}}}
setInterval(cajaFurgoSync,1000);
if(typeof IDEF!=='undefined')IDEF.cajaFurgo={
  txt:o=>{const c=o.extra.car,n=(c.cj||[]).length,cap=cajaCap(c);
    return cajaGet()?(n>=cap?'🚐 La furgo está llena ('+n+'/'+cap+' cajas)':'E: dejar la caja en la furgo ('+n+'/'+cap+')'):(n?'E: coger una caja de la furgo ('+n+'/'+cap+')':'🚐 Furgo vacía · lleva una caja y pulsa E')},
  act:o=>{const c=o.extra.car,cap=cajaCap(c);c.cj=c.cj||[];
    if(cajaGet()){
      if(c.cj.length>=cap){toast('La furgo está llena ('+cap+' cajas)');return}
      c.cj.push(flags.caja);flags.caja=null;cajaSync();sfx.door(true);toast('📦 Caja en la furgo ('+c.cj.length+'/'+cap+')')}
    else if(c.cj.length){flags.caja=c.cj.pop();cajaSync();sfx.door(true);toast('📦 Coges una caja: '+cajaTxt(flags.caja)+' ('+c.cj.length+'/'+cap+' en la furgo)')}
    else toast('La furgo está vacía')}};
