/* ===============================================================================================
   FICHA · empleados.js
   Qué hay:          app «Empleados» del móvil: contratas bots para tu empresa y les pones tarea. Están en el mundo: van andando a la fábrica (en furgoneta si la empresa tiene una libre; la furgoneta va por su carril derecho y frena ante coches y personas), cargan cajas y reponen tus sucursales. Van de uniforme: ropa y gorra blancas y el nombre de la empresa en la camiseta. Los demás jugadores ven a tus empleados y furgonetas (van dentro del mensaje «state» de multijugador.js: empMine / empRemote).
   Tócalo si quieres: cambiar sueldos, precios, carga a pie o en furgoneta, cómo conducen, cuándo salen, la jornada o sus tareas
   Lo carga movil-apps.js (no está en la lista de <script> de index.html).
   =============================================================================================== */
'use strict';
(function(){
// ---------- ajustes ----------
const EMP_ALTA=300,EMP_HORA=10,EMP_MAX=5;     // € por contratar, € por hora de jornada (se paga al día), máximo de empleados
const EMP_INI=9,EMP_FIN=17;                    // jornada de un empleado recién contratado (de 9:00 a 17:00)
const EMP_CARGA=40;                            // unidades por viaje a pie (una caja). En furgoneta: tantas cajas como quepan (cajas.js: CAJA_MAX uds por caja, CAJ_FURGO cajas por furgo)
const EMP_BAJO=.5,EMP_VEL=14,EMP_ACERA=3;      // sale cuando algo baja del 50 %, velocidad en furgoneta, metros que anda a la derecha del centro de la calle
const EMP_ESPERA=3,EMP_SINRUTA=30,EMP_PIE=3.2; // segundos en el mostrador, segundos de viaje sin carretera (a pie, el doble) y velocidad andando
const EMP_FRENO=7,EMP_HUECO=1.5,EMP_PACIENCIA=10; // frenada (más alto = más brusca), metros que deja delante y segundos que espera tras un vehículo parado antes de pasar
const EMP_ARCEN=5.4;                             // en la ciudad, aparca a estos metros del centro de la calle (pegada a la acera)
const EMP_PASO=2.2;                              // metros que avanza en un ciclo de piernas (para que los pies no resbalen)
const EMP_FURGO=0xf4f4f4,EMP_LETRA='#1f4e9c';  // color de todas las furgonetas y del nombre de la empresa
const EMP_BLANCO=0xf4f4f4,EMP_ZAPA=0xdcdcdc;      // uniforme: camiseta, pantalón y gorra blancos (y zapatillas casi blancas)
const NOMBRES=['Lucía','Marcos','Nerea','Iván','Sara','Hugo','Carla','Diego','Elena','Pablo'];
const RT={}; // lo que no se guarda (muñeco, furgoneta, viaje), por id de empleado
let empMsg='';const PAUSA={}; // segundos de espera tras un viaje en el que no llegó para comprar nada
const esc=s=>sucEsc(s);
// empresa con sus campos de empleados
function emp(){const E=gesMig();if(!E)return null;E.emp=E.emp||[];E.cta=E.cta||0;return E}
function mov(E,txt,c){E.cta+=c;E.mov=[[new Date().toLocaleDateString('es-ES'),txt,c]].concat(E.mov||[]).slice(0,8)}
// ---------- jornada laboral: e.ini y e.fin son horas del juego (0-23); si son iguales, todo el día; puede pasar de medianoche ----------
const ini=e=>e.ini===undefined?EMP_INI:e.ini,fin=e=>e.fin===undefined?EMP_FIN:e.fin,horas=e=>(fin(e)-ini(e)+24)%24||24;
const enJornada=e=>{const a=ini(e),b=fin(e);return a===b||(a<b?tod>=a&&tod<b:tod>=a||tod<b)};
// tarea «Mostrador»: e.task vale 'm:'+clave de la tienda (por ejemplo 'm:l:5'). esM = ¿es de mostrador?, tk = la clave de la tienda
const esM=e=>typeof e.task==='string'&&e.task.slice(0,2)==='m:',tk=e=>esM(e)?e.task.slice(2):e.task;
const hh=h=>h+':00',jornadaTxt=e=>hh(ini(e))+' a '+hh(fin(e))+' · '+horas(e)+' h · €'+horas(e)*EMP_HORA+' al día';
// ---------- tiendas y fábricas ----------
// sucursales con un negocio que necesita mercancía
function tiendas(){const E=emp(),L=[];if(!E)return L;
 E.s.forEach(s=>{const q=s.t==='l'?HOUSES[s.id]:TERRENOS.find(r=>r.id===s.id);if(!q||!q.owned)return;const h=s.t==='l'?q:q.biz;if(!h||!PRODS[h.ty])return;
  const T=LTYPES[h.ty];L.push({k:s.t+':'+s.id,h,n:T.i+' '+nomProp(s.t,s.id,'',s.t==='l'?'Local ('+q.x+', '+q.z+')':'Terreno nº '+q.id),x:s.t==='l'?q.door.x:q.x,z:s.t==='l'?q.door.z:q.z+q.d/2+2})});
 return L}
const fabKey=ty=>Object.keys(FACT).find(k=>FACT[k].includes(ty));
const fabPos=k=>{const w=WORKERS.find(q=>q.key===k);return w&&w.sp?{x:w.sp.x,z:w.sp.z}:PLACES.find(p=>p.key===k)||null};
const falta=h=>PRODS[h.ty].some(q=>((h.stock&&h.stock[q[0]])||0)<stCap(h)*EMP_BAJO);
// ---------- comprar en la fábrica (paga la cuenta de la empresa; lo que sobra del pack queda en tu almacén) ----------
function comprar(E,h,max){h.stock=h.stock||{};const carga={};let hueco=max,gasto=0;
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
function meter(t,n,u){if(t&&PRODS[t.h.ty].some(q=>q[0]===n)){t.h.stock=t.h.stock||{};const cabe=Math.max(0,Math.min(u,stCap(t.h)-(t.h.stock[n]||0)));t.h.stock[n]=(t.h.stock[n]||0)+cabe;u-=cabe}
 if(u>0&&!PRODS.pan.some(q=>q[0]===n))wh[n]=(wh[n]||0)+u}
function descargar(e){const t=tiendas().find(q=>q.k===e.dest),c=e.carga||{};
 for(const n in c)meter(t,n,c[n]);
 if(t)toast('👷 '+e.n+' ha repuesto '+t.n);
 delete e.carga;delete e.dest;delete e.cj;delete e.cjv}
// ---------- cajas en la furgo (las mismas de cajas.js: CAJA_MAX uds por caja; e.cj = cajas de la carga, e.cjv = cuántas van dentro de la furgo) ----------
const CMAX=()=>typeof CAJA_MAX==='number'?CAJA_MAX:40;
const hueco=c=>Math.max(0,(typeof cajaCap==='function'?cajaCap(c):8)-((c.cj||[]).length)); // sitio libre: tus propias cajas en la furgo también ocupan
function enCajas(c){const L=[];let b=null;for(const n in c){let u=c[n];while(u>0){if(!b||b.n>=CMAX())L.push(b={it:{},n:0});const m=Math.min(u,CMAX()-b.n);b.it[n]=(b.it[n]||0)+m;b.n+=m;u-=m}}return L}
// mete una caja en la tienda y la quita de la carga
function sacaCaja(e,b){const t=tiendas().find(q=>q.k===e.dest),c=e.carga||{};
 for(const n in b.it){meter(t,n,b.it[n]);c[n]=(c[n]||0)-b.it[n];if(c[n]<=0)delete c[n]}}
// detrás de la furgoneta (donde se cargan las cajas)
const trasera=r=>{const d=((r.c&&SPEC[r.c.t]&&SPEC[r.c.t].l)||5.4)/2+.8;return{x:r.vx-Math.sin(r.vh)*d,z:r.vz-Math.cos(r.vh)*d}};
// ---------- sitios ----------
// puerta (fuera) y un punto dentro de un local o terreno tuyo; null si ya no lo es
function sitio(t,id){const q=t==='l'?HOUSES[id]:TERRENOS.find(r=>r.id===id);if(!q||!q.owned)return null;
 if(t==='t')return{k:t+':'+id,x:q.x,z:q.z+q.d/2+1.5,fz:1,dentro:null};const fz=q.door.fz||1;
 return{k:t+':'+id,x:q.door.x,z:q.door.z+fz*1.6,fz,dentro:{x:q.door.x,z:q.door.z-fz*1.2}}}
const deClave=k=>{const [t,id]=(k||'').split(':');return id===undefined?null:sitio(t,+id)};
// dónde espera: descansando en la sede; con tarea, en la puerta de su tienda
function casa(E,e,ult){const sede=E.sede?sitio(E.sede.t,E.sede.id):null,L=tiendas(),pri=L[0]?deClave(L[0].k):null;
 if(!e.task)return sede||pri;if(e.task!=='all')return deClave(tk(e))||sede||pri;return deClave(ult)||pri||sede}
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
// los tres letreros (lados y detrás) del modelo T ('transporte' o 'van')
function letreros(T,nombre){const L=new THREE.Group(),q=CARY[T],x=SPEC[T].w/2*q.cwf+.012,zr=q.ct[0][0]-.012,m=new THREE.MeshBasicMaterial({map:rotulo(nombre,'',EMP_LETRA),transparent:true}),
  R=T==='transporte'?[[x,-1.2,Math.PI/2,3,.75,1.6],[-x,-1.2,-Math.PI/2,3,.75,1.6],[0,zr,Math.PI,1.7,.45,1.55]]:[[x,-1.05,Math.PI/2,2.4,.5,1.46],[-x,-1.05,-Math.PI/2,2.4,.5,1.46],[0,zr,Math.PI,1.5,.38,1.38]]; // [x, z, giro, ancho, alto, y] de cada letrero
 R.forEach(a=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(a[3],a[4]),m);p.position.set(a[0],a[5],a[1]);p.rotation.y=a[2];L.add(p)});
 return L}
// las Furgos de transporte que has comprado son de la empresa
const misFurgos=()=>cars.filter(c=>c.owned&&c.t==='transporte').concat(enUso());
// mientras un empleado la usa, tu furgo sale de «cars» (no la puedes conducir) y es su furgoneta (r.c, r.v)
const enUso=()=>Object.values(RT).filter(r=>r.c).map(r=>r.c);
window.empCoches=enUso; // guardado-sonido-movil.js las guarda junto al resto de tus coches
const furgoLibre=h=>cars.filter(c=>c.owned&&c.t==='transporte'&&c!==inCar&&hueco(c)>0).sort((a,b)=>Math.hypot(a.x-h.x,a.z-h.z)-Math.hypot(b.x-h.x,b.z-h.z))[0];
function tomar(r,c){cars.splice(cars.indexOf(c),1);c.v=0;const b=c.m.userData.beams;if(b)b.visible=false;r.c=c;r.v=c.m;r.vx=c.x;r.vz=c.z;r.vy=c.y||0;r.vh=c.h}
function soltar(r){if(!r.c)return;cars.push(r.c);r.c=r.v=null}
function rotularMias(E){if(typeof CARY==='undefined'||!CARY.transporte)return;
 misFurgos().forEach(c=>{if(c.empRot&&c.empRot.parent===c.m&&c.empNom===E.n)return;
  if(c.empRot&&c.empRot.parent)c.empRot.parent.remove(c.empRot);
  c.empRot=letreros('transporte',E.n);c.empNom=E.n;c.m.add(c.empRot)})}
function furgo(nombre){
 const T=typeof carMeshY==='function'&&typeof CARY!=='undefined'?(CARY.transporte&&SPEC.transporte?'transporte':(CARY.van&&SPEC.van?'van':null)):null;
 if(T){ // la Furgo de transporte del concesionario (si coches.js es antiguo, la Califurnia): blanca y cerrada (sin cristales detrás)
  const g=carMeshY(T,EMP_FURGO,{ex:['closed']});g.add(letreros(T,nombre));
  return g}
 const g=new THREE.Group(); // (modelo de reserva, por si coches.js no estuviera)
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
// uniforme: el nombre de la empresa, curvado sobre el pecho de la camiseta (mismo rótulo que las furgonetas)
function uniforme(g,nombre,fem){const up=g.userData.P&&g.userData.P.up;if(!up||!nombre)return;
 const sh=fem?.185:.21,wst=fem?.145:.165,rad=y=>wst+(sh-wst)*((y-.02)/.56)+.004,   // radio del torso a la altura y (como en person())
  L=.3/rad(.48),geo=new THREE.CylinderGeometry(rad(.52),rad(.44),.075,12,1,true,-L/2,L),  // trozo de cilindro de unos 30 × 7,5 cm
  m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:rotulo(nombre,'',EMP_LETRA),transparent:true}));
 m.scale.z=.58;m.position.y=.48;up.add(m)}   // .58 = lo aplastado que está el torso de person() por delante y por detrás
