/* ===============================================================================================
   FICHA · empleados.js
   Qué hay:          app «Empleados» del móvil: contratas bots para tu empresa y les pones tarea. Van en furgoneta a la fábrica, compran y reponen tus sucursales.
   Tócalo si quieres: cambiar sueldos, precios, carga de la furgoneta, cuándo salen o sus tareas
   Lo carga movil-apps.js (no está en la lista de <script> de index.html).
   =============================================================================================== */
'use strict';
(function(){
// ---------- ajustes ----------
const EMP_ALTA=300,EMP_SUELDO=80,EMP_MAX=5;   // € por contratar, € al día, máximo de empleados
const EMP_CARGA=150,EMP_BAJO=.5,EMP_VEL=14;   // unidades por viaje, sale cuando algo baja del 50 %, velocidad
const EMP_ESPERA=5,EMP_SINRUTA=30;            // segundos cargando/descargando y duración de un viaje sin carretera
const NOMBRES=['Lucía','Marcos','Nerea','Iván','Sara','Hugo','Carla','Diego','Elena','Pablo'],COLS=[0x2f7fe0,0x27ae60,0x8e44ad,0xe67e22,0x16a085];
const RT={}; // lo que no se guarda (furgoneta, viaje), por id de empleado
let empMsg='';const PAUSA={}; // segundos de espera tras un viaje en el que no llegó para comprar nada
const esc=s=>sucEsc(s);
// empresa con sus campos de empleados
function emp(){const E=gesMig();if(!E)return null;E.emp=E.emp||[];E.cta=E.cta||0;return E}
function mov(E,txt,c){E.cta+=c;E.mov=[[new Date().toLocaleDateString('es-ES'),txt,c]].concat(E.mov||[]).slice(0,8)}
// ---------- tiendas y fábricas ----------
// sucursales con un negocio que necesita mercancía
function tiendas(){const E=emp(),L=[];if(!E)return L;
 E.s.forEach(s=>{const q=s.t==='l'?HOUSES[s.id]:TERRENOS.find(r=>r.id===s.id);if(!q||!q.owned)return;const h=s.t==='l'?q:q.biz;if(!h||!PRODS[h.ty])return;
  const T=LTYPES[h.ty];L.push({k:s.t+':'+s.id,h,n:T.i+' '+(s.t==='l'?'Local ('+q.x+', '+q.z+')':'Terreno nº '+q.id),x:s.t==='l'?q.door.x:q.x,z:s.t==='l'?q.door.z:q.z+q.d/2+2})});
 return L}
const fabKey=ty=>Object.keys(FACT).find(k=>FACT[k].includes(ty));
const fabPos=k=>{const w=WORKERS.find(q=>q.key===k);return w&&w.sp?{x:w.sp.x,z:w.sp.z}:PLACES.find(p=>p.key===k)||null};
const falta=h=>PRODS[h.ty].some(q=>((h.stock&&h.stock[q[0]])||0)<stCap(h)*EMP_BAJO);
// ---------- comprar en la fábrica (paga la cuenta de la empresa; lo que sobra del pack queda en tu almacén) ----------
function comprar(E,h){h.stock=h.stock||{};const carga={};let hueco=EMP_CARGA,gasto=0;
 const P=PRODS[h.ty].slice().sort((a,b)=>(h.stock[a[0]]||0)-(h.stock[b[0]]||0));
 for(const q of P){let u=Math.min(hueco,stCap(h)-(h.stock[q[0]]||0));if(u<=0)continue;
  if(h.ty==='pan'){const r=REC[q[0]];let hecho=0;
   while(u>0){const n=Math.min(10,u),need={};let c=0;
    Object.keys(r).forEach(k=>{need[k]=Math.ceil(r[k]*n/10);const packs=Math.ceil(Math.max(0,need[k]-(wh['i:'+k]||0))/10);need['$'+k]=packs;c+=packs*Math.round(ING.find(i=>i[0]===k)[1]*10)});
    if(c>E.cta-gasto)break;gasto+=c;
    Object.keys(r).forEach(k=>wh['i:'+k]=(wh['i:'+k]||0)+need['$'+k]*10-need[k]);hecho+=n;u-=n}
   u=hecho}
  else{const alm=Math.min(u,wh[q[0]]||0),precio=Math.round(q[1]*10),packs=Math.min(Math.ceil((u-alm)/10),Math.floor((E.cta-gasto)/precio));
   gasto+=packs*precio;u=Math.min(u,alm+packs*10);const sobra=(wh[q[0]]||0)+packs*10-u;if(sobra>0||wh[q[0]])wh[q[0]]=sobra}
  if(u>0){carga[q[0]]=u;hueco-=u}}
 if(gasto)mov(E,'Compra en fábrica',-gasto);
 return Object.keys(carga).length?carga:null}
// deja la carga en la tienda; lo que no quepa vuelve al almacén
function descargar(e){const t=tiendas().find(q=>q.k===e.dest),c=e.carga||{};
 for(const n in c){let u=c[n];if(t&&PRODS[t.h.ty].some(q=>q[0]===n)){t.h.stock=t.h.stock||{};const cabe=Math.max(0,Math.min(u,stCap(t.h)-(t.h.stock[n]||0)));t.h.stock[n]=(t.h.stock[n]||0)+cabe;u-=cabe}
  if(u>0&&!PRODS.pan.some(q=>q[0]===n))wh[n]=(wh[n]||0)+u}
 if(t)toast('👷 '+e.n+' ha repuesto '+t.n);
 delete e.carga;delete e.dest}
// ---------- la furgoneta ----------
function ruta(a,b){try{navInit();const m=NAVC.road,s=navSnap(m,a.x,a.z,60),t=navSnap(m,b.x,b.z,60);if(s<0||t<0)return null;const p=navAStar(m,s,t);
  if(!p)return null;const pts=navSimp(p.map(navXZ),2.5);return pts.length>1?pts:null}catch(_){return null}}
function quitar(id){const r=RT[id];if(!r)return;if(r.m)scene.remove(r.m);if(r.p)scene.remove(r.p);delete RT[id]}
function viajar(e,fase,de,a){quitar(e.id);const pts=ruta(de,a),r=RT[e.id]={fase,pts,i:0,u:0,t:EMP_SINRUTA,de,a};
 if(pts){r.m=carMesh('van',COLS[e.id%COLS.length]);scene.add(r.m);r.x=pts[0][0];r.z=pts[0][1];r.y=groundH(r.x,r.z,heightAt(r.x,r.z)+1);r.h=0;pintar(r)}}
function pintar(r){r.m.position.set(r.x,r.y,r.z);r.m.rotation.y=r.h}
// avanza la furgoneta; devuelve true al llegar
function conducir(r,dt){if(!r.pts){r.t-=dt;return r.t<=0}
 const P=r.pts;let go=EMP_VEL*dt;
 while(go>0&&r.i<P.length-1){const a=P[r.i],b=P[r.i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(r.u+go<l){r.u+=go;go=0}else{go-=l-r.u;r.u=0;r.i++}}
 const fin=r.i>=P.length-1,a=P[fin?P.length-1:r.i],b=fin?a:P[r.i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
 r.x=a[0]+(b[0]-a[0])*r.u/l;r.z=a[1]+(b[1]-a[1])*r.u/l;r.y=groundH(r.x,r.z,r.y+.6);if(!fin)r.h=Math.atan2(b[0]-a[0],b[1]-a[1]);
 pintar(r);return fin}
// se baja de la furgoneta mientras carga o descarga
function parar(e,r,fase){r.fase=fase;r.t=EMP_ESPERA;if(!r.m)return;r.p=person(COLS[e.id%COLS.length]);r.p.position.set(r.x+Math.cos(r.h)*1.8,r.y,r.z-Math.sin(r.h)*1.8);scene.add(r.p)}
// ---------- lo que hace cada empleado ----------
function paso(E,e,dt){let r=RT[e.id];
 if(PAUSA[e.id]>0){PAUSA[e.id]-=dt;return}
 if(!r){ // parado: ¿hay que salir?
  if(e.carga){const t=tiendas().find(q=>q.k===e.dest),f=t&&fabPos(fabKey(t.h.ty));if(t&&f)viajar(e,'vuelta',f,t);else descargar(e);return}
  if(!e.task)return void(e.st='Descansando');
  if(e.debe)return void(e.st='Sin cobrar: mete dinero en la cuenta');
  const L=tiendas().filter(t=>e.task==='all'||t.k===e.task);
  if(!L.length)return void(e.st='No tiene ninguna tienda que reponer');
  const t=L.find(q=>falta(q.h)&&!E.emp.some(o=>o!==e&&o.dest===q.k));
  if(!t)return void(e.st='Esperando: las tiendas tienen género');
  const k=fabKey(t.h.ty),f=k&&fabPos(k);if(!f)return void(e.st='No encuentra la fábrica');
  if(!isOpen(k))return void(e.st='La fábrica está cerrada (abre a las '+hrsTxt(k)+')');
  if(E.cta<=0)return void(e.st='No hay dinero en la cuenta');
  e.dest=t.k;viajar(e,'ida',t,f);e.st='Va a la fábrica';return}
 const t=tiendas().find(q=>q.k===e.dest);
 if(r.fase==='ida'){if(conducir(r,dt)){parar(e,r,'carga');e.st='Comprando en la fábrica'}return}
 if(r.fase==='carga'){r.t-=dt;if(r.t>0)return;
  const c=t&&isOpen(fabKey(t.h.ty))?comprar(E,t.h):null;
  if(!c){quitar(e.id);delete e.dest;PAUSA[e.id]=60;e.st='No pudo comprar: mete dinero en la cuenta';return}
  e.carga=c;viajar(e,'vuelta',r.a,t);e.st='Vuelve con la mercancía';saveGame();return}
 if(r.fase==='vuelta'){e.st='Vuelve con la mercancía';if(conducir(r,dt)){parar(e,r,'descarga');e.st='Reponiendo la tienda'}return}
 r.t-=dt;if(r.t<=0){descargar(e);quitar(e.id);saveGame()}}
// sueldos: se apuntan al cambiar de día y se pagan en cuanto haya saldo
function sueldos(E){const antes=E.hora;E.hora=tod;
 if(antes!==undefined&&tod<antes-6)E.emp.forEach(e=>e.debe=(e.debe||0)+EMP_SUELDO);
 E.emp.forEach(e=>{if(e.debe&&E.cta>=e.debe){mov(E,'Sueldo de '+e.n,-e.debe);e.debe=0;saveGame()}})}
let ult=0;
function bucle(now){const dt=ult?Math.min(.05,(now-ult)/1000):0;ult=now;
 if(started){const E=emp();if(E){sueldos(E);E.emp.forEach(e=>paso(E,e,dt))}}
 requestAnimationFrame(bucle)}
requestAnimationFrame(bucle);
// ---------- la app ----------
const tareaTxt=e=>!e.task?'Descansar':e.task==='all'?'Reponer todas mis tiendas':'Reponer '+((tiendas().find(t=>t.k===e.task)||{}).n||'(tienda que ya no está)');
window.empTarea=tareaTxt; // la Gestoría lo usa para enseñar los empleados
function contratar(){const E=emp();if(!E||E.emp.length>=EMP_MAX)return;
 if(E.cta<EMP_ALTA){empMsg='❌ La cuenta de la empresa necesita €'+EMP_ALTA+' (ingresa dinero en Gestoría)';render();return}
 const id=E.emp.reduce((m,e)=>Math.max(m,e.id),0)+1,n=NOMBRES.find(x=>!E.emp.some(e=>e.n===x))||'Empleado '+id;
 mov(E,'Alta de '+n,-EMP_ALTA);E.emp.push({id,n,task:''});phFoldAbrir('e'+id);empMsg='✅ Has contratado a '+n+'. Ponle una tarea.';sfx.cash();saveGame();render()}
function cambiar(id){const E=emp(),e=E&&E.emp.find(q=>q.id===id);if(!e)return;delete PAUSA[id];
 const op=['','all'].concat(tiendas().map(t=>t.k));e.task=op[(op.indexOf(e.task)+1)%op.length];
 if(!e.carga){quitar(id);delete e.dest}empMsg='';saveGame();render()}
function despedir(id){const E=emp(),e=E&&E.emp.find(q=>q.id===id);if(!e)return;
 if(!confirm('¿Despedir a '+e.n+'?'+(e.debe?' Se le pagará lo que se le debe si hay saldo.':'')))return;
 if(e.debe&&E.cta>=e.debe)mov(E,'Finiquito de '+e.n,-e.debe);
 for(const n in e.carga||{})if(!PRODS.pan.some(q=>q[0]===n))wh[n]=(wh[n]||0)+e.carga[n];
 quitar(id);E.emp.splice(E.emp.indexOf(e),1);empMsg='Has despedido a '+e.n;saveGame();render()}
const box=h=>'<div style="background:#ffffff1f;border-radius:12px;padding:12px;margin-bottom:9px;text-align:center">'+h+'</div>';
function render(){const b=document.getElementById('phAppBody'),E=emp();
 if(!E){b.innerHTML=box('👷 Primero crea tu empresa en la app <b>Gestoría</b>.');return}
 let h=box('<small>Cuenta de la empresa</small><div style="font:700 26px system-ui">€'+E.cta+'</div><small>Sueldo: €'+EMP_SUELDO+' al día por empleado</small>');
 if(empMsg)h+='<div style="margin-bottom:9px;font-weight:700;text-align:center">'+empMsg+'</div>';
 if(!tiendas().length)h+=box('Aún no tienes tiendas que reponer.<br><small>Convierte un local o terreno en sucursal y monta un negocio.</small>');
 E.emp.forEach(e=>{h+=phFold('e'+e.id,'👷 '+esc(e.n),box('<small>'+esc(e.st||'Descansando')+(e.debe?' · se le deben €'+e.debe:'')+'</small>')
  +'<button class="phOpt" data-task="'+e.id+'"><span>📋 '+tareaTxt(e)+'</span><b>Cambiar</b></button><button class="phOpt" data-fire="'+e.id+'"><span>Despedir</span><b class="off">✕</b></button>')});
 h+=E.emp.length<EMP_MAX?'<button class="phOpt" data-hire="1" style="background:#27ae60"><span>➕ Contratar empleado</span><b>€'+EMP_ALTA+'</b></button>':box('Has llegado al máximo de '+EMP_MAX+' empleados.');
 b.innerHTML=h;phFoldOn(b);
 const on=(q,f)=>b.querySelectorAll(q).forEach(x=>x.addEventListener('click',()=>f(x)));
 on('[data-hire]',contratar);on('[data-task]',x=>cambiar(+x.dataset.task));on('[data-fire]',x=>despedir(+x.dataset.fire))}
const key=()=>{const E=emp();return E?[E.cta,tiendas().length,E.emp.map(e=>e.id+e.task+e.st+(e.debe||0)).join()].join('|'):'n'};
phoneAdd({k:'emp',n:'Empleados',e:'👷',c:'#2e8b57',render,key,open:()=>{empMsg=''}});
})();
