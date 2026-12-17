/* ===============================================================================================
   FICHA · interaccion-mapa-clima.js
   Qué hay:          Tecla E: qué hay cerca y qué pasa al pulsarla (21.1), cámara (21.2) y día/noche y clima (23). El mapa y las rutas (22) están en mapa.js.
   Tócalo si quieres: cambiar la cámara o el clima
   Ojo:              Para que la E haga algo NUEVO normalmente NO hace falta este fichero: mira «Objetos con E» en GUIA.md.
   Este fichero se carga en el orden de la lista de <script> de index.html y comparte variables con todos los demás.
   =============================================================================================== */
'use strict';
// =================================================================================================
// 21. INTERACCIÓN Y CÁMARA
//     Tecla E (puertas, personas, coches) y cámara en tercera persona.
// =================================================================================================

// ---------- 21.1 Interacción ----------
// ---------- Acompañante en el coche de otro jugador ----------
// pax = jugador remoto (de MP.players) cuyo coche compartes; null si no vas de acompañante. Máx. 3 acompañantes por coche; las motos y bicis no valen.
let pax=null;const PAX_CARS=['hatch','sport','van'].concat(typeof CARX!=='undefined'?Object.keys(CARX):[]); // los coches de marca (CARX, coches.js) también valen
const paxCar=p=>!!(p&&p.vehicleType&&PAX_CARS.includes(p.vehicleType)&&p.vehicleMesh&&p.vehicleMesh.visible);
const paxFull=p=>{let n=0;for(const q of MP.players.values())if(q!==p&&q.rid!=null&&String(q.rid)===String(p.id))n++;return n>=3};
function paxBoard(p){if(!paxCar(p)){toast('Ese coche ya no está disponible');return}if(paxFull(p)){toast('El coche va lleno');return}if((p.spd||0)>4){toast('Espera a que el coche pare para subir');return}
 pax=p;body.visible=false;vy=0;grounded=true;pl.x=p.mesh.position.x;pl.z=p.mesh.position.z;py=p.mesh.position.y;toast('Vas de acompañante con '+(p.name||'otro jugador')+' · E: bajar')}
function paxLeave(){const p=pax;pax=null;body.visible=true;vy=0;if(!p)return;const x=p.mesh.position.x,z=p.mesh.position.z,h=p.mesh.rotation.y,y=p.mesh.position.y,
 sd=[[Math.cos(h)*2.6,-Math.sin(h)*2.6],[-Math.cos(h)*2.6,Math.sin(h)*2.6],[-Math.sin(h)*3.5,-Math.cos(h)*3.5]];let o=sd[0];for(const q of sd)if(!blockHit(x+q[0],z+q[1],.5,y)){o=q;break}
 pl.x=x+o[0];pl.z=z+o[1];py=y;grounded=false}