function muneco(e,empresa){const i=NOMBRES.indexOf(e.n),fem=i>=0?i%2===0:e.id%2===1; // los nombres de NOMBRES alternan mujer/hombre
 const g=person(EMP_BLANCO,{noIdle:1,fem,top:{s:'tee',c:EMP_BLANCO},pants:EMP_BLANCO,shoe:EMP_ZAPA,head:{s:'cap',c:EMP_BLANCO}}); // noIdle: si no, el juego le pone las piernas quietas cada fotograma
 uniforme(g,empresa,fem);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:rotulo(e.n,'rgba(0,0,0,.55)','#fff')}));s.scale.set(1.2,.3,1);s.position.set(0,2.25,0);g.add(s);
 const caja=new THREE.Mesh(new THREE.BoxGeometry(.55,.4,.4),mat(0xb9874f));caja.position.set(0,1.05,.42);caja.visible=false;g.add(caja);g.userData.caja=caja;return g}
// ---------- cada empleado en el mundo ----------
function quitar(id){const r=RT[id];if(!r)return;soltar(r);scene.remove(r.p);const i=INTERACTS.indexOf(r.it);if(i>=0)INTERACTS.splice(i,1);delete RT[id]}
function crear(E,e,h){const r=RT[e.id]={fase:'libre',home:h,i:Math.max(0,E.emp.indexOf(e)),p:muneco(e,E.n),v:null,c:null,ph:0,cam:[]};
 scene.add(r.p);IDEF['empl'+e.id]={txt:()=>'E: hablar con '+e.n,act:()=>charla(e)};IA(r.p,'empl'+e.id);r.it=INTERACTS[INTERACTS.length-1];
 ponerCasa(r,h);return r}
