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
const CAJ_FURGO={transporte:8,van:3,camion:50};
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
  act:o=>{const c=o.extra.car,cap=cajaCap(c);c.cj=c.cj||[];if(typeof maletero==='function')maletero(c.m); // abre las puertas de atrás
    if(cajaGet()){
      if(c.cj.length>=cap){toast('La furgo está llena ('+cap+' cajas)');return}
      c.cj.push(flags.caja);flags.caja=null;cajaSync();sfx.door(true);toast('📦 Caja en la furgo ('+c.cj.length+'/'+cap+')')}
    else if(c.cj.length){flags.caja=c.cj.pop();cajaSync();sfx.door(true);toast('📦 Coges una caja: '+cajaTxt(flags.caja)+' ('+c.cj.length+'/'+cap+' en la furgo)')}
    else toast('La furgo está vacía')}};

// ---------- Almacén: un tipo de negocio que no vende nada y guarda cajas para repartirlas más tarde ----------
// Se monta como cualquier negocio (L en un local o terreno tuyo). Las cajas viven en flags.alm={'l:id' o 't:id':[{it,n,v},…]} (se guarda solo).
// Sitio: ALM_CAJAS × nivel (se amplía con dinero, como mejorar un negocio). En los locales se ven estanterías que se llenan de cajas.
const ALM_CAJAS=40;
LTYPES.almacen={n:'ALMACÉN',i:'📦',c:'#7a6248',m:0,fl:0x9b9a94,d:'No vende nada: guarda cajas de la fábrica para repartirlas más tarde.'};
const almK=h=>h.id>=100000?'t:'+(h.id-100000):'l:'+h.id;
const almL=h=>{flags.alm=flags.alm||{};return flags.alm[almK(h)]=flags.alm[almK(h)]||[]};
const almCap=h=>ALM_CAJAS*(h.lv||1);
// tu furgo o camión (con sitio para cajas) a menos de 20 m de la puerta
function almFurgo(h){const p=h.door||h;let b=null,bd=20;if(typeof cars==='undefined')return null;
  cars.forEach(c=>{if(!c.owned||!cajaCap(c))return;const d=Math.hypot(c.x-p.x,c.z-p.z);if(d<bd){bd=d;b=c}});return b}
function almHtml(h){const L=almL(h),cap=almCap(h),lv=h.lv||1,c=cajaGet(),f=almFurgo(h),fn=f?(f.cj||[]).length:0,fc=f?cajaCap(f):0,id=h.id;
  let t='<h2>📦 Almacén (nivel '+lv+'/5)</h2><p>Guarda aquí las cajas de la fábrica para repartirlas más tarde. No vende nada ni necesita a nadie en el mostrador.</p>';
  t+='<div class="r"><i class="ic">📦</i><span>Cajas guardadas</span><b>'+L.length+' / '+cap+'</b></div>';
  if(c)t+='<div class="r"><i class="ic">🤲</i><span>Llevas una caja: <b>'+c.n+' uds</b><br><small>'+cajaTxt(c)+'</small></span><button onclick="almMeter('+id+')">Guardar</button></div>';
  if(f)t+='<div class="r"><i class="ic">'+(f.t==='camion'?'🚚':'🚐')+'</i><span>Tu '+(f.spec&&f.spec.name||'furgo')+' está aquí al lado<br><small>'+fn+' / '+fc+' cajas dentro</small></span>'+(fn?'<button onclick="almDeFurgo('+id+')">Descargarla aquí</button>':'')+'</div>';
  t+=lv<5?'<div class="r"><span>Ampliar a nivel '+(lv+1)+' (+'+ALM_CAJAS+' cajas)'+(bizDeEmp(h)?'<br><small>Paga la empresa · saldo €'+(gesMig().cta||0)+'</small>':'')+'</span><b>€'+BIZUP[lv]+'</b><button onclick="almUp('+id+')">Ampliar</button></div>':'<p>Nivel máximo alcanzado.</p>';
  t+='<h3>Cajas</h3>'+(L.length?'':'<p><small>Vacío. Trae una caja en las manos (o tu furgo cargada) y guárdala aquí.</small></p>');
  L.forEach((b,i)=>{t+='<div class="r"><i class="ic">📦</i><span>'+b.n+' uds<br><small>'+cajaTxt(b)+'</small></span><button onclick="almSacar('+id+','+i+')">Coger</button>'+(f&&fn<fc?'<button onclick="almAFurgo('+id+','+i+')">A la furgo</button>':'')+'</div>'});
  return t+(typeof nomBizHtml==='function'?nomBizHtml(h):'')+sucOfferH(h)+'<div><button onclick="closeDlg()" style="background:#666">Salir</button></div>'}
const almOk=(id,msg)=>{if(msg)toast(msg);sfx.door(true);cajaSync();saveGame();bizOpen(id)};
function almMeter(id){const h=BO(id),c=cajaGet();if(!h||!c)return;const L=almL(h);if(L.length>=almCap(h)){toast('El almacén está lleno ('+L.length+' cajas). Amplíalo');return}
  L.push(c);flags.caja=null;almOk(id,'📦 Caja guardada en el almacén ('+L.length+'/'+almCap(h)+')')}
