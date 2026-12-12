/* ===============================================================================================
   FICHA · empleados.js
   Qué hay:          app «Empleados» del móvil: contratas bots para tu empresa y les pones tarea. Están en el mundo: andan, van en furgoneta a la fábrica, cargan cajas y reponen tus sucursales.
   Tócalo si quieres: cambiar sueldos, precios, carga de la furgoneta, cuándo salen o sus tareas
   Lo carga movil-apps.js (no está en la lista de <script> de index.html).
   =============================================================================================== */
'use strict';
(function(){
// ---------- ajustes ----------
const EMP_ALTA=300,EMP_SUELDO=80,EMP_MAX=5;   // € por contratar, € al día, máximo de empleados
const EMP_CARGA=150,EMP_BAJO=.5,EMP_VEL=14;   // unidades por viaje, sale cuando algo baja del 50 %, velocidad
const EMP_ESPERA=3,EMP_SINRUTA=30,EMP_PIE=1.7; // segundos en el mostrador, duración de un viaje sin carretera y velocidad andando
const EMP_PASO=1.4;                              // metros que avanza en un ciclo de piernas (para que los pies no resbalen)
const EMP_FURGO=0xf4f4f4,EMP_LETRA='#1f4e9c';  // color de todas las furgonetas y del nombre de la empresa
const NOMBRES=['Lucía','Marcos','Nerea','Iván','Sara','Hugo','Carla','Diego','Elena','Pablo'],COLS=[0x2f7fe0,0x27ae60,0x8e44ad,0xe67e22,0x16a085];
const RT={}; // lo que no se guarda (muñeco, furgoneta, viaje), por id de empleado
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
// ---------- sitios ----------
// puerta (fuera) y un punto dentro de un local o terreno tuyo; null si ya no lo es
function sitio(t,id){const q=t==='l'?HOUSES[id]:TERRENOS.find(r=>r.id===id);if(!q||!q.owned)return null;
 if(t==='t')return{k:t+':'+id,x:q.x,z:q.z+q.d/2+1.5,fz:1,dentro:null};const fz=q.door.fz||1;
 return{k:t+':'+id,x:q.door.x,z:q.door.z+fz*1.6,fz,dentro:{x:q.door.x,z:q.door.z-fz*1.2}}}
const deClave=k=>{const [t,id]=(k||'').split(':');return id===undefined?null:sitio(t,+id)};
// dónde espera: descansando en la sede; con tarea, en la puerta de su tienda
function casa(E,e,ult){const sede=E.sede?sitio(E.sede.t,E.sede.id):null,L=tiendas(),pri=L[0]?deClave(L[0].k):null;
 if(!e.task)return sede||pri;if(e.task!=='all')return deClave(e.task)||sede||pri;return deClave(ult)||pri||sede}
// camino a pie desde la furgoneta hasta el mostrador de la fábrica (entrando por su puerta)
function caminoFab(k){const f=fabPos(k),d=DOORS.find(q=>q.shop===k&&q.x!==undefined),L=[];
 if(d){const fz=d.fz||1;L.push({x:d.x,z:d.z+fz*1.5},{x:d.x,z:d.z-fz*1.5})}L.push({x:f.x,z:f.z+1.2});return L}
const suelo=(x,z,y)=>groundH(x,z,(y===undefined?heightAt(x,z):y)+.8);
// ---------- modelos: furgoneta cerrada con el nombre, muñeco con su nombre y caja ----------
const TEX={};
function rotulo(txt,fondo,letra){const k=txt+fondo+letra;if(TEX[k])return TEX[k];const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');
 if(fondo){g.fillStyle=fondo;g.fillRect(0,0,512,128)}g.fillStyle=letra;g.textAlign='center';g.textBaseline='middle';
 let f=76;do{g.font='bold '+f+'px sans-serif';f-=4}while(g.measureText(txt).width>490&&f>20);g.fillText(txt,256,66);return TEX[k]=new THREE.CanvasTexture(c)}
function pieza(g,w,h,d,col,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(col));m.position.set(x,y,z);g.add(m);return m}
function furgo(nombre){const g=new THREE.Group();
 pieza(g,2,1.75,3.3,EMP_FURGO,0,1.42,-.75);            // caja cerrada, sin ventanas
 pieza(g,1.96,1.05,1.5,EMP_FURGO,0,1.07,1.65);          // morro
 pieza(g,1.94,.6,.8,EMP_FURGO,0,1.89,1.3);              // techo de la cabina
 pieza(g,1.7,.5,.04,0x223344,0,1.85,1.72);              // parabrisas
 pieza(g,2.04,.22,.2,0x333333,0,.6,2.4);pieza(g,2.04,.22,.2,0x333333,0,.6,-2.4);
 [-.65,.65].forEach(x=>{pieza(g,.34,.18,.05,0xfff3b0,x,1.15,2.41);pieza(g,.2,.3,.05,0xcc2222,x*1.35,1,-2.42)});
 [-.92,.92].forEach(x=>[1.6,-1.5].forEach(z=>{const r=new THREE.Mesh(new THREE.CylinderGeometry(.43,.43,.3,14),mat(0x1c1c1c));r.rotation.z=Math.PI/2;r.position.set(x,.43,z);g.add(r)}));
 const m=new THREE.MeshBasicMaterial({map:rotulo(nombre,'',EMP_LETRA),transparent:true});
 [[1.006,-.75,Math.PI/2,3,.75],[-1.006,-.75,-Math.PI/2,3,.75],[0,-2.406,Math.PI,1.8,.45]].forEach(a=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(a[3],a[4]),m);p.position.set(a[0],1.55,a[1]);p.rotation.y=a[2];g.add(p)});
 return g}