function charla(e){openDlg();dlg.innerHTML='<h2>👷 '+esc(e.n)+'</h2><p>Mi tarea: <b>'+esc(tareaTxt(e))+'</b></p><p>Jornada: <b>'+jornadaTxt(e)+'</b></p><p>Ahora: '+esc(e.st||'Descansando')+(e.debe?'<br>Se me deben €'+e.debe:'')+'</p><p><small>Mi tarea y mi jornada se cambian en la app Empleados.</small></p><div><button onclick="closeDlg()" style="background:#666">Salir</button></div>'}
// persona a pie: la coloca, o la esconde si va al volante
function poner(r,x,z,h){r.x=x;r.z=z;r.y=suelo(x,z,r.y);r.p.position.set(x,r.y,z);if(h!==undefined)r.p.rotation.y=h}
function ver(r,si){r.p.visible=si;if(!si){r.it.x=r.it.z=1e9}}
// punto de la carretera a «s» metros del principio
function enRuta(P,s){for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(s<=l||i===P.length-2){const f=l?Math.max(0,Math.min(1,s/l)):0;return{x:a[0]+(b[0]-a[0])*f,z:a[1]+(b[1]-a[1])*f,h:Math.atan2(b[0]-a[0],b[1]-a[1])}}s-=l}}
const largo=P=>P.reduce((n,p,i)=>i?n+Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]):0,0);
function ruta(a,b){try{navInit();const m=NAVC.road,s=navSnap(m,a.x,a.z,60),t=navSnap(m,b.x,b.z,60);if(s<0||t<0)return null;const p=navAStar(m,s,t);
  if(!p)return null;const pts=navSimp(p.map(navXZ),2.5);return pts.length>1?pts:null}catch(_){return null}}
function aparcar(r,s,dt){const q=enRuta(r.via,s);if(dt)q.h=r.vh+Math.atan2(Math.sin(q.h-r.vh),Math.cos(q.h-r.vh))*Math.min(1,7*dt); // con dt gira poco a poco
 if(dt){const l=r.des||0;r.des=l+Math.max(-3.5*dt,Math.min(3.5*dt,(r.salta>0?4.5:0)-l))}
 const l=r.des||0;q.x+=Math.cos(q.h)*l;q.z-=Math.sin(q.h)*l; // l = metros que se abre a la izquierda para adelantar
 r.s=s;r.vx=q.x;r.vz=q.z;r.vh=q.h;r.vy=suelo(q.x,q.z,r.vy);if(!r.c)return;r.v.position.set(q.x,r.vy,q.z);r.v.rotation.y=q.h;r.v.visible=true;const c=r.c;c.x=q.x;c.z=q.z;c.y=r.vy;c.h=q.h}
// ---------- carriles: de la ruta del mapa (R) a la línea que sigue la furgoneta, siempre por la derecha ----------
const enCiudad=(x,z)=>x>-16&&z>-16&&x<N*P+4&&z<N*P+4;
const calle=v=>Math.max(0,Math.min(N,Math.round((v+7)/P))),eje=m=>m*P-7; // calle más cercana y su centro
// puntos cada 2 m; cada uno recuerda hacia dónde iba su tramo
function trocear(R){const L=[];for(let i=0;i<R.length-1;i++){const a=R[i],b=R[i+1],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.ceil(Math.hypot(dx,dz)/2);
  for(let k=0;k<n;k++)L.push([a[0]+dx*k/n,a[1]+dz*k/n,dx,dz])}
 if(R.length){const a=R[R.length-1],u=L[L.length-1]||[0,0,0,1];L.push([a[0],a[1],u[2],u[3]])}return L}
// en la ciudad, pasa la ruta al centro de cada calle y deja las esquinas en ángulo recto
function centrar(R){const G=[];
 trocear(R).forEach(p=>{const [x,z,dx,dz]=p;let k=null;
  if(enCiudad(x,z)){const mx=calle(x),mz=calle(z),h=Math.abs(z-eje(mz))<=9&&['h',mz],v=Math.abs(x-eje(mx))<=9&&['v',mx];k=Math.abs(dx)>=Math.abs(dz)?h||v:v||h}
  const id=k?k.join(''):'',g=G[G.length-1];if(g&&g.id===id)g.p.push(p);else G.push({id,k,p:[p]})});
 // los trocitos de menos de 20 m en otra calle son ruido de los cruces
 const B=[];G.filter((g,i)=>!g.k||g.p.length>=10||i===0||i===G.length-1).forEach(g=>{const u=B[B.length-1];if(u&&u.id===g.id)u.p=u.p.concat(g.p);else B.push(g)});
 const C=[];B.forEach((g,i)=>{if(!g.k){g.p.forEach(p=>C.push([p[0],p[1]]));return}
  const [t,m]=g.k,en=p=>t==='h'?[p[0],eje(m)]:[eje(m),p[1]],cruce=o=>o&&o.k&&o.k[0]!==t?(t==='h'?[eje(o.k[1]),eje(m)]:[eje(m),eje(o.k[1])]):null;
  C.push(cruce(B[i-1])||en(g.p[0]));if(!cruce(B[i+1]))C.push(en(g.p[g.p.length-1]))});
 return C.filter((p,i)=>!i||Math.hypot(p[0]-C[i-1][0],p[1]-C[i-1][1])>.5)}
// redondea las esquinas (unos 6 m)
function curvar(C){if(C.length<3)return C;const L=[C[0]];
 for(let i=1;i<C.length-1;i++){const a=C[i-1],b=C[i],c=C[i+1],l1=Math.hypot(b[0]-a[0],b[1]-a[1]),l2=Math.hypot(c[0]-b[0],c[1]-b[1]),t=Math.min(6,l1/2,l2/2);
  if(t<1||((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))/(l1*l2)>.94){L.push(b);continue}
  const p=[b[0]-(b[0]-a[0])/l1*t,b[1]-(b[1]-a[1])/l1*t],q=[b[0]+(c[0]-b[0])/l2*t,b[1]+(c[1]-b[1])/l2*t];
  [0,.25,.5,.75,1].forEach(u=>L.push([(1-u)*(1-u)*p[0]+2*u*(1-u)*b[0]+u*u*q[0],(1-u)*(1-u)*p[1]+2*u*(1-u)*b[1]+u*u*q[1]]))}
 L.push(C[C.length-1]);return L}
// fuera de la ciudad: centro de la autopista (o de su carretera) que va en la misma dirección que la furgoneta, y distancia de su carril
function autovia(x,z,tx,tz){let best=null,bd=1e9;if(typeof HW==='undefined')return null;
 HW.polys.forEach(po=>{const ring=po.kind==='ring',max=ring?9:5;
  for(let i=0;i<po.length-1;i++){const a=po[i],b=po[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(!l||Math.abs(x-a[0])>l+10||Math.abs(z-a[1])>l+10)continue;
   const u=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(l*l))),px=a[0]+dx*u,pz=a[1]+dz*u,d=Math.hypot(x-px,z-pz);
   if(d<max&&d<bd&&Math.abs(dx*tx+dz*tz)/l>.8){bd=d;best={x:px,z:pz,off:ring?6:2.1}}}});
 return best}
