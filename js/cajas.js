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
  return'<div class="r"><i class="ic">📦</i><span>Llevas una caja: <b>'+c.n+'/'+CAJA_MAX+'</b><br><small>'+cajaTxt(c)+'</small></span><button onclick="cajaVaciar()">Descargar en el almacén</button></div>'}
// Descargar la caja en el almacén (desde la ventana L de tu negocio)
function cajaVaciar(){
  const c=cajaGet();if(!c)return;
  Object.keys(c.it).forEach(k=>{wh[k]=(wh[k]||0)+c.it[k]});
  toast('Caja descargada en tu almacén: '+cajaTxt(c));flags.caja=null;cajaSync();
  if(cajaH)dlg.innerHTML=bizHtml(cajaH)}
// Devolver la caja a la fábrica: te devuelve lo que pagaste
function cajaDevolver(){
  const c=cajaGet();if(!c)return;
  money+=Math.round(c.v||0);sfx.cash();toast('Caja devuelta. Recuperas '+Math.round(c.v||0)+' €');flags.caja=null;cajaSync();
  if(facW)talk(facW)}
// Ventanas: se añade la caja arriba de la ventana de la fábrica y de la mercancía del negocio
const whHtml0=whHtml,bizStock0=bizStock;
whHtml=function(fk){return cajaHtml('fab')+whHtml0(fk).replace('Se guardan en tu almacén y luego los repones en tu local (L).','Van a tu caja (máx. '+CAJA_MAX+' uds, una caja a la vez). Llévala a tu local (L), descárgala en el almacén y repón.')};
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