function paxStep(){const p=pax;if(!MP.players.has(p.id)||!paxCar(p)){toast('El coche se ha detenido: te bajas');paxLeave();return}pl.x=p.mesh.position.x;pl.z=p.mesh.position.z;py=p.mesh.position.y;vy=0;grounded=true;body.visible=false}
function nearest(){if(seat)return{kind:'stand',txt:'E: levantarte'};if(pax)return{kind:'paxoff',txt:'E: bajar del coche de '+(pax.name||'otro jugador')};if(inCar)return{kind:'exit',txt:'E: salir del coche'+(pumpNear(inCar.x,inCar.z,6.5)?' · R: repostar':'')};
 if(riding&&riding.boat)return{kind:'boatoff',txt:(riding.net?'🎣 Pescando · A/D timón · G: recoger la red':Math.abs(riding.v)>1.5?'W/S motor · A/D timón · reduce la velocidad para bajar':'E: bajar '+boatDe(riding)+' '+riding.name)+(riding.type==='pesquero'&&!riding.net?' · G: calar la red':'')};
 if(riding&&riding.avion)return{kind:'avioff',txt:(riding.air||riding.alt>.4||Math.abs(riding.v)>1.5)?'W/S acelerador · A/D timón · Espacio despegar (pista, '+Math.round(AVR*3.6)+' km/h)':'E: bajar de la avioneta '+riding.name};
 if(riding&&riding.heli)return{kind:'helioff',txt:(riding.air||Math.abs(riding.v)>1.5)?'Espacio sube · Mayús baja · W/S avanzar · A/D girar':'E: bajar del helicóptero '+riding.name};
 if(riding&&riding.plane){return riding.state==='park'?{kind:'planeoff',txt:'E: bajar del avión · terminal'+(riding.t>0?' (despegue en '+Math.ceil(riding.t)+' s)':'')}:{kind:'planein',txt:'✈ '+riding.name+' · '+PSTX[riding.state]}}
 if(riding&&riding.metro){const R=riding,s=R.s;return s&&s.dwell?{kind:'metrooff',txt:'E: bajar del metro · estación '+R.X.name+' (sale en '+Math.ceil(s.left)+' s)'}:{kind:'metroin',txt:'🚇 '+R.L.id+' en marcha'}}
 if(riding){const st=riding.route.stops[riding.ns];return riding.state==='dwell'?{kind:'busoff',txt:'E: bajar del bus · parada '+st.name}:{kind:'busin',txt:riding.route.name+' en marcha · próxima parada '+st.name}}let best=null,bd=1e9;
 const t=(o,x,z,r,kind,txt)=>{const d=Math.hypot(pl.x-x,pl.z-z);if(d<r&&d<bd){bd=d;best={kind,o,txt}}};
 // dentro de una estación de metro solo cuentan sus cosas (no los coches, puertas o aviones que hay encima, en la superficie)
 if(py<-1&&metroWhere(pl.x,pl.z,py)){INTERACTS.forEach(o=>{if(o.y>py-.2&&o.y<py+2.2)t(o,o.x,o.z,2.3,'obj',IDEF[o.type].txt(o))});return metroNear(t)||best}
 DOORS.forEach(d=>(d.bmy!==undefined&&Math.abs(d.bmy-py)>2.2)?0:t(d,d.x,d.z,d.gar?4.6:3.2,'door',lockedFor(d)?(d.shop?'Cerrado · abre a las '+hrsTxt(d.shop):'🔒 Cerrada con llave · necesitas la llave'):(d.open?'E: cerrar puerta':'E: abrir puerta')+(d.gar?' del garaje':'')+(d.house?((q=>q.local?(q.owned?' (tu local) · L: gestionar':(q.remote?(q.remote.occ?' · OCUPADO · local de '+bizWho(q.remote):' · '+((LTYPES[q.remote.ty]||{}).n||'Negocio')+' de '+bizWho(q.remote)+' · L: comprar'):' · local en venta')):(q.owned?' (tu casa)':''))(HOUSES.find(h=>h.door===d))):'')));
 WORKERS.forEach(w=>t(w,w.x,w.z,3,'talk','E: hablar con '+w.name));INTERACTS.forEach(o=>{if(o.y>py-.2&&o.y<py+2.2)t(o,o.x,o.z,2.3,'obj',IDEF[o.type].txt(o))});cars.forEach(c=>t(c,c.x,c.z,3.5,'car','E: conducir '+c.spec.name));MP.players.forEach(p=>{if(paxCar(p))t(p,p.mesh.position.x,p.mesh.position.z,4,'pax',paxFull(p)?'El coche de '+(p.name||'otro jugador')+' va lleno':'E: subir de acompañante con '+(p.name||'otro jugador'))});AVIO.forEach(a=>t(a,a.x,a.z,6.2,'avion','E: subir a la avioneta '+a.name));BOATS.forEach(b=>t(b,b.x,b.z,b.L/2+2.4,'boat',b.pilot?'⛵ '+b.name+' · lo pilota '+boatPilotName(b):'E: subir '+boatA(b)+' '+b.name));HELIS.forEach(a=>{if(Math.abs(py-G-a.alt)<3)t(a,a.x,a.z,7,'heli','E: subir al helicóptero '+a.name)});
 bmNear(t);
 STOPS.forEach(q=>t(q,q.x,q.z,4,'busin','Parada de autobús · '+q.route.name));
 metroNear(t);
 let bb=null,bbd=1e9;BUSES.forEach(b=>{const d=Math.hypot(pl.x-b.x,pl.z-b.z);if(b.state==='dwell'&&d<7.5&&d<bbd){bbd=d;bb=b}});
 if(bb)best={kind:'bus',o:bb,txt:'E: subir al bus '+bb.route.name+' ('+BUSFARE+' €)'};
 let pp=null,ppd=1e9;PLANES.forEach(p=>{const d=Math.hypot(pl.x-p.x,pl.z-p.z);if(p.state==='park'&&d<16&&d<ppd){ppd=d;pp=p}});
 if(pp)best={kind:'plane',o:pp,txt:'E: subir al avión '+pp.name+' ('+PLANEFARE+' €) · vuelo panorámico'};return best}