// la línea final; m = metros desde cada punta donde aparca (ahí se arrima a la acera)
function carril(R,m){const L=trocear(curvar(centrar(R))),n=L.length;if(n<2)return R;
 let total=0;const D=L.map((p,i)=>total+=i?Math.hypot(p[0]-L[i-1][0],p[1]-L[i-1][1]):0);
 return L.map((p,i)=>{const a=L[Math.max(0,i-1)],b=L[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,tx=(b[0]-a[0])/l,tz=(b[1]-a[1])/l;let x=p[0],z=p[1],off=2;
  if(enCiudad(x,z)){const f=Math.max(0,Math.min(1,(m+8-Math.min(D[i],total-D[i]))/8));off=2.5+(EMP_ARCEN-2.5)*f}
  else{const q=autovia(x,z,tx,tz);if(q){x=q.x;z=q.z;off=q.off}}
  return[x-tz*off,z+tx*off]})}
// pone la furgoneta a seguir el carril de la ruta R; si ya está en la calle (d = [x,z]), sale desde donde está
function trazar(r,R,d){const m=3+r.i*7;let L=carril(R,m);
 if(d){let s=0,i=0;while(i<L.length-2&&s<10){s+=Math.hypot(L[i+1][0]-L[i][0],L[i+1][1]-L[i][1]);i++}L=[d].concat(L.slice(i))}
 r.via=L;r.len=largo(L);r.s=0;r.s1=Math.max(r.len/2,r.len-m);r.sp=0;r.esp=0;r.salta=0;r.des=0}
// media vuelta: el camino de regreso, por el otro lado de la calle
const volver=r=>{if(r.pts)trazar(r,r.pts.slice().reverse(),r.vx===undefined?null:[r.vx,r.vz])};
// la ruta de «h» a la fábrica (r.pts: por el centro de la calle, la usan también los que van a pie)
function preparar(r,h,fk){r.fk=fk;r.pts=ruta(h,fabPos(fk));r.via=null;r.vy=undefined}
function ponerCasa(r,h){soltar(r);r.home=h;r.y=undefined;ver(r,true);poner(r,h.x+(r.i%2?1:-1)*(.6+Math.floor(r.i/2)*.9),h.z,h.fz>0?0:Math.PI)}
const puerta=r=>({x:r.vx+Math.cos(r.vh)*1.7,z:r.vz-Math.sin(r.vh)*1.7}); // junto a la puerta de la furgoneta
// ---------- buscar el camino a pie (rodea paredes y entra por las puertas) ----------
// puertas que un empleado puede abrir: las de tiendas y fábricas y las de tus locales
const suya=d=>!!d.shop||HOUSES.some(h=>h.door===d&&h.owned&&h.local);
let CAMF=0,CAMU=-1; // CAMF: número de fotograma; CAMU: último fotograma en que se buscó un camino (solo una búsqueda por fotograma)
function camino(x0,z0,x1,z1,y){const C=.5,R=.25,libres=new Set(),limite=performance.now()+25; // si tarda más de 25 ms se rinde y va en línea recta (así nunca se queda pillado el juego)
 DOORS.forEach(d=>{if(suya(d)){libres.add(d.col);libres.add(d.col2)}});
 for(const M of[10,30]){const ax=Math.min(x0,x1)-M,az=Math.min(z0,z1)-M,W=Math.ceil((Math.abs(x1-x0)+2*M)/C),H=Math.ceil((Math.abs(z1-z0)+2*M)/C),n=W*H;if(n>90000)break;
  const tapa=new Uint8Array(n),marca=(a,b,c,d,f)=>{for(let j=Math.max(0,Math.ceil((b-az)/C-.5));j<=Math.min(H-1,Math.floor((d-az)/C-.5));j++)for(let i=Math.max(0,Math.ceil((a-ax)/C-.5));i<=Math.min(W-1,Math.floor((c-ax)/C-.5));i++)if(!f||f(ax+(i+.5)*C,az+(j+.5)*C))tapa[j*W+i]=1};
  let nc=0;for(const o of colliders){if((++nc&255)===0&&performance.now()>limite)return[{x:x1,z:z1}];if(o.on&&!o.car&&!libres.has(o)&&(o.y0||0)<y+1.5&&o.y1>y+.35)marca(o.x0-R,o.z0-R,o.x1+R,o.z1+R)}
  Object.values(RT).forEach(r=>{if(!r.v||!r.v.visible||r.vx===undefined)return;const si=Math.sin(r.v.rotation.y),co=Math.cos(r.v.rotation.y);
   marca(r.vx-3.3,r.vz-3.3,r.vx+3.3,r.vz+3.3,(x,z)=>Math.abs((x-r.vx)*co-(z-r.vz)*si)<1.25&&Math.abs((x-r.vx)*si+(z-r.vz)*co)<2.95)});
  const cel=(x,z)=>Math.max(0,Math.min(H-1,Math.floor((z-az)/C)))*W+Math.max(0,Math.min(W-1,Math.floor((x-ax)/C))),px=k=>ax+(k%W+.5)*C,pz=k=>az+((k/W|0)+.5)*C;
  const libre=k=>!tapa[k]||(px(k)-x0)**2+(pz(k)-z0)**2<.49,ini=cel(x0,z0),fin=cel(x1,z1),coste=new Float32Array(n).fill(1e9),de=new Int32Array(n).fill(-1),falta=k=>Math.hypot(px(k)-x1,pz(k)-z1);
  const Q=[[0,ini]],meter=(f,k)=>{let i=Q.push([f,k])-1;while(i){const p=(i-1)>>1;if(Q[p][0]<=f)break;Q[i]=Q[p];i=p}Q[i]=[f,k]},
   sacar1=()=>{const top=Q[0],u=Q.pop();if(Q.length){let i=0;for(;;){let h=2*i+1;if(h>=Q.length)break;if(h+1<Q.length&&Q[h+1][0]<Q[h][0])h++;if(Q[h][0]>=u[0])break;Q[i]=Q[h];i=h}Q[i]=u}return top[1]};
  coste[ini]=0;let mejor=ini,vuelta=0,cerr=new Uint8Array(n);
  while(Q.length){if((++vuelta&1023)===0&&performance.now()>limite)return[{x:x1,z:z1}];const k=sacar1();if(cerr[k])continue;cerr[k]=1;if(falta(k)<falta(mejor))mejor=k;if(k===fin){mejor=k;break}const i=k%W,j=k/W|0;
   for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const a=i+di,b=j+dj;if((!di&&!dj)||a<0||b<0||a>=W||b>=H)continue;const q=b*W+a;if(!libre(q)||(di&&dj&&(!libre(j*W+a)||!libre(b*W+i))))continue;
    const c=coste[k]+C*(di&&dj?1.414:1);if(c<coste[q]){coste[q]=c;de[q]=k;meter(c+falta(q),q)}}}
  if(falta(mejor)>2.5){if(performance.now()>limite)return[{x:x1,z:z1}];continue} // no se llega: probar rodeando más lejos
  const P=[];for(let k=mejor;k>=0;k=de[k])P.unshift({x:px(k),z:pz(k)});P[0]={x:x0,z:z0};if(mejor===fin&&!tapa[fin])P[P.length-1]={x:x1,z:z1};
  // quitar puntos intermedios cuando se ve en línea recta
  const recto=(a,b)=>{const m=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.15);for(let t=1;t<=m;t++)if(!libre(cel(a.x+(b.x-a.x)*t/m,a.z+(b.z-a.z)*t/m)))return false;return true};
  const S=[];for(let i=0;i<P.length-1;){let j=P.length-1;while(j>i+1&&!recto(P[i],P[j]))j--;S.push(P[j]);i=j}
  return S}
 return null}
// andar por una lista de puntos; true al llegar
function andar(r,dt){let q=r.cam[0];
 if(q&&!q.ok){if(CAMU===CAMF)return false; // ya se buscó un camino en este fotograma: espera al siguiente
  CAMU=CAMF;r.cam.shift();const P=camino(r.x,r.z,q.x,q.z,r.y);
  if(P)r.cam=P.map(p=>({x:p.x,z:p.z,ok:true})).concat(r.cam);else poner(r,q.x,q.z); // sin camino posible: aparece allí en vez de atravesar la pared
  q=r.cam[0]}
 if(!q){r.mov=0;animPerson(r.p,r.ph,0,dt);return true}
 const dx=q.x-r.x,dz=q.z-r.z,d=Math.hypot(dx,dz),v=EMP_PIE*dt;
 if(d<=v){poner(r,q.x,q.z);r.cam.shift()}else{r.ph+=v*Math.PI*2/EMP_PASO;poner(r,r.x+dx/d*v,r.z+dz/d*v,Math.atan2(dx,dz));r.mov=1;animPerson(r.p,r.ph,1,dt)}
 return false}
