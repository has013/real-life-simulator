/* ===============================================================================================
   FICHA · movil-apps.js
   Qué hay:          apps del móvil del juego: banco, comida a domicilio (con repartidor), taxi y gestoría (crear tu empresa, elegir su sede, ver sus sucursales y manejar su cuenta).
   Tócalo si quieres: cambiar o añadir apps del móvil (se registran con phoneAdd)
   Lo carga guardado-sonido-movil.js (no está en la lista de <script> de index.html).
   =============================================================================================== */
'use strict';
(function(){
const $p=id=>document.getElementById(id);
// desplegables del móvil (los usan Gestoría y Empleados): recuerdan si están abiertos aunque la app se repinte
const ABIERTO={};
window.phFold=(id,titulo,cuerpo)=>'<details data-fold="'+id+'"'+(ABIERTO[id]?' open':'')+' style="background:#ffffff14;border-radius:12px;padding:0 9px 1px;margin-bottom:9px"><summary style="cursor:pointer;font-weight:700;padding:13px 2px">'+titulo+'</summary>'+cuerpo+'</details>';
window.phFoldOn=b=>b.querySelectorAll('[data-fold]').forEach(d=>d.addEventListener('toggle',()=>{if(d.isConnected)ABIERTO[d.dataset.fold]=d.open}));
window.phFoldAbrir=id=>{ABIERTO[id]=true};
// app del banco: saldo, préstamo y alquileres/hipotecas. Paga aquí mismo (no usa loanPay1, que abriría la ventana del banco)
let bankMsg='';
const bankNext=()=>loan.n<=1?loan.left:Math.min(loan.cuota,loan.left);
const bankKey=()=>[money,loan?loan.left+'/'+loan.n+'/'+(loan.late||0):'-',houseInfoHtml()].join('|');
function renderBank(){const b=$p('phAppBody'),box=h=>'<div style="background:#ffffff1f;border-radius:12px;padding:12px;margin-bottom:9px">'+h+'</div>';
 let h=box('<small>Tu dinero</small><div style="font:700 30px system-ui">€'+money+'</div>');
 if(loan)h+=box('<b>Tu préstamo</b><br>Debes: <b>€'+loan.left+'</b><br>Quedan '+loan.n+' cuotas de €'+loan.cuota+(loan.late?'<br>Impagos: '+loan.late:''))
  +'<button class="phOpt" data-pay="1"><span>Pagar una cuota</span><b>€'+bankNext()+'</b></button><button class="phOpt" data-pay="all"><span>Pagar todo</span><b>€'+loan.left+'</b></button>';
 else h+=box('No tienes ningún préstamo.<br><small>Para pedir uno, ve al banco.</small>');
 const hi=houseInfoHtml();if(hi)h+=box('<b>Casas</b>'+hi);
 if(bankMsg)h+='<div style="text-align:center;font-weight:700">'+bankMsg+'</div>';
 b.innerHTML=h;
 b.querySelectorAll('[data-pay]').forEach(x=>x.addEventListener('click',()=>bankPay(x.dataset.pay==='all')))}
function bankPay(all){if(!loan)return;const c=all?loan.left:bankNext();
 if(money<c){bankMsg='❌ No tienes suficiente dinero';renderBank();return}
 if(!pay(c))return;
 if(all)loan=null;else{loan.left-=c;loan.n--;loanCheck()}
 bankMsg=loan?'✅ Pagado: €'+c:'🎉 Préstamo pagado del todo';sfx.cash();saveGame();renderBank()}
// app de comida a domicilio: eliges sitio propio (casa, piso, local o terreno) y un repartidor en moto te lo lleva; lo recoges con E.
// El pedido va en flags.order (se guarda solo); la moto se vuelve a crear si recargas.
const FOOD_FEE=3,FOOD_WAIT=6000,FOOD_SPEED=11,FOOD_AT=['burger','pizza','ice'];
let foodShop='burger',foodDest=0,foodMsg='',dlv=null;
function foodPlaces(){const L=HOUSES.filter(h=>h.owned&&h.door).map(h=>{const fz=h.door.fz||1;return{n:nomProp(nomTipo(h),h.id,h.local?'🏪':h.apt?'🏢':'🏠',(h.local?'Local':h.apt?'Piso':'Casa')+' ('+h.x+', '+h.z+')'),x:h.door.x,z:h.door.z+fz*2.2,fz}});
 TERRENOS.filter(t=>t.owned).forEach(t=>L.push(Object.assign({n:nomProp('t',t.id,'🟩','Terreno nº '+t.id),x:t.x,z:t.z+t.d/2+2,fz:1},dlvDoor(t))));return L}
// terreno: delante de la puerta que más da a la calle (planta baja). Sin puertas, se queda en el borde del terreno
function dlvDoor(t){let best=null,bs=-1e9;DOORS.forEach(d=>{const c=d.col;if(d.plot===undefined||!c)return;
 const x=(c.x0+c.x1)/2,z=(c.z0+c.z1)/2,ex=t.w/2-Math.abs(x-t.x),ez=t.d/2-Math.abs(z-t.z);
 if(ex<-.5||ez<-.5||(c.y0||0)>dlvY(x,z)+1)return;
 const alongX=c.x1-c.x0>c.z1-c.z0;
 [1,-1].forEach(n=>{const a=alongX?(n>0?0:Math.PI):n*Math.PI/2,sc=dlvClear(x,z,a)-Math.min(ex,ez)*.1-(d.gar?5:0);
  if(sc>bs){bs=sc;best={x:x+Math.sin(a)*2.2,z:z+Math.cos(a)*2.2,a}}})});
 return best}
const foodKey=()=>[nomVer,money,flags.order?flags.order.n:'',dlv?dlv.st:'',FOOD_AT.map(isOpen).join(),HOUSES.filter(h=>h.owned).length,TERRENOS.filter(t=>t.owned).length].join('|');
function renderFood(){const b=$p('phAppBody'),S=SHOPS[foodShop],o=flags.order,P=foodPlaces();
 if(foodDest>=P.length)foodDest=0;
 let h='';
 if(foodMsg)h+='<div style="margin-bottom:9px;font-weight:700;text-align:center">'+foodMsg+'</div>';
 if(o){h+='<div style="background:#ffffff1f;border-radius:12px;padding:12px;margin-bottom:9px;text-align:center">🛵 <b>'+o.n+'</b><br>'+(dlv&&dlv.st==='wait'?'El repartidor te espera':'De camino')+(o.dn?' · '+o.dn:'')+'<br><small>Ponte delante de la moto y pulsa E.</small></div>';
  if(o.x!==undefined)h+='<button class="phOpt" data-a="route"><span>📍 Marcar en el mapa</span></button><button class="phOpt" data-a="cancel"><span>Cancelar pedido</span><b>+€'+o.c+'</b></button>'}
 else if(!P.length)h+='<div>🏠 Para pedir necesitas una casa, un piso, un local o un terreno tuyo.</div>';
 else{h+='<div style="display:flex;gap:6px;margin-bottom:10px">'+FOOD_AT.map(k=>'<button class="phOpt" data-shop="'+k+'" style="margin:0;justify-content:center;font-size:24px'+(k===foodShop?';background:#e74c3c':'')+'">'+SHOPS[k].L+'</button>').join('')+'</div>'
   +'<button class="phOpt" data-a="dest"><span>📍 '+P[foodDest].n+'</span><b>'+(P.length>1?'Cambiar':'Aquí')+'</b></button>'
   +'<div style="margin-bottom:8px">Tu dinero: <b>€'+money+'</b> · Envío: €'+FOOD_FEE+'</div>';
  if(!isOpen(foodShop))h+='<div>😴 Cerrado. Abre a las '+hrsTxt(foodShop)+'.</div>';
  else S.items.forEach((it,i)=>h+='<button class="phOpt" data-item="'+i+'"><span>'+(ICON[it[0]]||'🍽️')+' '+it[0]+'</span><b>€'+(it[1]+FOOD_FEE)+'</b></button>')}
 b.innerHTML=h;
 const on=(q,f)=>b.querySelectorAll(q).forEach(x=>x.addEventListener('click',()=>f(x)));
 on('[data-shop]',x=>{foodShop=x.dataset.shop;foodMsg='';renderFood()});
 on('[data-item]',x=>foodOrder(+x.dataset.item));
 on('[data-a="dest"]',()=>{foodDest=(foodDest+1)%P.length;renderFood()});
 on('[data-a="route"]',()=>{foodRoute();foodMsg='📍 Ruta marcada';renderFood()});
 on('[data-a="cancel"]',()=>{const o=flags.order;if(!o)return;money+=o.c;delete flags.order;dlvLeave();foodMsg='Pedido cancelado';saveGame();renderFood()})}
function foodRoute(){const o=flags.order;if(o&&o.x!==undefined)navPlan({x:o.x,z:o.z,name:'tu pedido'})}
function foodOrder(i){const it=SHOPS[foodShop].items[i],p=foodPlaces()[foodDest];if(flags.order||!it||!p||!isOpen(foodShop))return;
 const c=it[1]+FOOD_FEE;if(money<c){foodMsg='❌ No tienes suficiente dinero';renderFood();return}
 if(!pay(c))return;
 flags.order={n:it[0],c,x:p.x,z:p.z,fz:p.fz,a:p.a,dn:p.n,at:Date.now()+FOOD_WAIT};foodMsg='';foodRoute();saveGame();renderFood()}
function foodGive(){const o=flags.order;if(!o)return;delete flags.order;const v=inv[o.n]||(inv[o.n]={n:0,cat:'Comida',act:'Consumir'});v.n++;
 foodMsg='✅ '+o.n+' ya está en tu inventario';sfx.cash();toast('🛵 Pedido recibido: '+o.n+' (en tu inventario)');dlvLeave();saveGame()}
// ---------- el repartidor ----------
const dlvY=(x,z)=>groundH(x,z,heightAt(x,z)+1);
// metros libres en línea recta desde el punto de entrega (para que la moto no atraviese paredes)
function dlvClear(x,z,a){const g=dlvY(x,z);let d=1;for(;d<=35;d++){const px=x+Math.sin(a)*d,pz=z+Math.cos(a)*d;
 if(colliders.some(c=>c.on!==false&&c.y1>g+.3&&(c.y0||0)<g+1.5&&px>c.x0-.6&&px<c.x1+.6&&pz>c.z0-.6&&pz<c.z1+.6))break}return d-1}
function dlvSpawn(o){const front=o.a!==undefined?o.a:o.fz>0?0:Math.PI;let a=front,len=-1;
 for(let i=0;i<16;i++){const q=front+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/8,l=dlvClear(o.x,o.z,q);if(l>len){len=l;a=q}}
 len=Math.max(8,len);const m=carMeshMoto(0xe74c3c);if(m.userData.rider)m.userData.rider.visible=true;
 const caja=new THREE.Mesh(new THREE.BoxGeometry(.6,.5,.55),mat(0xf1c40f));caja.position.set(0,1.15,-.85);m.add(caja);scene.add(m);
 dlv={m,st:'in',d:len,len,a,x:o.x,z:o.z,it:null,t:0};dlvPlace();requestAnimationFrame(dlvStep)}
function dlvPlace(){const x=dlv.x+Math.sin(dlv.a)*dlv.d,z=dlv.z+Math.cos(dlv.a)*dlv.d;dlv.m.position.set(x,dlvY(x,z),z);dlv.m.rotation.y=dlv.st==='out'?dlv.a:dlv.a+Math.PI}
function dlvStep(t){if(!dlv)return;const dt=dlv.t?Math.min(.05,(t-dlv.t)/1000):0;dlv.t=t;
 if(dlv.st==='in'){dlv.d=Math.max(0,dlv.d-FOOD_SPEED*Math.min(1,.25+dlv.d/8)*dt);dlvPlace();
  if(!dlv.d){dlv.st='wait';IA(dlv.m,'pedido');dlv.it=INTERACTS[INTERACTS.length-1];dlv.it.y=dlv.m.position.y+.8;toast('🛵 ¡El repartidor ha llegado! Pulsa E delante de la moto')}}
 else if(dlv.st==='out'){dlv.d+=FOOD_SPEED*dt;dlvPlace();if(dlv.d>=dlv.len){scene.remove(dlv.m);dlv=null;return}}
 requestAnimationFrame(dlvStep)}
function dlvLeave(){if(!dlv)return;const i=INTERACTS.indexOf(dlv.it);if(i>=0)INTERACTS.splice(i,1);dlv.st='out';dlvPlace()}
IDEF.pedido={txt:o=>'E: recibir pedido',act:o=>foodGive()};
function foodTick(){const o=flags.order;if(!started||!o||dlv||Date.now()<o.at)return;
 if(o.x===undefined)foodGive();else dlvSpawn(o)} // sin destino: pedido hecho con la versión anterior

// ---------- app del taxi: viene por la calle, subes con E y te lleva de verdad (usa las rutas del mapa y el modo acompañante) ----------
const TAXI_BASE=5,TAXI_M=25,TAXI_SPEED=16; // bajada de bandera (€), metros por cada euro, velocidad
let taxi=null,taxiMsg='',taxiSel=null,taxiMap=null,taxiMask=null;
const taxiDist=p=>Math.hypot(p.x-pl.x,p.z-pl.z),taxiFare=len=>TAXI_BASE+Math.round(len/TAXI_M);
function taxiPlaces(){const best={};PLACES.forEach(p=>{const S=p.key&&SHOPS[p.key];if(!S)return;if(!best[p.key]||taxiDist(p)<taxiDist(best[p.key]))best[p.key]={n:S.n,x:p.x,z:p.z}});
 return foodPlaces().concat(Object.values(best).sort((a,b)=>taxiDist(a)-taxiDist(b)))}
// ruta por carretera entre dos puntos [x,z]; primero intenta ir por el centro de la calle
function taxiRoute(a,b){navInit();const W=NAVC.W,road=NAVC.road;
 if(!taxiMask){taxiMask=Uint8Array.from(road);for(let i=0;i<road.length;i++)if(road[i]&&!(road[i-1]&&road[i+1]&&road[i-W]&&road[i+W]))taxiMask[i]=0}
 for(const m of[taxiMask,road]){const s=navSnap(m,a[0],a[1],60),t=navSnap(m,b[0],b[1],60);if(s<0||t<0)continue;const p=navAStar(m,s,t);
  if(p){const pts=navSimp(p.map(navXZ),2.5);if(pts.length<2)pts.push(pts[0]);return{pts,len:navLen(pts)}}}
 return null}
const taxiRoadNear=(x,z)=>{navInit();const i=navSnap(NAVC.road,x,z,60);return i<0?null:navXZ(i)};
// un trozo de calle a unos 45 m, para que el taxi llegue o se vaya conduciendo
function taxiFar(p){let best=null,bs=1e9;for(let i=0;i<8;i++){const q=taxiRoadNear(p[0]+Math.sin(i*Math.PI/4)*45,p[1]+Math.cos(i*Math.PI/4)*45);if(!q)continue;const r=taxiRoute(p,q);if(r&&r.len>20&&Math.abs(r.len-50)<bs){bs=Math.abs(r.len-50);best=r}}return best}
const taxiKey=()=>taxiMap?'mapa':[money,taxi?taxi.st:'',taxiSel?'sel':'',Math.round(pl.x/50),Math.round(pl.z/50)].join('|');
function taxiBtns(b){const on=(q,f)=>b.querySelectorAll(q).forEach(x=>x.addEventListener('click',()=>f(x)));return on}
function renderTaxi(){const b=$p('phAppBody'),msg=taxiMsg?'<div style="margin-bottom:9px;font-weight:700;text-align:center">'+taxiMsg+'</div>':'',box=h=>'<div style="background:#ffffff1f;border-radius:12px;padding:12px;margin-bottom:9px;text-align:center">'+h+'</div>',on=taxiBtns(b);
 if(taxi&&taxi.st!=='out'){b.innerHTML=msg+box('🚕 <b>'+taxi.to.n+'</b><br>'+({in:'El taxi está llegando',wait:'El taxi te espera',ride:'De viaje...'})[taxi.st]+(taxi.st==='ride'?'<br><small>E: bajarte antes</small>':'<br><small>Guarda el móvil (M), acércate y pulsa E.</small>'))+(taxi.st==='ride'?'':'<button class="phOpt" data-a="cancel"><span>Cancelar taxi</span><b class="off">✕</b></button>');
  on('[data-a="cancel"]',()=>{taxiLeave();taxiMsg='Taxi cancelado';renderTaxi()});return}
 if(taxiMap){taxiMapRender(b,msg,on);return}
 if(taxiSel){b.innerHTML=msg+box('📍 <b>'+taxiSel.n+'</b><br>'+Math.round(taxiSel.len)+' m por carretera')+'<button class="phOpt" data-a="ok"><span>🚕 Pedir taxi</span><b>€'+taxiFare(taxiSel.len)+'</b></button><button class="phOpt" data-a="no"><span>Volver</span></button>';
  on('[data-a="ok"]',()=>taxiCall(taxiSel));on('[data-a="no"]',()=>{taxiSel=null;taxiMsg='';renderTaxi()});return}
 const P=taxiPlaces();
 b.innerHTML=msg+'<button class="phOpt" data-a="map" style="background:#2f7fe0"><span>🗺️ Elegir en el mapa</span></button>'+P.map((p,i)=>'<button class="phOpt" data-to="'+i+'"><span>'+p.n+'</span><small>'+Math.round(taxiDist(p))+' m</small></button>').join('');
 on('[data-a="map"]',()=>{taxiMap={x:pl.x,z:pl.z,w:320,p:null};taxiMsg='';renderTaxi()});
 on('[data-to]',x=>taxiChoose(P[+x.dataset.to]))}
function taxiNo(t){taxiMsg=t;renderTaxi()}
function taxiChoose(p){if(navReg(p.x,p.z)!==navReg(pl.x,pl.z)||navReg(p.x,p.z)!=='main')return taxiNo('🌊 El taxi no cruza el mar');
 const r=taxiRoute([pl.x,pl.z],[p.x,p.z]);if(!r||r.len<15)return taxiNo(r?'🚶 Está al lado, ve andando':'No hay carretera hasta allí');
 taxiSel={n:p.n,x:p.x,z:p.z,len:r.len};taxiMap=null;taxiMsg='';renderTaxi()}
// ---------- mapa para marcar el destino: arrastra para moverte, toca para marcar ----------
function taxiMapRender(b,msg,on){const V=taxiMap;
 b.innerHTML=msg+'<canvas width="400" height="400" style="width:100%;border-radius:10px;touch-action:none;cursor:pointer;display:block"></canvas><div style="display:flex;gap:6px;margin:8px 0"><button class="phOpt" data-a="in" style="margin:0;justify-content:center">➕</button><button class="phOpt" data-a="out" style="margin:0;justify-content:center">➖</button></div>'
  +'<button class="phOpt" data-a="go"'+(V.p?' style="background:#2f7fe0"':' disabled style="opacity:.5"')+'><span>'+(V.p?'Ir a este punto':'Toca un punto del mapa')+'</span></button><button class="phOpt" data-a="no"><span>Volver</span></button>';
 const c=b.querySelector('canvas'),g=c.getContext('2d');let ini=null,movido=false;
 const draw=()=>{const k=400/V.w,x0=V.x-V.w/2,z0=V.z-V.w/2,dot=(x,z,col,r,t)=>{const a=(x-x0)*k,d=(z-z0)*k;g.fillStyle=col;g.beginPath();g.arc(a,d,r,0,7);g.fill();if(t){g.fillStyle='#fff';g.fillText(t,a,d+1)}};
  g.fillStyle='#2e78b8';g.fillRect(0,0,400,400);g.drawImage(stat,(x0+MOFF)*SC,(z0+MOFF)*SC,V.w*SC,V.w*SC,0,0,400,400);
  g.font='bold 14px sans-serif';g.textAlign='center';g.textBaseline='middle';
  PLACES.forEach(p=>dot(p.x,p.z,p.c,11,p.l));dot(pl.x,pl.z,'#ff3',9);if(V.p){dot(V.p.x,V.p.z,'#fff',13);dot(V.p.x,V.p.z,'#e74c3c',9)}};
 const pos=e=>{const r=c.getBoundingClientRect();return[(e.clientX-r.left)/r.width*400,(e.clientY-r.top)/r.height*400]};
 c.addEventListener('pointerdown',e=>{try{c.setPointerCapture(e.pointerId)}catch(_){}ini=pos(e);movido=false});
 c.addEventListener('pointermove',e=>{if(!ini)return;const p=pos(e);if(!movido&&Math.hypot(p[0]-ini[0],p[1]-ini[1])<8)return;movido=true;V.x-=(p[0]-ini[0])*V.w/400;V.z-=(p[1]-ini[1])*V.w/400;ini=p;draw()});
 c.addEventListener('pointerup',e=>{if(!ini)return;ini=null;if(movido)return;const p=pos(e),x=V.x+(p[0]/400-.5)*V.w,z=V.z+(p[1]/400-.5)*V.w;
  if(navWater(x,z)){taxiMsg='🌊 Eso es mar';}else{taxiMsg='';V.p={x,z}}renderTaxi()});
 on('[data-a="in"]',()=>{V.w=Math.max(90,V.w/1.5);draw()});on('[data-a="out"]',()=>{V.w=Math.min(900,V.w*1.5);draw()});
 on('[data-a="go"]',()=>{if(V.p)taxiChoose({n:'El punto marcado',x:V.p.x,z:V.p.z})});
 on('[data-a="no"]',()=>{taxiMap=null;taxiMsg='';renderTaxi()});
 draw()}
// ---------- el coche ----------
function taxiCall(p){if(taxi&&taxi.st!=='out')return;
 if(inCar||pax)return taxiNo('🚗 Bájate primero del coche');
 if(money<taxiFare(p.len))return taxiNo('❌ No tienes suficiente dinero');
 const stop=taxiRoadNear(pl.x,pl.z);
 if(!stop||Math.hypot(stop[0]-pl.x,stop[1]-pl.z)>30||py>dlvY(pl.x,pl.z)+1)return taxiNo('🏠 Acércate a la calle para pedir el taxi');
 const far=taxiFar(stop);if(!far)return taxiNo('El taxi no puede llegar aquí');
 taxiRemove();const m=carMesh('hatch',0xf1c40f);
 const luz=new THREE.Mesh(new THREE.BoxGeometry(.7,.25,.3),mat(0xffffff));luz.position.set(0,1.65,-.2);m.add(luz);scene.add(m);
 taxi={m,to:p,st:'in',it:null,t:0};taxiGo(far.pts.slice().reverse(),'in');taxiSel=null;taxiMsg='';requestAnimationFrame(taxiStep);renderTaxi()}
// pone el taxi a recorrer una lista de puntos
function taxiGo(pts,st){const [a,b]=pts;Object.assign(taxi,{st,pts,i:0,u:0,x:a[0],z:a[1],y:dlvY(a[0],a[1]),h:Math.atan2(b[0]-a[0],b[1]-a[1]),left:navLen(pts),done:0});taxiPlace()}
function taxiPlace(){taxi.m.position.set(taxi.x,taxi.y,taxi.z);taxi.m.rotation.y=taxi.h}
function taxiDrive(dt){const T=taxi,P=T.pts;let go=TAXI_SPEED*Math.max(.25,Math.min(1,.2+T.left/20,.3+T.done/20))*dt;T.left-=go;T.done+=go;
 while(go>0&&T.i<P.length-1){const a=P[T.i],b=P[T.i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(T.u+go<l){T.u+=go;go=0}else{go-=l-T.u;T.u=0;T.i++}}
 const end=T.i>=P.length-1,a=P[end?P.length-1:T.i],b=end?a:P[T.i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
 T.x=a[0]+(b[0]-a[0])*T.u/l;T.z=a[1]+(b[1]-a[1])*T.u/l;T.y=groundH(T.x,T.z,T.y+.6);
 if(!end){const h=Math.atan2(b[0]-a[0],b[1]-a[1]);T.h+=Math.atan2(Math.sin(h-T.h),Math.cos(h-T.h))*Math.min(1,7*dt)}
 taxiPlace();return end}
const taxiDentro=()=>!!(pax&&pax.id==='taxi');
function taxiSeguir(){pl.x=taxi.x;pl.z=taxi.z;py=taxi.y;vy=0;grounded=true;body.visible=false}
// el juego trata el taxi como «ir de acompañante»: cámara de coche y E para bajar
const pasoAcompa=paxStep;paxStep=function(){if(!taxiDentro())return pasoAcompa();if(taxi)taxiSeguir();else paxLeave()};
function taxiStep(t){if(!taxi)return;const dt=taxi.t?Math.min(.05,(t-taxi.t)/1000):0;taxi.t=t;
 if(taxi.st==='in'){if(taxiDrive(dt)){taxi.st='wait';IA(taxi.m,'taxi');taxi.it=INTERACTS[INTERACTS.length-1];Object.assign(taxi.it,{x:taxi.x,y:taxi.y+.8,z:taxi.z});toast('🚕 ¡Tu taxi ha llegado! Acércate y pulsa E')}}
 else if(taxi.st==='ride'){if(!taxiDentro()){toast('Te has bajado del taxi');taxiLeave()}
  else{const end=taxiDrive(dt);taxiSeguir();if(end){paxLeave();toast('🚕 Has llegado: '+taxi.to.n);taxiLeave();saveGame()}}}
 else if(taxi.st==='out'){if(taxiDrive(dt)){taxiRemove();return}}
 requestAnimationFrame(taxiStep)}
function taxiUnE(){const i=INTERACTS.indexOf(taxi.it);if(i>=0)INTERACTS.splice(i,1);taxi.it=null}
function taxiRemove(){if(!taxi)return;taxiUnE();scene.remove(taxi.m);taxi=null}
function taxiLeave(){if(!taxi)return;taxiUnE();const r=taxiFar([taxi.x,taxi.z]);if(r)taxiGo(r.pts,'out');else taxiRemove()}
function taxiRide(){if(!taxi||taxi.st!=='wait'||inCar||pax)return;
 const r=taxiRoute([taxi.x,taxi.z],[taxi.to.x,taxi.to.z]);if(!r){toast('No hay carretera hasta allí');return}
 if(!pay(taxiFare(r.len)))return;taxiUnE();
 pax={id:'taxi',name:'el taxista',mesh:taxi.m};taxiGo([[taxi.x,taxi.z]].concat(r.pts),'ride');taxiSeguir();toast('🚕 De camino · -€'+taxiFare(r.len)+' · E: bajar')}
IDEF.taxi={txt:o=>'E: subir al taxi',act:o=>taxiRide()};

// ---------- app Gestoría: creas tu empresa (nombre + a qué se dedica + importe), eliges tu sede principal y ves tus sucursales ----------
// flags.empresa={n,a,d,sede,s,cta,mov} (ver tiendas-negocios.js): sede = sede principal {t,id} (sin negocio) o null; s = sucursales [{t,id}].
// t:'l' = local (id = HOUSES[id]); t:'t' = terreno (id = nº de terreno). La sede se elige aquí; las sucursales se crean con la L en cada local o terreno.
// GES_AMB: [clave, icono, nombre, importe de creación €]. Para cambiar un precio o añadir un ámbito, toca esta lista.
const GES_AMB=[['serv','🧰','Servicios',800],['com','🛍️','Comercio',1200],['res','🍽️','Restauración',1800],['bel','💇','Salud y belleza',2000],['tra','🚚','Transporte',2500],['con','🏗️','Construcción',3000],['tec','💻','Tecnología',3500]];
let gesNom='',gesAmb='',gesMsg='';
const gesEsc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const gesFind=k=>GES_AMB.find(a=>a[0]===k)||null;
const gesTy=T=>T.i+' '+T.n[0]+T.n.slice(1).toLowerCase();
// --- cuenta de la empresa: E.cta = saldo (€), E.mov = últimos movimientos [fecha, texto, importe] ---
let gesImp='';
function gesMov(E,txt,c){E.cta=(E.cta||0)+c;E.mov=[[new Date().toLocaleDateString('es-ES'),txt,c]].concat(E.mov||[]).slice(0,8)}
// lo que haya en la caja de cada sucursal pasa solo a la cuenta (con los mismos impuestos que al recogerlo a mano)
function gesCobrar(){const E=gesMig();if(!E)return;let hay=false;
 E.s.forEach(s=>{const q=s.t==='l'?HOUSES[s.id]:TERRENOS.find(r=>r.id===s.id);if(!q||!q.owned)return;const h=s.t==='l'?q:q.biz,c=h?Math.round(h.till||0):0;if(c<=0)return;
  h.till=0;gesMov(E,nomProp(s.t,s.id,'',s.t==='l'?'Local ('+q.x+', '+q.z+')':'Terreno nº '+q.id),Math.round(taxNet(c)));hay=true});
 if(hay)saveGame()}
// pasar dinero: dir 1 = del personaje a la empresa, -1 = de la empresa al personaje
function gesPasar(dir){const E=gesMig();if(!E)return;const n=Math.floor(Number(gesImp)),hay=dir>0?money:E.cta||0;
 if(!(n>0)){gesMsg='✍️ Escribe un importe';renderGes();return}
 if(n>hay){gesMsg=dir>0?'❌ No tienes suficiente dinero':'❌ La empresa no tiene tanto saldo';renderGes();return}
 money-=dir*n;gesMov(E,dir>0?'Ingreso tuyo':'Retirada a tu dinero',dir*n);gesImp='';gesMsg=dir>0?'✅ Ingresado: €'+n:'✅ Retirado: €'+n;sfx.cash();saveGame();renderGes()}
function gesCuentaHtml(E){const btn=(a,t,c)=>'<button class="phOpt" data-cta="'+a+'" style="margin:0;justify-content:center;background:'+c+'"><span>'+t+'</span></button>';
 return'<div style="background:#ffffff1f;border-radius:12px;padding:12px;margin-bottom:9px;text-align:center"><div style="font:700 30px system-ui">€'+(E.cta||0)+'</div><small>Aquí ingresan solas tus sucursales · Tu dinero: €'+money+'</small></div>'
  +'<input id="gesImp" type="number" inputmode="numeric" min="1" placeholder="Importe €" value="'+gesEsc(gesImp)+'" style="width:100%;box-sizing:border-box;padding:11px;border-radius:10px;border:0;font:16px system-ui;margin-bottom:6px">'
  +'<div style="display:flex;gap:6px;margin-bottom:9px">'+btn('in','⬆️ Ingresar','#2f7fe0')+btn('out','⬇️ Sacar','#27ae60')+'</div>'
  +((E.mov||[]).length?'<div style="background:#ffffff1f;border-radius:12px;padding:10px;margin-bottom:9px"><small>'+E.mov.map(m=>'<div style="display:flex;justify-content:space-between;gap:8px"><span>'+gesEsc(m[0])+' · '+gesEsc(m[1])+'</span><b>'+(m[2]<0?'-':'+')+'€'+Math.abs(m[2])+'</b></div>').join('')+'</small></div>':'')}
// datos de un sitio de la empresa (sede o sucursal); null si ya no es tuyo
function gesSucInfo(s){
 if(s.t==='l'){const h=HOUSES[s.id];if(!h||!h.local||!h.owned)return null;
  return{n:nomProp('l',h.id,'🏪','Local ('+h.x+', '+h.z+')'),x:h.door.x,z:h.door.z,T:h.ty&&LTYPES[h.ty]?LTYPES[h.ty]:null,lv:h.lv||1,till:Math.round(h.till||0)}}
 const t=TERRENOS.find(q=>q.id===s.id);if(!t||!t.owned)return null;const b=t.biz;
 return{n:nomProp('t',t.id,'🟩','Terreno nº '+t.id),x:t.x,z:t.z,T:b&&b.ty&&LTYPES[b.ty]?LTYPES[b.ty]:null,lv:b?b.lv||1:0,till:b?Math.round(b.till||0):0}}
// sitios tuyos que pueden ser la sede: locales y terrenos sin negocio (ok:false = el edificio del terreno aún no está terminado)
function gesSites(){const L=[];if(!gesMig())return L;
 HOUSES.forEach(h=>{if(!h.local||!h.owned||h.ty||sucEs('l',h.id))return;L.push({t:'l',id:h.id,n:nomProp('l',h.id,'🏪','Local ('+h.x+', '+h.z+')'),ok:true})});
 TERRENOS.forEach(t=>{if(!t.owned||t.biz||sucEs('t',t.id))return;L.push({t:'t',id:t.id,n:nomProp('t',t.id,'🟩','Terreno nº '+t.id),ok:terrBizCheck(t).ok})});
 return L}
const gesIK=s=>{const i=s?gesSucInfo(s):null;return i?(i.T?i.T.n:'-')+'.'+i.lv+'.'+i.till:'x'};
const gesKey=()=>{const E=gesMig();if(!E)return'n|'+gesAmb;
 return['e',nomVer,E.n,E.a,(E.emp||[]).map(e=>e.n+e.st+e.task+(e.debe||0)).join(),E.cta||0,money,E.sede?gesIK(E.sede):'-',E.s.map(gesIK).join(),E.sede?'':gesSites().map(x=>x.t+x.id+x.ok).join()].join('|')};
function renderGes(){const b=$p('phAppBody'),E=gesMig(),box=h=>'<div style="background:#ffffff1f;border-radius:12px;padding:12px;margin-bottom:9px;text-align:center">'+h+'</div>';
 if(E){const A=gesFind(E.a)||['','🏢','Otros',0],tp=(GES_TIPOS[E.a]||[]).filter(k=>LTYPES[k]);
  let h=box('<small>Tu empresa</small><div style="font:700 24px system-ui;margin:6px 0">'+A[1]+' '+gesEsc(E.n)+'</div><small>'+A[2]+' · creada el '+gesEsc(E.d)+'</small>');
  if(gesMsg)h+='<div style="margin-bottom:9px;font-weight:700;text-align:center">'+gesMsg+'</div>';
  h+=phFold('cta','💶 Dinero · €'+(E.cta||0),gesCuentaHtml(E));
  // --- sede principal ---
  const cab=h;h='';
  const si=E.sede?gesSucInfo(E.sede):null;
  if(si)h+=box('<b>'+si.n+'</b><br><small>Aquí no se montan negocios: es el sitio central de tu empresa.</small>')
   +'<button class="phOpt" data-map="sede"><span>📍 Marcar en el mapa</span></button><button class="phOpt" data-nosede="1"><span>Cambiar de sede</span><b class="off">✕</b></button>';
  else if(E.sede)h+=box('⚠️ Ya no tienes el sitio de tu sede.')+'<button class="phOpt" data-nosede="1"><span>Elegir otra sede</span></button>';
  else{const S=gesSites();
   if(!S.length)h+=box('Todavía no tienes sede.<br><small>Compra un local vacío en la inmobiliaria, o construye un edificio en un terreno, y elígelo aquí.</small>');
   else{h+='<div style="margin-bottom:6px"><small>Elige un sitio tuyo y sin negocio:</small></div>';
    S.forEach(x=>{h+=x.ok?'<button class="phOpt" data-sede="'+x.t+':'+x.id+'"><span>'+x.n+'</span><b>Hacer sede</b></button>'
     :'<div style="opacity:.75;margin-bottom:8px"><small>'+x.n+': termina el edificio (suelo, techo, paredes y puerta) para poder elegirlo</small></div>'})}}
  const sede=phFold('sede','🏛️ Sede principal',h);h='';
  // --- sucursales ---
  const L=E.s.map(s=>({s,i:gesSucInfo(s)})).filter(o=>o.i);
  if(!L.length)h+=box('Todavía no tienes sucursales.<br><small>Ve a otro local o terreno tuyo, pulsa L y elige «Convertir en sucursal».</small>');
  L.forEach(o=>{const i=o.i,k=o.s.t+':'+o.s.id;
   h+=box('<b>'+i.n+'</b><br>'+(i.T?gesTy(i.T)+' · nivel '+i.lv+'<br>Ingresa en la cuenta de la empresa<br><small>Pulsa L junto a su puerta para gestionarla.</small>'
     :tp.length?'Sin negocio montado<br><small>Pulsa L junto a su puerta y monta uno de tu ámbito.</small>':'Sucursal creada<br><small>Tu ámbito aún no tiene negocios que montar (llegarán pronto).</small>'))
    +'<button class="phOpt" data-map="'+k+'"><span>📍 Marcar en el mapa</span></button><button class="phOpt" data-del="'+k+'"><span>Quitar sucursal</span><b class="off">✕</b></button>'});
  h=cab+sede+phFold('suc','🏢 Sucursales ('+L.length+')',h);
  // --- empleados (solo para verlos: se gestionan en la app Empleados) ---
  const P=E.emp||[];
  h+=phFold('emp','👷 Empleados ('+P.length+')',P.length?P.map(e=>box('<b>'+gesEsc(e.n)+'</b><br><small>'+gesEsc(window.empTarea?empTarea(e):'')+'<br>'+gesEsc(e.st||'Descansando')+(e.debe?' · se le deben €'+e.debe:'')+'</small>')).join(''):box('Todavía no tienes empleados.<br><small>Contrátalos en la app Empleados.</small>'));
  const foco=document.activeElement&&document.activeElement.id==='gesImp';
  b.innerHTML=h;phFoldOn(b);
  const imp=b.querySelector('#gesImp');
  imp.addEventListener('input',()=>{gesImp=imp.value});
  ['keydown','keyup','keypress'].forEach(t=>imp.addEventListener(t,e=>e.stopPropagation()));
  if(foco)imp.focus();
  b.querySelectorAll('[data-cta]').forEach(x=>x.addEventListener('click',()=>gesPasar(x.dataset.cta==='in'?1:-1)));
  const on=(q,f)=>b.querySelectorAll(q).forEach(x=>x.addEventListener('click',()=>f(x)));
  on('[data-sede]',x=>gesSede(x.dataset.sede));on('[data-nosede]',()=>gesNoSede());on('[data-del]',x=>gesDel(x.dataset.del));
  on('[data-map]',x=>{const k=x.dataset.map,s=k==='sede'?E.sede:E.s.find(q=>q.t+':'+q.id===k),i=s&&gesSucInfo(s);if(!i)return;navPlan({x:i.x,z:i.z,name:k==='sede'?'tu sede principal':'tu sucursal'});gesMsg='📍 Ruta marcada';renderGes()});
  return}
 const A=gesFind(gesAmb);
 let h=box('🏛️ <b>Crea tu empresa</b><br><small>Elige un nombre y a qué se dedica. Después no se puede cambiar.</small>');
 if(gesMsg)h+='<div style="margin-bottom:9px;font-weight:700;text-align:center">'+gesMsg+'</div>';
 h+='<input id="gesNom" maxlength="24" placeholder="Nombre de la empresa" value="'+gesEsc(gesNom)+'" style="width:100%;box-sizing:border-box;padding:11px;border-radius:10px;border:0;font:16px system-ui;margin-bottom:9px">'
  +'<div style="margin-bottom:6px"><small>¿A qué se dedica?</small></div>'
  +GES_AMB.map(a=>'<button class="phOpt" data-amb="'+a[0]+'"'+(a[0]===gesAmb?' style="background:#2f7fe0"':'')+'><span>'+a[1]+' '+a[2]+'</span><b>€'+a[3]+'</b></button>').join('')
  +'<div style="margin:8px 0">Tu dinero: <b>€'+money+'</b></div>'
  +'<button class="phOpt" data-a="ok"'+(A?' style="background:#27ae60"':'')+'><span>✅ Crear empresa</span><b>'+(A?'€'+A[3]:'')+'</b></button>';
 b.innerHTML=h;
 const inp=b.querySelector('#gesNom');
 inp.addEventListener('input',()=>{gesNom=inp.value});
 ['keydown','keyup','keypress'].forEach(t=>inp.addEventListener(t,e=>e.stopPropagation())); // que al escribir no se mueva el jugador
 b.querySelectorAll('[data-amb]').forEach(x=>x.addEventListener('click',()=>{gesAmb=x.dataset.amb;gesMsg='';renderGes()}));
 b.querySelector('[data-a="ok"]').addEventListener('click',gesCreate)}
function gesCreate(){if(flags.empresa)return;const n=gesNom.replace(/[\u0000-\u001f]/g,'').replace(/\s+/g,' ').trim().slice(0,24),A=gesFind(gesAmb);
 if(n.length<3){gesMsg='✍️ Escribe un nombre (mínimo 3 letras)';renderGes();return}
 if(!A){gesMsg='📌 Elige a qué se dedica';renderGes();return}
 if(money<A[3]){gesMsg='❌ No tienes suficiente dinero (€'+A[3]+')';renderGes();return}
 if(!confirm('¿Crear la empresa «'+n+'» ('+A[2]+') por €'+A[3]+'? No se podrá cambiar.'))return;
 if(!pay(A[3]))return;
 flags.empresa={n,a:A[0],d:new Date().toLocaleDateString('es-ES'),sede:null,s:[],cta:0,mov:[]};gesMsg='';gesNom='';gesAmb='';
 toast('🏛️ ¡Empresa «'+n+'» creada!');saveGame();renderGes()}
// elegir la sede principal (gratis: el local o el terreno ya lo pagaste)
function gesSede(k){const E=gesMig();if(!E||E.sede)return;const x=gesSites().find(q=>q.t+':'+q.id===k);
 if(!x||!x.ok){gesMsg='❌ Ese sitio ya no se puede elegir';renderGes();return}
 E.sede={t:x.t,id:x.id};gesMsg='✅ Sede principal: '+x.n;toast('🏛️ Sede principal elegida');saveGame();renderGes()}
function gesNoSede(){const E=gesMig();if(!E||!E.sede)return;const i=gesSucInfo(E.sede);
 if(i&&!confirm('¿Cambiar de sede? «'+i.n+'» sigue siendo tuyo, pero dejará de ser la sede.'))return;
 E.sede=null;gesMsg='Elige tu nueva sede';saveGame();renderGes()}
function gesDel(k){const E=gesMig();if(!E)return;const i=E.s.findIndex(s=>s.t+':'+s.id===k);if(i<0)return;const inf=gesSucInfo(E.s[i]);
 if(!confirm('¿Quitar «'+(inf?inf.n:'esta sucursal')+'» de tu empresa? El local o terreno sigue siendo tuyo.'))return;
 E.s.splice(i,1);gesMsg='Sucursal quitada';saveGame();renderGes()}

phoneAdd({k:'bank',n:'Banco',e:'🏦',c:'#c9a227',render:renderBank,key:bankKey,open:()=>{bankMsg=''}});
phoneAdd({k:'food',n:'Comida',e:'🛵',c:'#e74c3c',render:renderFood,key:foodKey,open:()=>{foodMsg=''},tick:foodTick});
phoneAdd({k:'taxi',n:'Taxi',e:'🚕',c:'#d4a300',render:renderTaxi,key:taxiKey,open:()=>{taxiMsg='';taxiSel=null;taxiMap=null}});
phoneAdd({k:'ges',n:'Gestoría',e:'🏛️',c:'#5b6c8f',render:renderGes,key:gesKey,open:()=>{gesMsg=''},tick:()=>{if(started){sucSignFix();gesCobrar()}}});
// app Empleados (empleados.js)
{const s=document.createElement('script');s.src='js/empleados.js';document.body.appendChild(s)}
})();