function enterCar(c){inCar=c;c.mode='player';c.v=0;body.visible=false;if(c.m.userData.rider)c.m.userData.rider.visible=true;pl.x=c.x;pl.z=c.z}
function interact(){if(seat){seat=null;setSit(body,false);return}const n=nearest();if(!n)return;
 if(n.kind==='door'){if(lockedFor(n.o)){toast(n.o.shop?'Cerrado':'🔒 Está cerrada con llave: necesitas la llave (el dueño te puede dar una copia)');return}n.o.open=!n.o.open;n.o.auto=false;n.o.col.on=!n.o.open;if(n.o.col2)n.o.col2.on=n.o.col.on;sfx.door(n.o.open);doorSend(n.o)}
 else if(n.kind==='talk')talk(n.o);else if(n.kind==='obj')IDEF[n.o.type].act(n.o);else if(n.kind==='bterr')bmEnter(n.o);else if(n.kind==='tshop')bsOpen(100000+n.o.id);else if(n.kind==='car')enterCar(n.o);else if(n.kind==='pax')paxBoard(n.o);else if(n.kind==='paxoff')paxLeave();
 else if(n.kind==='boat')boardBoat(n.o);else if(n.kind==='boatoff'){if(riding&&riding.net){toast('Recoge la red antes de bajar (G)');return}leaveBoat()}else if(n.kind==='avion')boardAvion(n.o);else if(n.kind==='avioff')leaveAvion();else if(n.kind==='heli')boardHeli(n.o);else if(n.kind==='helioff')leaveHeli();else if(n.kind==='plane')boardPlane(n.o);else if(n.kind==='planeoff')leavePlane();else if(n.kind==='planein'){toast('Abróchate el cinturón: solo puedes bajar en la terminal')}
 else if(n.kind==='mticket')metroMachine(n.o);else if(n.kind==='mboard')metroBoard(n.o);else if(n.kind==='metrooff')metroLeave();else if(n.kind==='metroin')toast('Espera a que el tren pare en la próxima estación');else if(n.kind==='minfo'){}
 else if(n.kind==='bus')boardBus(n.o);else if(n.kind==='busoff')leaveBus();else if(n.kind==='busin'){if(riding)toast('El bus solo para en las paradas')}
 else{const c=inCar,sd=[[Math.cos(c.h)*2.6,-Math.sin(c.h)*2.6],[-Math.cos(c.h)*2.6,Math.sin(c.h)*2.6],[-Math.sin(c.h)*3.5,-Math.cos(c.h)*3.5]];
  let o=sd[0];for(const s of sd)if(!blockHit(c.x+s[0],c.z+s[1],.5,c.y||0)){o=s;break}
  c.mode='parked';c.v=0;inCar=null;body.visible=true;if(c.m.userData.rider)c.m.userData.rider.visible=false;c.m.rotation.z=0;pl.x=c.x+o[0];pl.z=c.z+o[1];$('spd').textContent=''}}