// lo primero que hay en el camino de la furgoneta: {g: metros libres delante del morro, p: es una persona} o null
function estorbo(r){const S=[];for(let d=0;d<=32&&r.s+d<=r.s1+3;d+=1.5){const q=enRuta(r.via,r.s+d),l=r.salta>0?4.5:r.des||0;S.push([q.x+Math.cos(q.h)*l,q.z-Math.sin(q.h)*l,d])}
 const fx=Math.sin(r.vh),fz=Math.cos(r.vh);let mejor=null;
 const ver1=(x,z,y,rad,p)=>{const dx=x-r.vx,dz=z-r.vz;if(dx>36||dx<-36||dz>36||dz<-36||Math.abs((y||0)-r.vy)>2||dx*fx+dz*fz<.5)return;
  const q=S.find(a=>Math.hypot(a[0]-x,a[1]-z)<rad+1.05);if(q&&(!mejor||q[2]-2.7<mejor.g))mejor={g:q[2]-2.7,p}};
 const coche=(x,z,y,h,w,l)=>{const rad=w/2,m=Math.max(0,l/2-rad);[-m,-m/2,0,m/2,m].forEach(f=>ver1(x+Math.sin(h)*f,z+Math.cos(h)*f,y,rad,false))};
 if(!inCar&&!pax)ver1(pl.x,pl.z,py,.8,true);
 Object.values(RT).forEach(o=>{if(o!==r&&o.p.visible)ver1(o.x,o.z,o.y,.8,true)});
 if(typeof MP!=='undefined'&&MP.remoteRoot)MP.remoteRoot.children.forEach(o=>{if(o.visible)ver1(o.position.x,o.position.z,o.position.y,.8,true)}); // otros jugadores, sus empleados y furgonetas
 if(r.salta>0)return mejor; // adelantando: solo frena por las personas
 cars.forEach(c=>coche(c.x,c.z,c.y,c.h,c.spec.w,c.spec.l));
 BUSES.forEach(b=>coche(b.x,b.z,0,b.h,2.6,10.6));
 Object.values(RT).forEach(o=>{if(o!==r&&o.v&&o.v.visible&&o.vx!==undefined)coche(o.vx,o.vz,o.vy,o.v.rotation.y,2,5.4)});
 return mejor}
// al volante: avanza por su carril frenando ante lo que tenga delante (sin carretera, espera un rato); true al llegar
function conducir(r,dt){if(!r.via){r.t-=dt;return r.t<=0}
 const resto=r.s1-r.s;if(resto<=.05){r.sp=0;return true}
 if(r.salta>0)r.salta-=dt;
 const o=estorbo(r),v=Math.min(r.salta>0?4:EMP_VEL,Math.sqrt(12*resto)+1,o?Math.sqrt(2*EMP_FRENO*Math.max(0,o.g-EMP_HUECO)):1e9);
 r.sp=v<r.sp?v:Math.min(v,r.sp+4*dt);
 aparcar(r,Math.min(r.s1,r.s+r.sp*dt),dt);
 // un vehículo que no se quita no la deja parada para siempre: lo adelanta por la izquierda. A las personas las espera siempre
 if(o&&!o.p&&r.sp<.3){r.esp+=dt;if(r.esp>EMP_PACIENCIA){r.salta=5;r.esp=0}}else r.esp=0;
 return false}
function bajar(r,destino){ver(r,true);if(r.pts){const p=puerta(r);r.y=undefined;poner(r,p.x,p.z)}else{const q=destino[destino.length-1];r.y=undefined;poner(r,q.x,q.z)}r.cam=destino.slice()}
const caja=(r,si)=>r.p.userData.caja.visible=si;
// ---------- puertas: se abren al llegar el empleado y se cierran al alejarse ----------
const ABRIERTAS=new Set();
function puertas(){const R=Object.values(RT).filter(r=>r.p.visible),cerca=(d,m)=>R.some(r=>Math.hypot(d.x-r.x,d.z-r.z)<m);
 DOORS.forEach(d=>{if(d.x!==undefined&&!d.open&&suya(d)&&cerca(d,2.4)){d.open=true;if(d.col)d.col.on=false;if(d.col2)d.col2.on=false;ABRIERTAS.add(d)}});
 ABRIERTAS.forEach(d=>{if(!cerca(d,3)){d.open=false;if(d.col)d.col.on=true;if(d.col2)d.col2.on=true;ABRIERTAS.delete(d)}})}
// ---------- las furgonetas no se atraviesan (ni a pie ni conduciendo) ----------
function sacar(o,v,h,m){const s=Math.sin(h),c=Math.cos(h),dx=o.x-v.x,dz=o.z-v.z;let lx=dx*c-dz*s,lz=dx*s+dz*c;const W=1.05+m,L=2.75+m;
 if(Math.abs(lx)>=W||Math.abs(lz)>=L)return;
 if(W-Math.abs(lx)<L-Math.abs(lz))lx=lx<0?-W:W;else lz=lz<0?-L:L;
 o.x=v.x+lx*c+lz*s;o.z=v.z-lx*s+lz*c}
function choques(){if(pax)return;Object.values(RT).forEach(r=>{if(!r.v||!r.v.visible||r.vx===undefined)return;const v={x:r.vx,z:r.vz},h=r.v.rotation.y;
 if(inCar)sacar(inCar,v,h,1.1);else if(Math.abs(py-r.vy)<2)sacar(pl,v,h,.45)})}
// ---------- furgonetas libres y viaje a pie ----------
// la ruta por carretera, desplazada hacia el lado derecho según se avanza
function acera(P){const N=[];for(let i=0;i<P.length-1;i++){const dx=P[i+1][0]-P[i][0],dz=P[i+1][1]-P[i][1],l=Math.hypot(dx,dz)||1;N.push([-dz/l,dx/l])}
 return P.map((p,i)=>{const a=N[i-1]||N[i],b=N[i]||a,k=EMP_ACERA/Math.max(.5,1+a[0]*b[0]+a[1]*b[1]);return{x:p[0]+(a[0]+b[0])*k,z:p[1]+(a[1]+b[1])*k,ok:true}})}
// hasta el principio de la calle busca camino (rodea paredes); luego sigue la calle
const porCalle=P=>{const L=acera(P);L[0].ok=false;return L};
const irAPie=r=>r.cam=porCalle(r.pts).concat(caminoFab(r.fk));
// de la fábrica a la tienda (r.home); con carga, entra hasta dentro
function volverAPie(e,r){const h=r.home,L=caminoFab(r.fk).slice(0,-1).reverse().concat(porCalle(r.pts.slice().reverse()),{x:h.x,z:h.z});
 if(e.carga&&h.dentro)L.push(h.dentro);r.cam=L;r.fase='mete';caja(r,!!e.carga);e.st=e.carga?'Vuelve andando con la mercancía':'Vuelve andando de vacío'}