function muneco(e){const g=person(COLS[e.id%COLS.length]);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:rotulo(e.n,'rgba(0,0,0,.55)','#fff')}));s.scale.set(1.2,.3,1);s.position.set(0,2.25,0);g.add(s);
 const caja=new THREE.Mesh(new THREE.BoxGeometry(.55,.4,.4),mat(0xb9874f));caja.position.set(0,1.05,.42);caja.visible=false;g.add(caja);g.userData.caja=caja;return g}
// ---------- cada empleado en el mundo ----------
function quitar(id){const r=RT[id];if(!r)return;if(r.v)scene.remove(r.v);scene.remove(r.p);const i=INTERACTS.indexOf(r.it);if(i>=0)INTERACTS.splice(i,1);delete RT[id]}
function crear(E,e,h){const r=RT[e.id]={fase:'libre',home:h,i:Math.max(0,E.emp.indexOf(e)),p:muneco(e),v:furgo(E.n),ph:0,cam:[]};
 scene.add(r.p);scene.add(r.v);IDEF['empl'+e.id]={txt:()=>'E: hablar con '+e.n,act:()=>charla(e)};IA(r.p,'empl'+e.id);r.it=INTERACTS[INTERACTS.length-1];
 ponerCasa(r,h);return r}
function charla(e){openDlg();dlg.innerHTML='<h2>👷 '+esc(e.n)+'</h2><p>Mi tarea: <b>'+esc(tareaTxt(e))+'</b></p><p>Ahora: '+esc(e.st||'Descansando')+(e.debe?'<br>Se me deben €'+e.debe:'')+'</p><p><small>Mi tarea se cambia en la app Empleados.</small></p><div><button onclick="closeDlg()" style="background:#666">Salir</button></div>'}
// persona a pie: la coloca, o la esconde si va al volante
function poner(r,x,z,h){r.x=x;r.z=z;r.y=suelo(x,z,r.y);r.p.position.set(x,r.y,z);if(h!==undefined)r.p.rotation.y=h}
function ver(r,si){r.p.visible=si;if(!si){r.it.x=r.it.z=1e9}}
// punto de la carretera a «s» metros del principio
function enRuta(P,s){for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(s<=l||i===P.length-2){const f=l?Math.max(0,Math.min(1,s/l)):0;return{x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f,h:Math.atan2(b[0]-a[0],b[1]-a[1])}}s-=l}}
const largo=P=>P.reduce((n,p,i)=>i?n+Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]):0,0);
function ruta(a,b){try{navInit();const m=NAVC.road,s=navSnap(m,a.x,a.z,60),t=navSnap(m,b.x,b.z,60);if(s<0||t<0)return null;const p=navAStar(m,s,t);
  if(!p)return null;const pts=navSimp(p.map(navXZ),2.5);return pts.length>1?pts:null}catch(_){return null}}