// ---------- 21.2 Cámara ----------
const inRoom=(x,z)=>ROOMS.find(r=>x>r.x0-.2&&x<r.x1+.2&&z>r.z0-.2&&z<r.z1+.2&&(r.ug?py<-1.5:py<r.h+.15));
function hits(x,y,z){for(const o of colliders)if(o.on&&!o.car&&y<o.y1&&y>=(o.y0||0)-.3&&x>o.x0-.3&&x<o.x1+.3&&z>o.z0-.3&&z<o.z1+.3)return true;return false}
// Losas del parking (techo/suelo entre plantas): la cámara no debe atravesarlas
const slabLo=f=>f.y===G?-.3:f.y-.3,slabHi=f=>f.y===G?G:f.y;
function slabAt(x,y,z,y0){for(const f of FLOORS){const lo=slabLo(f);if(lo>y0+.5&&y>lo-.05&&y<slabHi(f)+.05&&x>f.x0&&x<f.x1&&z>f.z0&&z<f.z1)return true}return false}
function ceilAt(x,z,y0){let c=99;for(const f of FLOORS){const lo=slabLo(f);if(lo>y0+.5&&lo<c&&x>f.x0&&x<f.x1&&z>f.z0&&z<f.z1)c=lo}return c}
// Paredes, puertas y techos de las casas CONSTRUIDAS cerca de (x,z): la cámara del coche no debe atravesarlos (los colliders con car:true son solo para las físicas del coche)
function bCamCols(x,z,r){const a=[];for(const t of TERRENOS)if(t._cols&&t._cols.length&&Math.abs(x-t.x)<t.w/2+r&&Math.abs(z-t.z)<t.d/2+r)for(const o of t._cols)if(o.on&&!o.car)a.push(o);return a}
// Mando del garaje: las puertas de garaje (DOORS con gar) se abren solas cuando te acercas de frente EN COCHE (sin bajar) y se cierran solas al alejarte.
// Respeta las llaves (lockedFor) y no se cierran con alguien o un coche en la puerta. Si usas la E a mano, el mando deja esa puerta en paz.
function garageAuto(){for(const d of DOORS){if(!d.gar||(d.bmy!==undefined&&Math.abs(d.bmy-py)>2.2))continue;const dx=d.x-pl.x,dz=d.z-pl.z,dd=Math.hypot(dx,dz);
 if(!d.open){if(inCar&&dd<6+Math.min(6,Math.abs(inCar.v||0)*.5)&&dd>.5&&(Math.sin(inCar.h)*dx+Math.cos(inCar.h)*dz)/dd>.6&&!lockedFor(d)){d.open=true;d.auto=true;d.col.on=false;if(d.col2)d.col2.on=false;sfx.door(true);doorSend(d)}}
 else if(d.auto&&dd>9&&!cars.some(c=>Math.hypot(c.x-d.x,c.z-d.z)<3.6)){d.open=false;d.auto=false;d.col.on=true;if(d.col2)d.col2.on=true;sfx.door(false);doorSend(d)}}}