// ---------- lo que hace cada empleado ----------
function buscar(E,e,r){
 if(!e.task)return void(e.st='Descansando');
 if(e.debe)return void(e.st='Sin cobrar: mete dinero en la cuenta');
 if(!enJornada(e))return void(e.st='Fuera de su jornada (empieza a las '+hh(ini(e))+')');
 if(esM(e)){const t=tiendas().find(q=>q.k===tk(e)),h=t&&deClave(t.k),c=h&&(h.dentro||{x:h.x,z:h.z}); // va al mostrador (dentro de la puerta; en un terreno se queda en la puerta)
  if(!c)return void(e.st='Esa tienda ya no está');r.cam=[c];r.fase='mostr';e.st='Va al mostrador';return}
 const L=tiendas().filter(t=>e.task==='all'||t.k===e.task);
 if(!L.length)return void(e.st='No tiene ninguna tienda que reponer');
 const t=L.find(q=>falta(q.h)&&!E.emp.some(o=>o!==e&&o.dest===q.k));
 if(!t)return void(e.st='Esperando: las tiendas tienen género');
 const k=fabKey(t.h.ty);if(!k||!fabPos(k))return void(e.st='No encuentra la fábrica');
 if(!isOpen(k))return void(e.st='La fábrica está cerrada (abre a las '+hrsTxt(k)+')');
 if(E.cta<=0)return void(e.st='No hay dinero en la cuenta');
 const h=deClave(t.k);e.dest=t.k;
 const c=furgoLibre(r),P=c&&(ruta(c,fabPos(k))||ruta(h,fabPos(k))||[[fabPos(k).x,fabPos(k).z]]); // tu furgo, esté donde esté: si no hay carretera a su lado, va recta hasta la de la tienda
 if(P){e.furgo=1;r.pie=false;r.home=h;tomar(r,c);r.fk=k;r.pts=P;trazar(r,P,[c.x,c.z]);
  r.cam=[puerta(r)];r.fase='subir';e.st='Va a por tu furgo';return}
 delete e.furgo;
 preparar(r,r.home,k);r.pie=!!r.pts; // sale andando desde donde está
 if(r.pie){irAPie(r);r.fase='entra';e.st='Va andando: '+(misFurgos().length?'tu furgo está ocupada o la conduces tú':'no encuentra ninguna Furgo de transporte tuya')}
 else{r.pts=r.via=null;if(r.home.k!==h.k)ponerCasa(r,h);r.cam=[];r.fase='subir';e.st='Sale hacia la fábrica'}}
function paso(E,e,dt){let r=RT[e.id];
 if(!r){const h=e.carga?deClave(e.dest):casa(E,e);
  if(e.carga){const t=tiendas().find(q=>q.k===e.dest),k=t&&fabKey(t.h.ty);if(!h||!k||!fabPos(k)){delete e.furgo;return descargar(e)}
   r=crear(E,e,h);const c=e.furgo&&furgoLibre(h);if(c){tomar(r,c);if(e.cj)e.cjv=e.cj.length}else{delete e.furgo;delete e.cj;delete e.cjv}preparar(r,h,k);r.pie=!e.furgo&&!!r.pts;
   if(r.pie){const c=caminoFab(k).pop();r.y=undefined;poner(r,c.x,c.z);volverAPie(e,r)}
   else{if(e.furgo&&r.pts){trazar(r,r.pts,null);aparcar(r,r.s1);volver(r)}r.t=EMP_SINRUTA*(e.furgo?1:2);r.fase='vuelta';ver(r,false)}}
  else{delete e.dest;delete e.furgo;if(!h)return void(e.st='Sin sitio donde esperar (monta una sede o una sucursal)');r=crear(E,e,h)}}
 r.mov=0; // lo pone a 1 «andar» si se mueve (se envía a los demás jugadores)
 if(r.p.visible){r.it.x=r.x;r.it.y=r.y+.8;r.it.z=r.z}
 switch(r.fase){
  case'libre':{andar(r,dt);const h=casa(E,e,r.home.k);if(!h)return quitar(e.id);if(h.k!==r.home.k)ponerCasa(r,h);
   if(PAUSA[e.id]>0){PAUSA[e.id]-=dt;return}buscar(E,e,r);return}
  case'subir':if(andar(r,dt)){ver(r,false);r.t=EMP_SINRUTA*(e.furgo?1:2);r.fase='ida';e.st='Va a la fábrica'}return;
  case'ida':if(conducir(r,dt)){bajar(r,caminoFab(r.fk));r.fase='entra';e.st='Entra en la fábrica'}return;
  case'entra':if(andar(r,dt)){r.t=EMP_ESPERA;r.fase='compra';e.st='Comprando en la fábrica'}return;
  case'compra':{r.t-=dt;if(r.t>0)return;const t=tiendas().find(q=>q.k===e.dest),c=t&&isOpen(r.fk)?comprar(E,t.h,r.c?Math.max(1,hueco(r.c))*CMAX():EMP_CARGA):null;
   if(c){e.carga=c;caja(r,true);if(r.c){e.cj=enCajas(c);e.cjv=0}saveGame()}else{PAUSA[e.id]=60;delete e.dest}
   if(r.pie){const h=c&&deClave(e.dest);if(h)r.home=h;preparar(r,r.home,r.fk);if(r.pts)return volverAPie(e,r)}
   const ida=caminoFab(r.fk).slice(0,-1).reverse();
   if(c&&r.c&&e.cj){r.cam=ida.concat(trasera(r));r.fase='carga';e.st='Carga cajas en la furgo (0/'+e.cj.length+')';return} // con furgo: caja a caja hasta la parte de atrás
   r.cam=r.pts?ida.concat(puerta(r)):ida;r.fase='sale';caja(r,!!c);e.st=c?(e.furgo?'Lleva la mercancía a la furgoneta':'Sale con la mercancía'):'No pudo comprar';return}
  case'sale':if(andar(r,dt)){if(r.c){preparar(r,r.home,r.fk);volver(r)}ver(r,false);caja(r,false);r.t=EMP_SINRUTA*(e.furgo?1:2);r.fase='vuelta';e.st=e.carga?'Vuelve con la mercancía':'Vuelve de vacío'}return;
  case'carga':if(andar(r,dt)){e.cjv=(e.cjv||0)+1;caja(r,false);sfx.door(true);e.st='Carga cajas en la furgo ('+e.cjv+'/'+e.cj.length+')';
   if(e.cjv<e.cj.length){r.cam=caminoFab(r.fk);r.t=0;r.fase='recoge'}else{r.cam=[puerta(r)];r.fase='sale';e.st='Sube a la furgo con '+e.cj.length+' cajas';saveGame()}}return;
  case'recoge':if(r.t>0){r.t-=dt;if(r.t<=0){caja(r,true);r.cam=caminoFab(r.fk).slice(0,-1).reverse().concat(trasera(r));r.fase='carga'}}else if(andar(r,dt)){r.t=1;e.st='Coge otra caja ('+e.cjv+'/'+e.cj.length+' en la furgo)'}return;
  case'saca':if(andar(r,dt)){const b=e.cj&&e.cj[e.cjv-1];if(!b){r.fase='fin';return}caja(r,true);sfx.door(true);const h=r.home;r.cam=[{x:h.x,z:h.z}].concat(h.dentro?[h.dentro]:[]);r.fase='mete1';e.st='Mete una caja en la tienda ('+e.cjv+' en la furgo)'}return;
  case'mete1':if(andar(r,dt)){sacaCaja(e,e.cj[e.cjv-1]);e.cj.splice(e.cjv-1,1);e.cjv--;caja(r,false);saveGame();
   if(e.cjv>0){r.cam=[{x:r.home.x,z:r.home.z},trasera(r)];r.fase='saca';e.st='Va a por otra caja ('+e.cjv+' en la furgo)'}else r.fase='fin'}return;
  case'fin':soltar(r);descargar(e);saveGame();r.cam=[{x:r.home.x,z:r.home.z}];r.fase='sitio';e.st='Tienda repuesta';return; // la furgo se queda aparcada junto a la tienda
  case'vuelta':{e.st=e.carga?'Vuelve con la mercancía':'Vuelve de vacío';if(!conducir(r,dt))return;
   const h=r.home,fin={x:h.x,z:h.z};
   if(e.carga&&r.c&&e.cj&&e.cjv>0){bajar(r,[trasera(r)]);caja(r,false);r.fase='saca';e.st='Saca las cajas de la furgo';return} // con cajas: las saca una a una (la furgo no se suelta hasta acabar)
   bajar(r,e.carga?(h.dentro?[fin,h.dentro]:[fin]):[fin]);soltar(r); // la furgo se queda aparcada junto a la tienda
  caja(r,!!e.carga);r.fase=e.carga?'mete':'sitio';e.st=e.carga?'Metiendo las cajas en la tienda':'Vuelve a la puerta';return}
  case'mete':if(andar(r,dt)){const c=e.carga;if(c){descargar(e);saveGame()}else delete e.dest;caja(r,false);r.cam=[{x:r.home.x,z:r.home.z}];r.fase='sitio';e.st=c?'Tienda repuesta':'Ha vuelto de vacío'}return;
  case'mostr':{const t=tiendas().find(q=>q.k===tk(e)); // en el mostrador: mientras esté aquí, la tienda cuenta como atendida hoy (h.atend, lo lee bizDay)
   if(!t||!esM(e)||e.debe||!enJornada(e)){r.cam=[{x:r.home.x,z:r.home.z}];r.fase='sitio';e.st=t&&esM(e)?'Termina su turno en el mostrador':'Deja el mostrador';return}
   if(andar(r,dt)){t.h.atend=1;e.st='Atendiendo el mostrador'}else e.st='Va al mostrador';return}
  case'sitio':if(andar(r,dt)){delete e.furgo;ponerCasa(r,r.home);r.fase='libre'}}}
