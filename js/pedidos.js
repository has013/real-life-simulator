/* ===============================================================================================
   FICHA · pedidos.js
   Qué hay:          pedidos de reparto para las empresas de TRANSPORTE: las tiendas de la ciudad (súper, alimentación, bar,
                     hamburguesería, pizzería, muebles, moda) encargan mercancía; la compras en su fábrica (en cajas), se la llevas
                     y la entregas hablando con el dependiente. Al completar el pedido, la empresa cobra. App «Pedidos» del móvil.
   Tócalo si quieres: cambiar qué tiendas encargan, cuánto, cuánto se paga o cuántos pedidos hay a la vez
   Lo carga cajas.js (al final). No está en la lista de <script> de index.html.
   =============================================================================================== */
'use strict';
(function(){
// ---------- ajustes ----------
const PED_N=3,PED_MAX=3,PED_DIAS=2;     // pedidos ofrecidos cada día, pedidos aceptados a la vez, días de plazo
const PED_MARGEN=.45,PED_KM=.6;          // lo que se gana sobre lo que cuesta la mercancía (45 %) y € extra por cada metro de la fábrica a la tienda
const PED_CERCA=25;                      // a cuántos metros de la tienda tiene que estar tu furgo o camión para entregar desde ella
// tiendas de la ciudad que encargan: [clave de SHOPS, tipo de productos (PRODS)]
const CLI=[['super','super'],['food','super'],['bar','bar'],['burger','bar'],['pizza','bar'],['furn','muebles'],['shop','ropa']];
const esc=s=>sucEsc(s),eur=n=>'€'+Math.round(n);
// ¿tu empresa es de transporte? (busca el ámbito por su nombre en GES_AMB de movil-apps.js)
function tra(){const E=gesMig();if(!E)return null;const a=typeof GES_AMB!=='undefined'&&GES_AMB.find(q=>q[0]===E.a);return(a?/transport/i.test(a[2]):E.a==='tra')?E:null}
const P=()=>{flags.ped=flags.ped||{dia:0,n:0,L:[]};return flags.ped};
const tienda=k=>WORKERS.find(w=>w.key===k);
const fabKey=ty=>Object.keys(FACT).find(k=>FACT[k].includes(ty));
const fabPos=k=>{const w=tienda(k);return w&&w.sp?w.sp:PLACES.find(p=>p.key===k)||null};
const nom=k=>(SHOPS[k]&&SHOPS[k].n)||((PLACES.find(p=>p.key===k)||{}).n)||'la fábrica';
const ICO={super:'🛒',food:'🥖',bar:'🍺',burger:'🍔',pizza:'🍕',furn:'🛋️',shop:'👗'};
const resta=p=>Object.keys(p.it).reduce((n,k)=>n+Math.max(0,p.it[k]-(p.he[k]||0)),0);
// un pedido nuevo al azar: 1-3 productos, de 40 a 200 uds en total (packs de 10)
function nuevo(){const C=CLI.filter(c=>SHOPS[c[0]]&&tienda(c[0])&&PRODS[c[1]]&&fabKey(c[1]));if(!C.length)return null;
 const c=C[Math.floor(Math.random()*C.length)],Pr=PRODS[c[1]].slice().sort(()=>Math.random()-.5).slice(0,1+Math.floor(Math.random()*3)),it={};let coste=0;
 Pr.forEach(q=>{const u=10*(1+Math.floor(Math.random()*(20/Pr.length)));it[q[0]]=u;coste+=u*q[1]});
 const fk=fabKey(c[1]),a=fabPos(fk),w=tienda(c[0]),b=w&&(w.sp||w),d=a&&b?Math.hypot(a.x-b.x,a.z-b.z):300,s=P();
 return{id:++s.n,k:c[0],ty:c[1],fk,it,he:{},pago:Math.round(coste*(1+PED_MARGEN)+d*PED_KM),acc:0,dia:s.dia}}
// cada día: se cambian los pedidos sin aceptar y caducan los aceptados que pasan del plazo
function dia(){const s=P(),E=tra();if(!E)return;
 if(s.h!==undefined&&tod<s.h-6){s.dia++;s.L=s.L.filter(p=>p.acc&&s.dia-p.dia<=PED_DIAS);s.L.forEach(p=>{if(s.dia-p.dia===PED_DIAS)toast('📋 Último día para el pedido de '+nom(p.k))})}
 s.h=tod;
 if(s.hd!==s.dia){for(let i=s.L.filter(p=>!p.acc).length;i<PED_N;i++){const p=nuevo();if(p)s.L.push(p)}s.hd=s.dia}} // una tanda de pedidos nuevos al día
// ---------- entregar: cada unidad que sirve del pedido sale de la caja; lo demás se queda en la caja ----------
function sirve(p,b){let n=0;for(const k in b.it){const f=Math.max(0,p.it[k]-(p.he[k]||0));if(!f)continue;const u=Math.min(f,b.it[k]);p.he[k]=(p.he[k]||0)+u;b.it[k]-=u;b.n-=u;n+=u;if(!b.it[k])delete b.it[k]}return n}
function cobrar(p){const E=tra(),s=P();if(!E)return;E.cta=(E.cta||0)+p.pago;E.mov=[[new Date().toLocaleDateString('es-ES'),'Pedido de '+nom(p.k),p.pago]].concat(E.mov||[]).slice(0,8);
 s.L.splice(s.L.indexOf(p),1);sfx.cash();toast('✅ Pedido de '+nom(p.k)+' entregado: +'+eur(p.pago)+' para '+E.n)}
function furgoCerca(w){let b=null,bd=PED_CERCA;cars.forEach(c=>{if(!c.owned||!(c.cj||[]).length)return;const d=Math.hypot(c.x-w.sp.x,c.z-w.sp.z);if(d<bd){bd=d;b=c}});return b}
window.pedEntregar=function(id,deFurgo){const s=P(),p=s.L.find(q=>q.id===id&&q.acc),w=p&&tienda(p.k);if(!p||!w)return;let n=0;
 if(deFurgo){const c=furgoCerca(w);if(!c)return toast('No hay ninguna furgo tuya con cajas aquí al lado');if(typeof maletero==='function')maletero(c.m);
  c.cj.forEach(b=>n+=sirve(p,b));c.cj=c.cj.filter(b=>b.n>0)}
 else{const b=cajaGet();if(!b)return toast('No llevas ninguna caja');n=sirve(p,b);if(b.n<=0)flags.caja=null;cajaSync()}
 if(!n)toast('Esas cajas no llevan nada de este pedido');else{sfx.door(true);if(resta(p)>0)toast('📦 Entregadas '+n+' uds · faltan '+resta(p))}
 if(!resta(p))cobrar(p);saveGame();talk(w)};
// la ventana del dependiente: si tienes un pedido aceptado para esa tienda, sale arriba (talk de tiendas-negocios.js; el original queda en talk0)
const talk0=talk;
talk=function(w){talk0(w);if(!dlgOpen||!w||typeof flags==='undefined'||!flags.ped)return;const L=P().L.filter(p=>p.acc&&p.k===w.key);if(!L.length)return;
 const f=furgoCerca(w),c=cajaGet();let h='';
 L.forEach(p=>{h+='<div style="border:2px solid #e0a020;border-radius:10px;padding:8px;margin:8px 0"><b>📋 Pedido de reparto · '+eur(p.pago)+'</b><br><small>'+Object.keys(p.it).map(k=>esc(k)+' '+(p.he[k]||0)+'/'+p.it[k]).join(' · ')+'</small><div>'
  +(c?'<button onclick="pedEntregar('+p.id+',0)">Entregar la caja que llevas</button> ':'')+(f?'<button onclick="pedEntregar('+p.id+',1)">Entregar desde tu '+esc(f.spec&&f.spec.name||'furgo')+'</button>':'')
  +(!c&&!f?'<small>Trae la mercancía en una caja (o aparca tu furgo o camión aquí al lado).</small>':'')+'</div></div>'});
 const t=dlg.querySelector('h2');if(t)t.insertAdjacentHTML('afterend',h)};
// ---------- app del móvil ----------
function aceptar(id){const s=P(),p=s.L.find(q=>q.id===id);if(!p||p.acc)return;if(s.L.filter(q=>q.acc).length>=PED_MAX)return toast('Ya tienes '+PED_MAX+' pedidos en marcha');
 p.acc=1;p.dia=s.dia;toast('📋 Pedido aceptado: '+nom(p.k)+'. Compra en '+nom(p.fk));saveGame()}
function anular(id){const s=P(),p=s.L.find(q=>q.id===id);if(!p||!confirm('¿Anular el pedido de '+nom(p.k)+'? Lo ya entregado no se cobra.'))return;s.L.splice(s.L.indexOf(p),1);saveGame()}
const caja=h=>'<div style="background:#ffffff1f;border-radius:12px;padding:12px;margin-bottom:9px">'+h+'</div>';
function ficha(p){const plazo=PED_DIAS-(P().dia-p.dia);
 return caja('<b>'+(ICO[p.k]||'🏪')+' '+esc(nom(p.k))+'</b> · <b>'+eur(p.pago)+'</b><br><small>'+Object.keys(p.it).map(k=>esc(k)+' '+(p.acc?(p.he[k]||0)+'/':'')+p.it[k]).join(' · ')
  +'<br>Compra en: '+esc(nom(p.fk))+(p.acc?'<br>Plazo: '+(plazo>0?plazo+' día'+(plazo>1?'s':''):'hoy es el último día'):'')+'</small>'
  +'<div style="margin-top:6px">'+(p.acc?'<button class="phOpt" data-x="'+p.id+'"><span>Anular</span><b class="off">✕</b></button>':'<button class="phOpt" data-a="'+p.id+'" style="background:#27ae60"><span>Aceptar</span><b>✓</b></button>')+'</div>')}
function render(){const b=document.getElementById('phAppBody'),E=tra();
 if(!E){b.innerHTML=caja('📋 Los pedidos de reparto son para las empresas de <b>transporte</b>.<br><small>Crea una en la app Gestoría eligiendo ese ámbito.</small>');return}
 dia();const s=P(),A=s.L.filter(p=>p.acc),D=s.L.filter(p=>!p.acc);
 let h=caja('<small>Cómo funciona: acepta un pedido, compra la mercancía en su fábrica (va en cajas), llévala a la tienda y entrégala hablando con el dependiente. La empresa cobra al completarlo.</small>');
 h+='<h3>🚚 En marcha ('+A.length+'/'+PED_MAX+')</h3>'+(A.length?A.map(ficha).join(''):caja('<small>Ninguno.</small>'));
 h+='<h3>📋 Disponibles hoy</h3>'+(D.length?D.map(ficha).join(''):caja('<small>No quedan pedidos: mañana habrá más.</small>'));
 b.innerHTML=h;
 b.querySelectorAll('[data-a]').forEach(x=>x.addEventListener('click',()=>{aceptar(+x.dataset.a);render()}));
 b.querySelectorAll('[data-x]').forEach(x=>x.addEventListener('click',()=>{anular(+x.dataset.x);render()}))}
const key=()=>{const E=tra();if(!E||!flags.ped)return E?'s':'n';const s=flags.ped;return s.dia+'|'+s.L.map(p=>p.id+':'+p.acc+':'+resta(p)).join()};
const alta=setInterval(()=>{if(typeof phoneAdd!=='function')return;clearInterval(alta);
 phoneAdd({k:'ped',n:'Pedidos',e:'📋',c:'#b9770e',render,key,tick:()=>{if(typeof started!=='undefined'&&started&&typeof flags!=='undefined')dia()}})},500);
})();