let camD=0;
function updCam(dt){garageAuto();if(riding&&riding.metro&&MT.cab){metroCam();return} // en el metro: vista desde dentro del vagón (10.5)

 const rc=inCar||riding||(pax&&{h:pax.mesh.rotation.y});if(rc)yaw+=Math.atan2(Math.sin(rc.h-yaw),Math.cos(rc.h-yaw))*Math.min(1,(riding&&riding.avion?7:riding&&riding.heli?4.5:riding&&riding.boat?3.5:2.5)*dt);
 if(riding&&riding.avion){const a=riding;pitch+=((.2-a.pt*.7)-pitch)*Math.min(1,4*dt)} // cámara automática tras la avioneta (el ratón no la mueve)
 if(riding&&riding.heli){const a=riding;pitch+=((.32-a.pt*.5)-pitch)*Math.min(1,4*dt)} // ídem tras el helicóptero
 const tx=pl.x,ty=py+(riding?(riding.plane?6:riding.avion?2.8:riding.heli?3.4:riding.boat?2.8:2.4):1.6),tz=pl.z,dist=(inCar||pax)?9:riding?(riding.plane?38:riding.avion?15+Math.abs(riding.v)*.1:riding.heli?18+Math.abs(riding.v)*.12:riding.boat?12+Math.abs(riding.v)*.2:15):5.5,cp=Math.cos(pitch),dx=-Math.sin(yaw)*cp,dz=-Math.cos(yaw)*cp,dy=Math.sin(pitch);
 const dep=(py<-.3&&inPit(tx,tz,py))?clamp(-py/2,0,1):0;let d=dist+((inCar?6.5:3.8)-dist)*dep;
 if((!inCar&&!pax&&!(riding&&riding.avion)&&!(riding&&riding.plane&&riding.alt>12))||dep>0)for(let s=.5;s<=d;s+=.25){const sx=tx+dx*s,sy=ty+dy*s,sz=tz+dz*s;
  if(hits(sx,sy,sz)||(dep>0&&(slabAt(sx,sy,sz,py)||(sy<-.2&&!inPit(sx,sz,sy))))){d=Math.max(riding?(riding.plane?18:7):.9,s-.6);break}}
 // en coche (o de acompañante) dentro o junto a una casa construida: la cámara se acerca para no pasar por las paredes ni el techo (mínimo 2,6 m: justo detrás del coche)
 if(!riding&&(inCar||pax)&&!(dep>0)){const cs=bCamCols(tx,tz,d+2);if(cs.length)for(let s=.5;s<=d;s+=.25){const sx=tx+dx*s,sy=ty+dy*s,sz=tz+dz*s;
  if(cs.some(o=>sy<o.y1&&sy>=(o.y0||0)-.3&&sx>o.x0-.3&&sx<o.x1+.3&&sz>o.z0-.3&&sz<o.z1+.3)){d=Math.max(2.6,s-.6);break}}}
 // la distancia se acorta al instante pero vuelve despacio (sin tirones)
 camD=(camD<=0||d<camD)?d:camD+(d-camD)*Math.min(1,4*dt);d=camD;
 let y=ty+dy*d;const air=riding&&(riding.avion||riding.plane||riding.heli),rm=air?null:inRoom(tx,tz);
 if(dep>0){const cx=tx+dx*d,cz=tz+dz*d,lo=groundH(cx,cz,Math.max(py+.3,y))+.4,hi=ceilAt(cx,cz,py)-.3; /* suelo bajo la cámara a su altura (en una escalera, la cámara va más arriba que el jugador) */y=hi<lo?(lo+hi)/2:clamp(y,lo,hi)}
 else{if(rm){if(rm.hot){let k=0;rm.hot.forEach((t,i)=>{if(t<=py+.3)k=i});y=Math.min(y,(rm.hot[k+1]||rm.hot[rm.hot.length-1]+3)-.95);y=Math.max(y,rm.hot[k]+.4)}else y=Math.min(y,rm.fl?(Math.floor((py+.3)/3)+1)*3-.65:rm.h-.35)}if(rm&&rm.fl)y=Math.max(y,Math.floor((py+.3)/3)*3+.4)}
 // bajo tierra NO se fuerza y>=.5 (eso dejaba la cámara por encima del techo del parking)
 if(air){const cx=tx+dx*d,cz=tz+dz*d;for(const o of HB)if(cx>o.x0&&cx<o.x1&&cz>o.z0&&cz<o.z1&&y>o.y0-.3&&y<o.y1+.6)y=Math.max(y,o.y1+.6)} // en vuelo la cámara nunca queda dentro de un edificio
 cam.position.set(tx+dx*d,dep>0?y:Math.max(.5,y),tz+dz*d);cam.lookAt(tx,ty,tz)}

// =================================================================================================
// 23. DÍA/NOCHE Y CLIMA
//     Hora del día, tiempo (sol, nubes, lluvia), luces de las farolas y sombras.
// =================================================================================================
let tod=9,wx=0,wxT=0;
const WX=[{n:'Soleado',i:'☀️',cl:.25,gr:0,dim:1,rain:0},{n:'Nublado',i:'☁️',cl:1,gr:.5,dim:.85,rain:0},{n:'Lluvia',i:'🌧️',cl:1,gr:.85,dim:.7,rain:1}],cur={cl:.25,gr:0,dim:1,rain:0};
const C1=new THREE.Color(),C2=new THREE.Color(),C3=new THREE.Color(),C4=new THREE.Color();
const cloudMat=new THREE.MeshLambertMaterial({color:0xffffff,fog:false}),clouds=[];
for(let i=0;i<28;i++){const g=new THREE.Group();for(let k=0;k<4;k++){const m=new THREE.Mesh(new THREE.SphereGeometry(rr(14,24),8,6),cloudMat);m.scale.y=.35;m.position.set(k*16-24,rr(-2,3),rr(-8,8));g.add(m)}
 g.position.set(rr(-250,500),rr(70,95),rr(-250,1100));g.userData.sp=rr(2,5);scene.add(g);clouds.push(g)}