function almSacar(id,i){const h=BO(id),L=h&&almL(h);if(!L||!L[i])return;if(cajaGet()){toast('Ya llevas una caja: déjala antes de coger otra');return}
  flags.caja=L.splice(i,1)[0];almOk(id,'📦 Coges una caja: '+cajaTxt(flags.caja))}
function almDeFurgo(id){const h=BO(id),f=h&&almFurgo(h);if(!f||!(f.cj||[]).length)return;if(typeof maletero==='function')maletero(f.m);const L=almL(h);let n=0;
  while(f.cj.length&&L.length<almCap(h)){L.push(f.cj.pop());n++}
  almOk(id,n?'📦 '+n+' cajas de la furgo al almacén'+(f.cj.length?' (no caben '+f.cj.length+')':''):'El almacén está lleno')}
function almAFurgo(id,i){const h=BO(id),f=h&&almFurgo(h),L=h&&almL(h);if(!f||!L||!L[i])return;if(typeof maletero==='function')maletero(f.m);f.cj=f.cj||[];if(f.cj.length>=cajaCap(f)){toast('La furgo está llena');return}
  f.cj.push(L.splice(i,1)[0]);almOk(id,'📦 Caja cargada en la furgo ('+f.cj.length+'/'+cajaCap(f)+')')}
function almUp(id){const h=BO(id),lv=h&&(h.lv||1);if(!h||lv>=5||!(bizDeEmp(h)?empPagar(BIZUP[lv],'Ampliar almacén'):pay(BIZUP[lv])))return;h.lv=lv+1;almOk(id,'📦 Almacén ampliado: caben '+almCap(h)+' cajas')}
// la ventana L y la cuenta de medianoche saben que el almacén no vende (los antiguos se guardan en bizHtml0 y bizDay0)
const bizHtml0=bizHtml,bizDay0=bizDay;
bizHtml=function(h){return h&&h.ty==='almacen'?almHtml(h):bizHtml0(h)};
bizDay=function(h,msg){if(h&&h.ty==='almacen'){h.atend=0;return}return bizDay0(h,msg)};
// estanterías con cajas dentro de los locales que son almacén (se rehacen cuando cambia el número de cajas)
const ALM_G=new THREE.BoxGeometry(1,1,1),ALM_M={};
function almVer(){if(typeof HOUSES==='undefined'||typeof flags==='undefined')return;
  const E=flags.empresa;if(E&&E.a&&!(GES_TIPOS[E.a]||[]).includes('almacen'))GES_TIPOS[E.a]=(GES_TIPOS[E.a]||[]).concat('almacen'); // todos los ámbitos pueden tener almacén
  HOUSES.forEach(h=>{if(!h.local||!h.inner)return;const si=h.owned&&h.ty==='almacen',n=si?almL(h).length:-1;
    if(h.almN===n)return;if(h.almG){scene.remove(h.almG);h.almG=null}h.almN=n;if(!si)return;
    const q=h.inner,g=new THREE.Group(),fz=q.fz,P=(x,y,l,sx,sy,sz,c)=>{const m=new THREE.Mesh(ALM_G,ALM_M[c]||(ALM_M[c]=mat(c)));m.scale.set(sx,sy,sz);m.position.set(q.cx+x,G+.05+y+sy/2,q.cz+fz*l);g.add(m)},
      bk=-q.d/2+.75,hx=q.w/2-.75,S=[];
    // estantería del fondo (a lo ancho) y de los dos lados (dejando libre la entrada)
    P(0,0,bk,q.w-2,.04,.9,0x5d6166);[.8,1.6].forEach(y=>P(0,y,bk,q.w-2,.04,.9,0x8a8f95));
    for(let x=-q.w/2+1.2;x<=q.w/2-1.2;x+=.7)[.04,.84,1.64].forEach(y=>S.push([x,y,bk,0]));
    [-1,1].forEach(s=>{const l0=bk+1.2,l1=q.d/2-2.4;if(l1<=l0)return;P(s*hx,0,(l0+l1)/2,.9,.04,l1-l0+.6,0x5d6166);[.8,1.6].forEach(y=>P(s*hx,y,(l0+l1)/2,.9,.04,l1-l0+.6,0x8a8f95));
      for(let l=l0;l<=l1;l+=.7)[.04,.84,1.64].forEach(y=>S.push([s*hx,y,l,1]))});
    [-1,1].forEach(s=>P(s*(q.w/2-1),0,bk,.06,2.4,.06,0x44484d));
    S.slice(0,n).forEach((a,i)=>{const c=i%3?0xb8864b:0xa8763d;P(a[0],a[1],a[2],a[3]?.55:.6,.42,a[3]?.6:.55,c);P(a[0],a[1]+.42,a[2],a[3]?.57:.14,.01,a[3]?.14:.57,0xd9c29a)});
    h.almG=g;scene.add(g)})}
setInterval(almVer,1000);
// pedidos de reparto de las empresas de transporte (app «Pedidos»)
{const sc=document.createElement('script');sc.src='js/pedidos.js';document.head.appendChild(sc)}