function aparcar(r,s){const q=enRuta(r.pts,s);r.s=s;r.vx=q.x;r.vz=q.z;r.vh=q.h;r.vy=suelo(q.x,q.z,r.vy);r.v.position.set(q.x,r.vy,q.z);r.v.rotation.y=q.h;r.v.visible=true}
// la ruta de la tienda «h» a la fábrica; la furgoneta queda aparcada junto a la tienda (una detrás de otra)
function preparar(r,h,fk){r.fk=fk;r.pts=ruta(h,fabPos(fk));r.vy=undefined;if(r.pts){r.len=largo(r.pts);r.s0=Math.min(r.len/3,3+r.i*6);r.s1=Math.max(r.len/2,r.len-3-r.i*6)}else r.v.visible=false}
function ponerCasa(r,h){r.home=h;r.y=undefined;ver(r,true);poner(r,h.x+(r.i%2?1:-1)*(.6+Math.floor(r.i/2)*.9),h.z,h.fz>0?0:Math.PI);
 const t=tiendas()[0],fk=(t&&fabKey(t.h.ty))||'ffood';if(fabPos(fk)){preparar(r,h,fk);if(r.pts)aparcar(r,r.s0)}else r.v.visible=false}
const puerta=r=>({x:r.vx+Math.cos(r.vh)*1.7,z:r.vz-Math.sin(r.vh)*1.7}); // junto a la puerta de la furgoneta
// andar por una lista de puntos; true al llegar
function andar(r,dt){let q=r.cam[0];if(!q){animPerson(r.p,r.ph,0,dt);return true}
 const dx=q.x-r.x,dz=q.z-r.z,d=Math.hypot(dx,dz),v=EMP_PIE*dt;
 if(d<=v){poner(r,q.x,q.z);r.cam.shift()}else{r.ph+=v*Math.PI*2/EMP_PASO;poner(r,r.x+dx/d*v,r.z+dz/d*v,Math.atan2(dx,dz));animPerson(r.p,r.ph,1,dt)}
 return false}
// al volante: avanza la furgoneta hasta «fin» metros (sin carretera, espera un rato); true al llegar
function conducir(r,fin,dt){if(!r.pts){r.t-=dt;return r.t<=0}
 const d=fin-r.s,v=EMP_VEL*dt,llega=Math.abs(d)<=v;aparcar(r,llega?fin:r.s+Math.sign(d)*v);if(d<0)r.v.rotation.y=r.vh+Math.PI;return llega}
function bajar(r,destino){ver(r,true);if(r.pts){const p=puerta(r);r.y=undefined;poner(r,p.x,p.z)}else{const q=destino[destino.length-1];r.y=undefined;poner(r,q.x,q.z)}r.cam=destino.slice()}
const caja=(r,si)=>r.p.userData.caja.visible=si;
// ---------- puertas: se abren al llegar el empleado y se cierran al alejarse ----------
const ABRIERTAS=new Set();
function puertas(){const R=Object.values(RT).filter(r=>r.p.visible),cerca=(d,m)=>R.some(r=>Math.hypot(d.x-r.x,d.z-r.z)<m);
 DOORS.forEach(d=>{if(d.x!==undefined&&!d.open&&cerca(d,2.4)){d.open=true;if(d.col)d.col.on=false;ABRIERTAS.add(d)}});
 ABRIERTAS.forEach(d=>{if(!cerca(d,3)){d.open=false;if(d.col)d.col.on=true;ABRIERTAS.delete(d)}})}
// ---------- las furgonetas no se atraviesan (ni a pie ni conduciendo) ----------
function sacar(o,v,h,m){const s=Math.sin(h),c=Math.cos(h),dx=o.x-v.x,dz=o.z-v.z;let lx=dx*c-dz*s,lz=dx*s+dz*c;const W=1.05+m,L=2.5+m;
 if(Math.abs(lx)>=W||Math.abs(lz)>=L)return;
 if(W-Math.abs(lx)<L-Math.abs(lz))lx=lx<0?-W:W;else lz=lz<0?-L:L;
 o.x=v.x+lx*c+lz*s;o.z=v.z-lx*s+lz*c}
function choques(){if(pax)return;Object.values(RT).forEach(r=>{if(!r.v||!r.v.visible||r.vx===undefined)return;const v={x:r.vx,z:r.vz},h=r.v.rotation.y;
 if(inCar)sacar(inCar,v,h,1.1);else if(Math.abs(py-r.vy)<2)sacar(pl,v,h,.45)})}
