/* ===============================================================================================
   FICHA · empleados-ver.js
   Qué hay:          lo que ven los demás jugadores de tus empleados: empMine (lo que envío) y empRemote/empRemoteClear (lo que recibo y dibujo).
                     Va dentro del mensaje «state» de multijugador.js. Usa window.EMPX (RT, emp, muneco, modelo…) de empleados.js.
   Tócalo si quieres: cambiar qué se envía de los empleados, furgos y camiones, o cómo se mueven en la pantalla de los demás
   Lo carga empleados.js (al final). No está en la lista de <script> de index.html.
   =============================================================================================== */
'use strict';
(function(){
const X=window.EMPX;if(!X)return;
// Lo que envío: solo lo que está en el mundo (quien descansa dentro del local o va al volante no sale).
// Formato: {n:empresa, l:[[id,nombre,x,y,z,giro,anda,caja]], v:[[id,x,y,z,giro,tipo,color]]} (l = empleados a pie, v = furgos y camiones; tipo 1 = camión, 0 = furgo)
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100;
window.empMine=function(){const E=started&&X.emp();if(!E||!E.emp.length)return null;const l=[],v=[];
 E.emp.forEach(e=>{const r=X.RT[e.id];if(!r)return;
  if(r.p.visible)l.push([e.id,e.n,r1(r.x),r1(r.y||0),r1(r.z),r2(r.p.rotation.y),r.mov?1:0,r.p.userData.caja.visible?1:0]);
  if(r.v&&r.v.visible){const c=r.c;v.push([e.id,r1(r.v.position.x),r1(r.v.position.y),r1(r.v.position.z),r2(r.v.rotation.y),c&&c.t==='camion'?1:0,c&&Number.isFinite(c.col)?c.col:0xf4f4f4])}});
 return l.length||v.length?{n:E.n,l,v}:null};
// Lo que recibo: muñecos, furgos y camiones de otros jugadores (solo para mirar: sin E, sin choques). Clave: «p:jugador:empleado» o «v:jugador:empleado»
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
   pon('p:'+pid+':'+id,n+'|'+emp.n,()=>X.muneco({id,n},emp.n),num(a[2]),num(a[3]),num(a[4]),num(a[5]),o=>{o.w=a[6]?1:0;o.g.userData.caja.visible=!!a[7]})});
  (Array.isArray(emp.v)?emp.v.slice(0,5):[]).forEach(a=>{if(!Array.isArray(a))return;const id=Math.floor(num(a[0])),tipo=a[5]===1?1:0,col=a[6]===undefined?undefined:Math.floor(num(a[6]));
   pon('v:'+pid+':'+id,emp.n+'|'+tipo+'|'+col,()=>X.modelo(tipo,emp.n,col),num(a[1]),num(a[2]),num(a[3]),num(a[4]))})}
 for(const k of [...REM.keys()]){const q=k.split(':');if(q[1]===pid&&!vistos.has(k))remQuita(k)}};
// cada fotograma: los acerca poco a poco a la última posición recibida y anima las piernas de los que andan
let ult=0;
function remotos(now){const dt=ult?Math.min(.05,(now-ult)/1000):0;ult=now;requestAnimationFrame(remotos);if(!REM.size)return;const k=1-Math.exp(-dt*9);
 REM.forEach(o=>{const g=o.g,dx=o.tx-g.position.x,dz=o.tz-g.position.z;
  if(Math.hypot(dx,dz)>10){g.position.set(o.tx,o.ty,o.tz);g.rotation.y=o.th}
  else{g.position.x+=dx*k;g.position.z+=dz*k;g.position.y+=(o.ty-g.position.y)*k;
   const da=((o.th-g.rotation.y+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;g.rotation.y+=da*k}
  if(g.userData.caja){if(o.w)o.ph+=X.EMP_PIE*dt*Math.PI*2/X.EMP_PASO;animPerson(g,o.ph,o.w,dt)}})}
requestAnimationFrame(remotos);
})();