// sueldos: se apuntan al cambiar de día y se pagan en cuanto haya saldo
function sueldos(E){const antes=E.hora;E.hora=tod;
 if(antes!==undefined&&tod<antes-6)E.emp.forEach(e=>{e.debe=(e.debe||0)+Math.max(e.hm||0,horas(e))*EMP_HORA;delete e.hm});
 E.emp.forEach(e=>{if(e.debe&&E.cta>=e.debe){mov(E,'Sueldo de '+e.n,-e.debe);e.debe=0;saveGame()}})}
// ---------- que los demás jugadores los vean ----------
// Lo que envío: solo lo que está en el mundo (quien descansa dentro del local o va al volante no sale). multijugador.js lo mete en cada mensaje "state".
// Formato: {n:empresa, l:[[id,nombre,x,y,z,giro,anda,caja]], v:[[id,x,y,z,giro]]} (l = empleados a pie, v = furgonetas)
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100;
window.empMine=function(){const E=started&&emp();if(!E||!E.emp.length)return null;const l=[],v=[];
 E.emp.forEach(e=>{const r=RT[e.id];if(!r)return;
  if(r.p.visible)l.push([e.id,e.n,r1(r.x),r1(r.y||0),r1(r.z),r2(r.p.rotation.y),r.mov?1:0,r.p.userData.caja.visible?1:0]);
  if(r.v&&r.v.visible)v.push([e.id,r1(r.v.position.x),r1(r.v.position.y),r1(r.v.position.z),r2(r.v.rotation.y)])});
 return l.length||v.length?{n:E.n,l,v}:null};
// Lo que recibo: muñecos y furgonetas de otros jugadores (solo para mirar: sin E, sin choques). Clave: «p:jugador:empleado» o «v:jugador:empleado»
const REM=new Map(),num=x=>Number(x)||0;
function remQuita(k){const o=REM.get(k);if(!o)return;MP.remoteRoot.remove(o.g);mpDispose(o.g);REM.delete(k)}
window.empRemoteClear=pid=>{for(const k of [...REM.keys()])if(k.split(':')[1]===pid)remQuita(k)};
window.empRemote=function(pid,d){const vistos=new Set(),emp=d&&typeof d==='object'&&typeof d.n==='string'?d:null;
 if(emp){
  const pon=(k,huella,crea,x,y,z,h,extra)=>{vistos.add(k);let o=REM.get(k);
   if(o&&o.huella!==huella){remQuita(k);o=null}
   if(!o){const g=crea();g.position.set(x,y,z);g.rotation.y=h;MP.remoteRoot.add(g);o=REM.set(k,{g,huella,ph:0}).get(k)}
   o.tx=x;o.ty=y;o.tz=z;o.th=h;o.w=0;o.c=0;if(extra)extra(o)};
  (Array.isArray(emp.l)?emp.l.slice(0,5):[]).forEach(a=>{if(!Array.isArray(a))return;const id=Math.floor(num(a[0])),n=String(a[1]||'').slice(0,14);
   pon('p:'+pid+':'+id,n+'|'+emp.n,()=>muneco({id,n},emp.n),num(a[2]),num(a[3]),num(a[4]),num(a[5]),o=>{o.w=a[6]?1:0;o.g.userData.caja.visible=!!a[7]})});
  (Array.isArray(emp.v)?emp.v.slice(0,5):[]).forEach(a=>{if(!Array.isArray(a))return;const id=Math.floor(num(a[0]));
   pon('v:'+pid+':'+id,emp.n,()=>furgo(emp.n),num(a[1]),num(a[2]),num(a[3]),num(a[4]))})}
 for(const k of [...REM.keys()]){const q=k.split(':');if(q[1]===pid&&!vistos.has(k))remQuita(k)}};