// ---------- lo que hace cada empleado ----------
function buscar(E,e,r){
 if(!e.task)return void(e.st='Descansando');
 if(e.debe)return void(e.st='Sin cobrar: mete dinero en la cuenta');
 const L=tiendas().filter(t=>e.task==='all'||t.k===e.task);
 if(!L.length)return void(e.st='No tiene ninguna tienda que reponer');
 const t=L.find(q=>falta(q.h)&&!E.emp.some(o=>o!==e&&o.dest===q.k));
 if(!t)return void(e.st='Esperando: las tiendas tienen género');
 const k=fabKey(t.h.ty);if(!k||!fabPos(k))return void(e.st='No encuentra la fábrica');
 if(!isOpen(k))return void(e.st='La fábrica está cerrada (abre a las '+hrsTxt(k)+')');
 if(E.cta<=0)return void(e.st='No hay dinero en la cuenta');
 const h=deClave(t.k);e.dest=t.k;if(r.home.k!==h.k)ponerCasa(r,h);preparar(r,h,k);
 if(r.pts){aparcar(r,r.s0);r.cam=[puerta(r)]}else r.cam=[];r.fase='subir';e.st='Va a por la furgoneta'}
function paso(E,e,dt){let r=RT[e.id];
 if(!r){const h=e.carga?deClave(e.dest):casa(E,e);
  if(e.carga){const t=tiendas().find(q=>q.k===e.dest),k=t&&fabKey(t.h.ty);if(!h||!k||!fabPos(k))return descargar(e);
   r=crear(E,e,h);preparar(r,h,k);if(r.pts)aparcar(r,r.s1);r.t=EMP_SINRUTA;r.fase='vuelta';ver(r,false)}
  else if(!h)return void(e.st='Sin sitio donde esperar (monta una sede o una sucursal)');else r=crear(E,e,h)}
 if(r.p.visible){r.it.x=r.x;r.it.y=r.y+.8;r.it.z=r.z}
 switch(r.fase){
  case'libre':{andar(r,dt);const h=casa(E,e,r.home.k);if(!h)return quitar(e.id);if(h.k!==r.home.k)ponerCasa(r,h);
   if(PAUSA[e.id]>0){PAUSA[e.id]-=dt;return}buscar(E,e,r);return}
  case'subir':if(andar(r,dt)){ver(r,false);r.t=EMP_SINRUTA;r.fase='ida';e.st='Va a la fábrica'}return;
  case'ida':if(conducir(r,r.s1,dt)){bajar(r,caminoFab(r.fk));r.fase='entra';e.st='Entra en la fábrica'}return;
  case'entra':if(andar(r,dt)){r.t=EMP_ESPERA;r.fase='compra';e.st='Comprando en la fábrica'}return;
  case'compra':{r.t-=dt;if(r.t>0)return;const t=tiendas().find(q=>q.k===e.dest),c=t&&isOpen(r.fk)?comprar(E,t.h):null;
   if(c){e.carga=c;caja(r,true);saveGame()}else{PAUSA[e.id]=60;delete e.dest}
   const ida=caminoFab(r.fk).slice(0,-1).reverse();r.cam=r.pts?ida.concat(puerta(r)):ida;r.fase='sale';e.st=c?'Lleva la mercancía a la furgoneta':'No pudo comprar';return}
  case'sale':if(andar(r,dt)){ver(r,false);caja(r,false);r.t=EMP_SINRUTA;r.fase='vuelta';e.st=e.carga?'Vuelve con la mercancía':'Vuelve de vacío'}return;
  case'vuelta':{e.st=e.carga?'Vuelve con la mercancía':'Vuelve de vacío';if(!conducir(r,r.s0,dt))return;
   const h=r.home,fin={x:h.x,z:h.z};bajar(r,e.carga?(h.dentro?[fin,h.dentro]:[fin]):[fin]);caja(r,!!e.carga);r.fase=e.carga?'mete':'sitio';e.st=e.carga?'Metiendo las cajas en la tienda':'Vuelve a la puerta';return}
  case'mete':if(andar(r,dt)){descargar(e);caja(r,false);saveGame();r.cam=[{x:r.home.x,z:r.home.z}];r.fase='sitio';e.st='Tienda repuesta'}return;
  case'sitio':if(andar(r,dt)){ponerCasa(r,r.home);r.fase='libre'}}}
// sueldos: se apuntan al cambiar de día y se pagan en cuanto haya saldo
function sueldos(E){const antes=E.hora;E.hora=tod;
 if(antes!==undefined&&tod<antes-6)E.emp.forEach(e=>e.debe=(e.debe||0)+EMP_SUELDO);
 E.emp.forEach(e=>{if(e.debe&&E.cta>=e.debe){mov(E,'Sueldo de '+e.n,-e.debe);e.debe=0;saveGame()}})}
let ult=0;
function bucle(now){const dt=ult?Math.min(.05,(now-ult)/1000):0;ult=now;
 if(started){const E=emp();if(E){sueldos(E);E.emp.forEach(e=>paso(E,e,dt));puertas();choques()}}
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