const RN=1800,rx=new Float32Array(RN),ry=new Float32Array(RN),rz=new Float32Array(RN),rp=new Float32Array(RN*6);
for(let i=0;i<RN;i++){rx[i]=rr(-30,30);ry[i]=rr(0,40);rz[i]=rr(-30,30)}
const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(rp,3));
const rainMesh=new THREE.LineSegments(rainGeo,new THREE.LineBasicMaterial({color:0xaac4e0,transparent:true,opacity:.55}));rainMesh.frustumCulled=false;scene.add(rainMesh);
const pLight=new THREE.PointLight(0xffe0b0,0,16);scene.add(pLight);
const lampLights=[0,1,2].map(()=>{const l=new THREE.PointLight(0xffc27a,0,22,1.4);if(IS_TOUCH)l.visible=false;else scene.add(l);return l});
function lampLightUpd(night,off){if(IS_TOUCH)return;const b=[];for(let i=0;i<LAMPS.length;i++){const L=LAMPS[i],d=(L.x-pl.x)*(L.x-pl.x)+(L.z-pl.z)*(L.z-pl.z);if(b.length<3||d<b[b.length-1][0]){b.push([d,i]);b.sort((p,q)=>p[0]-q[0]);if(b.length>3)b.pop()}}
 lampLights.forEach((l,k)=>{const e=b[k];if(!e||off){l.intensity=0;return}const L=LAMPS[e[1]];l.position.set(L.x,L.y-.3,L.z);l.intensity=night*1.5*clamp(1-Math.sqrt(e[0])/30,0,1)})}