// cada fotograma: los acerca poco a poco a la última posición recibida y anima las piernas de los que andan
function remotos(dt){if(!REM.size)return;const k=1-Math.exp(-dt*9);
 REM.forEach(o=>{const g=o.g,dx=o.tx-g.position.x,dz=o.tz-g.position.z;
  if(Math.hypot(dx,dz)>10){g.position.set(o.tx,o.ty,o.tz);g.rotation.y=o.th}
  else{g.position.x+=dx*k;g.position.z+=dz*k;g.position.y+=(o.ty-g.position.y)*k;
   const da=((o.th-g.rotation.y+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;g.rotation.y+=da*k}
  if(g.userData.caja){if(o.w)o.ph+=EMP_PIE*dt*Math.PI*2/EMP_PASO;animPerson(g,o.ph,o.w,dt)}})}
// el jugador también atiende: si está dentro de una de sus tiendas (a menos de MOST_R m del interior de la puerta; en un terreno, dentro del terreno), cuenta como atendida
const MOST_R=7;let mostT=0;
function mostrador(dt){mostT-=dt;if(mostT>0||inCar||pax)return;mostT=.5;
 HOUSES.forEach(h=>{if(!h.owned||!h.local||!h.ty)return;const s=sitio('l',h.id);if(s&&s.dentro&&Math.hypot(pl.x-s.dentro.x,pl.z-s.dentro.z)<MOST_R)h.atend=1});
 TERRENOS.forEach(q=>{if(q.owned&&q.biz&&q.biz.ty&&Math.hypot(pl.x-q.x,pl.z-q.z)<q.d/2)q.biz.atend=1})}
let ult=0;
function bucle(now){const dt=ult?Math.min(.05,(now-ult)/1000):0;ult=now;CAMF++;
 remotos(dt);
 if(started){mostrador(dt);const E=emp();if(E){rotularMias(E);sueldos(E);E.emp.forEach(e=>paso(E,e,dt));puertas();choques()}}
 requestAnimationFrame(bucle)}
requestAnimationFrame(bucle);
// ---------- la app ----------
const tareaTxt=e=>!e.task?'Descansar':esM(e)?'Atender el mostrador de '+((tiendas().find(t=>t.k===tk(e))||{}).n||'(tienda que ya no está)'):e.task==='all'?'Reponer todas mis tiendas':'Reponer '+((tiendas().find(t=>t.k===e.task)||{}).n||'(tienda que ya no está)');
window.empTarea=tareaTxt; // la Gestoría lo usa para enseñar los empleados
function contratar(){const E=emp();if(!E||E.emp.length>=EMP_MAX)return;
 if(E.cta<EMP_ALTA){empMsg='❌ La cuenta de la empresa necesita €'+EMP_ALTA+' (ingresa dinero en Gestoría)';render();return}
 const id=E.emp.reduce((m,e)=>Math.max(m,e.id),0)+1,n=NOMBRES.find(x=>!E.emp.some(e=>e.n===x))||'Empleado '+id;
 mov(E,'Alta de '+n,-EMP_ALTA);E.emp.push({id,n,task:''});phFoldAbrir('e'+id);empMsg='✅ Has contratado a '+n+'. Ponle una tarea.';sfx.cash();saveGame();render()}
// las tareas que se pueden elegir: [valor, texto]. Para una tarea nueva, añádela aquí
const tareas=()=>[['','😴 Descansar'],['all','📦 Reponer todas mis tiendas']].concat(tiendas().map(t=>[t.k,'📦 Reponer '+t.n])).concat(tiendas().map(t=>['m:'+t.k,'🛒 Mostrador de '+t.n]));
function ponerTarea(id,v){const E=emp(),e=E&&E.emp.find(q=>q.id===id);if(!e||v===e.task||!tareas().some(o=>o[0]===v))return;
 delete PAUSA[id];e.task=v;if(!e.carga){quitar(id);delete e.dest;delete e.furgo}empMsg='';saveGame()}
function ponerHora(id,campo,v){const E=emp(),e=E&&E.emp.find(q=>q.id===id);if(!e||!(v>=0&&v<24)||(campo!=='ini'&&campo!=='fin'))return;
 e.hm=Math.max(e.hm||0,horas(e));e.ini=ini(e);e.fin=fin(e);e[campo]=v;delete PAUSA[id];empMsg='';saveGame()}
// ---------- desplegables con el estilo del móvil (solo uno abierto a la vez; se quedan abiertos aunque la app se repinte) ----------
let abierto=''; // 'task:3', 'ini:3', 'fin:3'... (qué desplegable : id del empleado)
const BOTON='margin:0;box-sizing:border-box;height:auto;min-width:0;white-space:normal;line-height:1.3;'; // para que la letra quepa siempre
function cabecera(k,titulo,valor){const si=abierto===k;
 return'<button class="phOpt" data-drop="'+k+'" style="'+BOTON+'flex:1;width:100%;display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:left;padding:10px 12px;border:2px solid '+(si?'#2f7fe0':'transparent')+'">'
  +'<span style="min-width:0;overflow-wrap:anywhere"><small style="display:block;opacity:.7">'+titulo+'</small><b>'+valor+'</b></span><span style="opacity:.7">'+(si?'▲':'▼')+'</span></button>'}
const opcion=(k,v,texto,si,extra)=>'<button class="phOpt" data-pon="'+k+'" data-v="'+v+'" style="'+BOTON+'width:100%;display:flex;justify-content:'+(extra?'center':'flex-start')+';text-align:left;overflow-wrap:anywhere;padding:'+(extra?'9px 0':'10px 12px')+(si?';background:#2f7fe0;font-weight:700':'')+'">'+texto+'</button>';
const panel=(h,col)=>'<div style="display:grid;grid-template-columns:repeat('+col+',minmax(0,1fr));gap:5px;background:#00000040;border-radius:12px;padding:6px;margin-top:5px">'+h+'</div>';
function selTarea(e){const k='task:'+e.id,L=tareas();if(!L.some(o=>o[0]===e.task))L.push([e.task,'❓ '+tareaTxt(e)]);
 const hoy=L.find(o=>o[0]===e.task);
 return'<div style="margin-bottom:7px">'+cabecera(k,'Tarea',esc(hoy[1]))+(abierto===k?panel(L.map(o=>opcion(k,o[0],esc(o[1]),o[0]===e.task)).join(''),1):'')+'</div>'}
function selJornada(e){const a='ini:'+e.id,b='fin:'+e.id,k=abierto===a?a:abierto===b?b:'',v=k===a?ini(e):fin(e);
 return'<div style="margin-bottom:9px"><div style="display:flex;gap:6px">'+cabecera(a,'🕘 Entra',hh(ini(e)))+cabecera(b,'🕔 Sale',hh(fin(e)))+'</div>'
  +(k?panel(Array.from({length:24},(_,h)=>opcion(k,h,hh(h),h===v,true)).join(''),4):'')
  +'<div style="margin-top:6px;text-align:center"><small>'+horas(e)+' h · <b>€'+horas(e)*EMP_HORA+' al día</b></small></div></div>'}
function elegir(k,v){const [que,id]=k.split(':');abierto='';if(que==='task')ponerTarea(+id,v);else ponerHora(+id,que,+v)}
function despedir(id){const E=emp(),e=E&&E.emp.find(q=>q.id===id);if(!e)return;
 if(!confirm('¿Despedir a '+e.n+'?'+(e.debe?' Se le pagará lo que se le debe si hay saldo.':'')))return;
 if(e.debe&&E.cta>=e.debe)mov(E,'Finiquito de '+e.n,-e.debe);
 for(const n in e.carga||{})if(!PRODS.pan.some(q=>q[0]===n))wh[n]=(wh[n]||0)+e.carga[n];
 quitar(id);E.emp.splice(E.emp.indexOf(e),1);empMsg='Has despedido a '+e.n;saveGame();render()}
const box=h=>'<div style="background:#ffffff1f;border-radius:12px;padding:12px;margin-bottom:9px;text-align:center">'+h+'</div>';
function render(){const b=document.getElementById('phAppBody'),E=emp();
 if(!E){b.innerHTML=box('👷 Primero crea tu empresa en la app <b>Gestoría</b>.');return}
 let h=box('<small>Cuenta de la empresa</small><div style="font:700 26px system-ui">€'+E.cta+'</div><small>Sueldo: €'+EMP_HORA+' por hora de jornada'+(misFurgos().length?'<br>Furgonetas: '+misFurgos().length+' (cargan cajas de '+CMAX()+' uds)':'<br>Sin furgonetas: van andando ('+EMP_CARGA+' uds por viaje)')+'</small>');
 if(empMsg)h+='<div style="margin-bottom:9px;font-weight:700;text-align:center">'+empMsg+'</div>';
 if(!tiendas().length)h+=box('Aún no tienes tiendas que reponer.<br><small>Convierte un local o terreno en sucursal y monta un negocio.</small>');
 E.emp.forEach(e=>{h+=phFold('e'+e.id,'👷 '+esc(e.n),box('<small>'+esc(e.st||'Descansando')+(e.debe?' · se le deben €'+e.debe:'')+'</small>')
  +selTarea(e)+selJornada(e)+'<button class="phOpt" data-fire="'+e.id+'"><span>Despedir</span><b class="off">✕</b></button>')});
 h+=E.emp.length<EMP_MAX?'<button class="phOpt" data-hire="1" style="background:#27ae60"><span>➕ Contratar empleado</span><b>€'+EMP_ALTA+'</b></button>':box('Has llegado al máximo de '+EMP_MAX+' empleados.');
 b.innerHTML=h;phFoldOn(b);
 const on=(q,f)=>b.querySelectorAll(q).forEach(x=>x.addEventListener('click',()=>f(x)));
 on('[data-hire]',contratar);
 on('[data-drop]',x=>{abierto=abierto===x.dataset.drop?'':x.dataset.drop;render()});
 on('[data-pon]',x=>{elegir(x.dataset.pon,x.dataset.v);render()});
 on('[data-fire]',x=>despedir(+x.dataset.fire))}
const key=()=>{const E=emp();return E?[nomVer,E.cta,misFurgos().length,tiendas().length,E.emp.map(e=>e.id+e.task+e.st+(e.debe||0)+'-'+ini(e)+'-'+fin(e)).join()].join('|'):'n'};
phoneAdd({k:'emp',n:'Empleados',e:'👷',c:'#2e8b57',render,key,open:()=>{empMsg='';abierto=''}});
})();