const hl=new THREE.SpotLight(0xfff2cc,0,45,.55,.5);if(!IS_TOUCH){scene.add(hl);scene.add(hl.target)}
let shdT=9,shF=0;
function shadowify(){scene.traverse(o=>{if(!o.isMesh||o.userData._sh||o.userData.sp!==undefined)return;o.userData._sh=1;for(const q of[].concat(o.material)){if(q&&q.map&&EMM.has(q.map.image)&&!q.userData._w){q.userData._w=1;q.emissiveMap=EMM.get(q.map.image);q.emissive.setHex(0xffd9a0);q.emissiveIntensity=0;q.needsUpdate=true;WINM.push(q)}}const m=Array.isArray(o.material)?o.material[0]:o.material,g=o.geometry;if(!m||!g||m.transparent)return;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,sy=b.max.y-b.min.y;o.receiveShadow=true;if(sy>.6&&Math.max(b.max.x-b.min.x,b.max.z-b.min.z)<400)o.castShadow=true})}
function toggleCine(){ren.toneMapping=ren.toneMapping?THREE.NoToneMapping:THREE.ACESFilmicToneMapping;scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)});toast('Tono de cine: '+(ren.toneMapping?'activado':'desactivado'))}
function toggleShadows(){ren.shadowMap.enabled=!ren.shadowMap.enabled;scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)});toast('Sombras: '+(ren.shadowMap.enabled?'activadas':'desactivadas'))}
function updEnv(dt){qMon();
 const ug=py<-1.5||(inCar&&(inCar.y||0)<-1.5);bankTick();
 const T=WX[wx];for(const k in cur)cur[k]+=(T[k]-cur[k])*Math.min(1,.4*dt);
 const s=Math.sin((tod-6)/24*2*Math.PI),d=clamp((s+.15)/.5,0,1),tw=clamp(1-Math.abs(s)/.3,0,1),night=1-d;
 C1.set(0x0a1230).lerp(C2.set(0x9ccbe8),d).lerp(C3.set(0xf0a070),tw*.55).lerp(C4.set(0x7b8794).multiplyScalar(.15+.85*d),cur.gr*.8);
 scene.background.copy(C1);scene.fog.color.copy(C1);scene.fog.near=150-100*cur.rain;scene.fog.far=520-260*cur.rain;
 hemi.intensity=(.24+.5*d)*cur.dim;hemi.color.setHex(0xdfeaff).lerp(C2.set(0x6070b0),night);if(ug)hemi.intensity=.55;lampMat.color.setHex(0x555a60).lerp(LAMP_ON,night);if(TLU)TLU(night);poolMat.opacity=night*.4*(1-cur.rain*.25);haloMat.opacity=night*(.85+cur.rain*.15);haloMat.size=3.6+cur.rain*1.4;lampLightUpd(night,ug||inRoom(pl.x,pl.z));
 const a=(tod-6)/12*Math.PI;{const fx=Math.round((inCar?inCar.x:pl.x)/4)*4,fz=Math.round((inCar?inCar.z:pl.z)/4)*4,fy=inCar?(inCar.y||0):py;sun.target.position.set(fx,fy,fz);sun.position.set(fx+Math.cos(a)*120,fy+Math.max(14,Math.sin(a)*120),fz+40)}sun.intensity=ug?0:1.1*d*(1-cur.gr*.8);if(IS_TOUCH){ren.shadowMap.autoUpdate=false;if(sun.intensity>.02&&((shF=(shF+1)%2)===0))ren.shadowMap.needsUpdate=true}else ren.shadowMap.autoUpdate=sun.intensity>.02;if((shdT+=dt)>(IS_TOUCH?5:1.5)){shdT=0;shadowify()}sun.color.setHex(0xfff2dd).lerp(C3.set(0xff9a50),tw*.7);
 skyUpd(d,tw,night,a);{const wi=night*.9*(1-cur.gr*.3);for(const q of WINM)q.emissiveIntensity=wi}cloudMat.color.setHex(0xffffff).lerp(C4.set(0x555a62),cur.gr*.9).multiplyScalar(.25+.75*d);
 const nc=IS_TOUCH?Math.round(3+cur.cl*8):Math.round(6+cur.cl*22);clouds.forEach((c,i)=>{c.visible=i<nc;c.position.x+=c.userData.sp*dt;if(c.position.x>500)c.position.x=-300});
 const rm=inRoom(pl.x,pl.z);pLight.position.set(pl.x,py+2.2,pl.z);pLight.intensity=Math.max(night*(rm?1.1:.5),ug?.9:0);
 carLightsUpd(night);
 if(inCar&&night>.2){const c=inCar;hl.intensity=night*1.6;hl.position.set(c.x+Math.sin(c.h)*2,1,c.z+Math.cos(c.h)*2);hl.target.position.set(c.x+Math.sin(c.h)*15,0,c.z+Math.cos(c.h)*15)}else hl.intensity=0;
 const n=Math.floor(RN*cur.rain);rainMesh.visible=n>90&&!rm;
 if(rainMesh.visible){rainMesh.position.set(pl.x,py,pl.z);for(let i=0;i<n;i++){ry[i]-=38*dt;if(ry[i]<0)ry[i]+=40;const o=i*6;rp[o]=rx[i];rp[o+1]=ry[i];rp[o+2]=rz[i];rp[o+3]=rx[i]-.1;rp[o+4]=ry[i]+1.1;rp[o+5]=rz[i]}
  rainGeo.setDrawRange(0,n*2);rainGeo.attributes.position.needsUpdate=true}
 DOORS.forEach(d=>{if(d.shop&&d.open&&!isOpen(d.shop)&&Math.hypot(pl.x-d.x,pl.z-d.z)>3){d.open=false;d.col.on=true}});const hh=Math.floor(tod),mi=Math.floor((tod%1)*60);setTx($('clk'),(hh<10?'0':'')+hh+':'+(mi<10?'0':'')+mi+' '+(d<.3?'🌙 ':'')+T.i+' '+T.n)}
