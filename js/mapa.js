/* ===============================================================================================
   FICHA · mapa.js
   Qué hay:          el mapa del móvil (22.1) y las rutas en el mapa (22.2). Antes estaban en interaccion-mapa-clima.js.
   Tócalo si quieres: cambiar el mapa (también cómo se ve el barrio nuevo) o las rutas
   Se carga justo después de interaccion-mapa-clima.js.
   =============================================================================================== */
'use strict';
// =================================================================================================
// 22. MAPA
//     Minimapa, mapa grande y rutas hasta un destino.
// =================================================================================================

// ---------- 22.1 Minimapa ----------
// SC: píxeles por metro del mapa (1,5; con 2 la imagen del mundo ampliado ocuparía demasiada memoria en el móvil)
const SC=1.5,stat=document.createElement('canvas');stat.width=stat.height=MS*SC;
(function(){const g=stat.getContext('2d');const R=(a,b,w,c)=>{g.fillStyle=c;g.fillRect((a+MOFF)*SC,(b+MOFF)*SC,w*SC,w*SC)};g.fillStyle='#2e78b8';g.fillRect(0,0,MS*SC,MS*SC);for(let x=LAND0;x<LAND1;x+=4)for(let z=LAND0;z<LAND1;z+=4){if(isl(x+2,z+2)<-40)continue;const h=heightAt(x+2,z+2);if((h>-.3||!esMar(x+2,z+2))&&!(x>=-14&&x+4<=N*P&&z>=-14&&z+4<=N*P)){const k=Math.min(1,h/5);g.fillStyle=h>8?'rgb('+(100+h*.9|0)+','+(104+h*.8|0)+','+(98+h*.8|0)+')':h<=.4?(isl(x+2,z+2)<10?'#d8c690':'#4f7a45'):'rgb('+(79-k*22|0)+','+(122-k*18|0)+','+(69-k*20|0)+')';g.fillRect((x+MOFF)*SC,(z+MOFF)*SC,4*SC,4*SC)}}R(-14,-14,N*P+14,'#4a4a4e');g.lineJoin='round';for(const[w,c]of[[7,'#e8e8e8'],[5,'#55555c']]){g.strokeStyle=c;for(const po of HW.polys){g.lineWidth=(po.kind==='ring'?2*RWH+w-5:w)*SC;g.beginPath();po.forEach((p,i)=>{const X=(p[0]+MOFF)*SC,Z=(p[1]+MOFF)*SC;i?g.lineTo(X,Z):g.moveTo(X,Z)});g.stroke()}}
 g.fillStyle='#b9b6ad';for(let i=0;i<N;i++)for(let j=0;j<N;j++)g.fillRect((i*P+MOFF)*SC,(j*P+MOFF)*SC,40*SC,40*SC);
 BLD.forEach(b=>{g.fillStyle=typeof b[4]==='number'?'#'+('000000'+b[4].toString(16)).slice(-6):b[4];g.fillRect((b[0]+MOFF)*SC,(b[1]+MOFF)*SC,b[2]*SC,b[3]*SC)});g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;for(const rr of[50,95]){g.beginPath();g.arc((MX+MOFF)*SC,(MZ+MOFF)*SC,rr*SC,0,7);g.stroke()}g.fillStyle='#e03a30';g.beginPath();g.moveTo((MX+MOFF)*SC,(MZ+MOFF-9)*SC);g.lineTo((MX+MOFF-8)*SC,(MZ+MOFF+6)*SC);g.lineTo((MX+MOFF+8)*SC,(MZ+MOFF+6)*SC);g.fill();g.fillStyle='#fff';g.font='bold '+(11*SC)+'px sans-serif';g.textAlign='center';g.fillText('MONTAÑA',(MX+MOFF)*SC,(MZ+MOFF+22)*SC)})();
// ---------- mapa ampliado al oeste (barrio nuevo) ----------
// «stat» no se toca (las rutas lo usan para saber dónde hay agua). Lo que se VE es «mbg»: stat + la tierra nueva del oeste,
// la autopista, las calles curvas, la rotonda y los edificios del barrio. MX0 = borde oeste del mapa; MW = ancho del mapa en metros.
const MX0=Math.min(-MOFF,DB.x0-100),MW=MS-MOFF-MX0;
let mbg=null,mbgKey='';
function mapBg(){const B=window.BARRIO,key=B?'b':'-';if(mbg&&key===mbgKey)return mbg; // barrio-nuevo.js puede cargar más tarde: entonces se repinta
 mbgKey=key;mbg=document.createElement('canvas');mbg.width=Math.ceil(MW*SC);mbg.height=MS*SC;const g=mbg.getContext('2d');
 const X=x=>(x-MX0)*SC,Z=z=>(z+MOFF)*SC,rect=(x,z,w,d,c)=>{g.fillStyle=c;g.fillRect(X(x),Z(z),w*SC,d*SC)};
 const linea=(P,w,c)=>{g.strokeStyle=c;g.lineWidth=w*SC;g.beginPath();P.forEach((p,i)=>i?g.lineTo(X(p[0]),Z(p[1])):g.moveTo(X(p[0]),Z(p[1])));g.stroke()};
 g.fillStyle='#2e78b8';g.fillRect(0,0,mbg.width,mbg.height);g.drawImage(stat,X(-MOFF),0);
 // tierra al oeste de lo que dibuja «stat»
 for(let x=LAND0-4;x>MX0-4;x-=4)for(let z=LAND0;z<LAND1;z+=4){const h=heightAt(x+2,z+2);if(h>-.3)rect(x,z,4,4,h<=.4?'#4f7a45':'#47703f')}
 // autopista (solo la parte oeste: el resto ya está en «stat»)
 g.save();g.beginPath();g.rect(0,0,X(DB.x1),mbg.height);g.clip();g.lineJoin='round';
 for(const[w,c]of[[7,'#e8e8e8'],[5,'#55555c']])for(const po of HW.polys)linea(po,po.kind==='ring'?2*RWH+w-5:w,c); // el anillo se dibuja con su anchura real
 g.restore();
 // barrio: manzanas grises, calles de asfalto, rotonda y edificios (mismo estilo que el barrio principal)
 rect(DB.x0,DB.z0,DB.x1-DB.x0,DB.z1-DB.z0,'#b9b6ad'); // mismo gris de manzana que el barrio principal
 if(B){g.lineJoin='round';g.lineCap='round';for(const L of B.CALLES)linea(L.P,L.w,'#4a4a4e'); // asfalto del barrio principal, sin borde
  const R=B.ROT,disco=(r,c)=>{g.fillStyle=c;g.beginPath();g.arc(X(R.x),Z(R.z),r*SC,0,7);g.fill()};disco(R.r1,'#4a4a4e');disco(R.r0,'#4f7a45');disco(3,'#4aa3d8');
  const COL=['#c9a27a','#d8c7a0','#b5654a','#9aa7b0','#e0d6c2','#8f6f55','#c4b08a','#a9745a']; // colores fijos de edificios (como los del barrio principal)
  B.EDIFICIOS.forEach((e,i)=>rect(e.c[0]-6,e.c[1]-6,12,12,COL[i%COL.length]))}
 return mbg}
function setMap(){const s=big?Math.min(600,innerHeight-60,innerWidth-30):(IS_TOUCH?Math.min(110,Math.round(innerHeight*.3)):170);mm.width=mm.height=s;mm.style.width=mm.style.height=s+'px';if(big){mm.style.top='50%';mm.style.right='50%';mm.style.transform='translate(50%,-50%)'}else{mm.style.top='12px';mm.style.right='12px';mm.style.transform='none'}}
// zoom del mapa grande: rueda o +/- ; con zoom el mapa sigue al jugador ; arrastrar (si el ratón está libre) para desplazar ; 0 = restablecer
let mz=1,mox=0,moz=0,mdrag=null,mmoved=false;const MZMAX=20,MKP={};let mpT=0;
// desplazar el mapa grande con las flechas (velocidad proporcional al zoom: ~70% del ancho visible por segundo)
// desplazar el mapa con el mapa girado: el movimiento de pantalla (dx,dy) se pasa a ejes del mundo
function mapPan(dx,dy,k){const r=(NAVV&&NAVV.rot)||0,c=Math.cos(r),n=Math.sin(r);mox-=(dx*c+dy*n)/k;moz-=(-dx*n+dy*c)/k}
function mapPanStep(W){const now=performance.now(),dt=Math.min(.1,(now-mpT)/1000);mpT=now;if(!big||mz<=1)return;const dx=(MKP.ArrowRight?1:0)-(MKP.ArrowLeft?1:0),dz=(MKP.ArrowDown?1:0)-(MKP.ArrowUp?1:0);if(dx||dz){const sp=W*.7*dt,r=(NAVV&&NAVV.rot)||0,c=Math.cos(r),n=Math.sin(r);mox+=(dx*c+dz*n)*sp;moz+=(-dx*n+dz*c)*sp}}
addEventListener('keydown',e=>{if(!big||!started||dlgOpen||window.phDocked||e.code.indexOf('Arrow')!==0)return;MKP[e.code]=true;e.preventDefault()});
addEventListener('keyup',e=>{delete MKP[e.code]});
addEventListener('blur',()=>{for(const c in MKP)delete MKP[c]});
function toggleMap(){big=!big;if(big){mz=1;mox=moz=0}for(const c of['ArrowUp','ArrowDown','ArrowLeft','ArrowRight']){K[c]=false;delete MKP[c]}setMap()}
function mapZoom(f){if(!big)return;mz=clamp(mz*f,1,MZMAX);if(mz===1){mox=moz=0}}
mm.addEventListener('click',e=>{if(mmoved){mmoved=false;return}const ml=document.getElementById('phMapLayer');if(ml&&ml.style.display==='flex'){navPick(e);return}phoneMap()});
addEventListener('wheel',e=>{if(!big||!started||window.phDocked)return;e.preventDefault();mapZoom(e.deltaY<0?1.25:.8)},{passive:false});
addEventListener('keydown',e=>{if(!big||!started||dlgOpen||window.phDocked||e.repeat&&false)return;if(e.key==='+'||e.key==='='||e.code==='NumpadAdd'){mapZoom(1.25)}else if(e.key==='-'||e.code==='NumpadSubtract'){mapZoom(.8)}else if(e.key==='0'||e.code==='Numpad0'){mz=1;mox=moz=0}});
mm.addEventListener('mousedown',e=>{if(big&&e.button===0){mdrag={x:e.clientX,y:e.clientY};mmoved=false}});
addEventListener('mousemove',e=>{if(!mdrag||!big)return;const dx=e.clientX-mdrag.x,dy=e.clientY-mdrag.y;if(Math.abs(dx)+Math.abs(dy)>3)mmoved=true;if(!mmoved)return;const k=mm.width/(MW/mz);mapPan(dx,dy,k);mdrag.x=e.clientX;mdrag.y=e.clientY});
addEventListener('mouseup',()=>{mdrag=null});
// táctil: un dedo desliza el mapa, dos dedos (pellizco) lo amplían o reducen; un toque sin mover sigue eligiendo destino
(function(){let tp=null,pd=0,tmoved=false;const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 mm.addEventListener('touchstart',e=>{if(!big)return;if(e.touches.length===2){pd=dist(e.touches);tp=null;tmoved=true}else if(e.touches.length===1){tp={x:e.touches[0].clientX,y:e.touches[0].clientY};tmoved=false}},{passive:true});
 mm.addEventListener('touchmove',e=>{if(!big)return;e.preventDefault();
  if(e.touches.length===2){const d=dist(e.touches);if(pd>0)mapZoom(d/pd);pd=d;tmoved=true;return}
  if(e.touches.length!==1||!tp)return;const t=e.touches[0],dx=t.clientX-tp.x,dy=t.clientY-tp.y;
  if(!tmoved&&Math.abs(dx)+Math.abs(dy)<8)return;tmoved=true;
  if(mz>1){const r=mm.getBoundingClientRect(),f=mm.width/r.width,k=mm.width/(MW/mz);mapPan(dx*f,dy*f,k)}
  tp.x=t.clientX;tp.y=t.clientY},{passive:false});
 const end=e=>{if(e.touches.length===1){tp={x:e.touches[0].clientX,y:e.touches[0].clientY};pd=0;return}
  if(e.touches.length===0){if(tmoved&&e.cancelable)e.preventDefault();tp=null;pd=0;tmoved=false}};
 mm.addEventListener('touchend',end,{passive:false});mm.addEventListener('touchcancel',end,{passive:false});
})();
setMap();
// Botón del mapa del móvil: vista sencilla (stat) o satélite (mapa-satelite.js, se carga la primera vez). La elección se guarda en flags.mapSat
let mvImg=null,mvPct=-1,mvBtn=null;
function mvText(){if(!mvBtn)return;mvBtn.textContent=mvPct>=0?'🛰️ Cargando '+mvPct+' %':flags.mapSat?'🗺️ Vista sencilla':'🛰️ Vista satélite'}
function mvFail(){mvPct=-1;flags.mapSat=false;mvText();toast('No se ha podido cargar la vista satélite')}
function mvLoad(){if(mvImg||mvPct>=0)return;mvPct=0;mvText();
 const go=()=>{try{satBuild(c=>{mvImg=c;mvPct=-1;mvText()},n=>{mvPct=n;mvText()})}catch(e){console.error(e);mvFail()}};
 if(window.satBuild){go();return}
 const sc=document.createElement('script');sc.src='js/mapa-satelite.js';sc.onload=go;sc.onerror=()=>{sc.remove();mvFail()};document.head.appendChild(sc)}
function mvButton(){const h=document.getElementById('phMapLayer');if(!h)return;
 if(!mvBtn){mvBtn=document.createElement('button');mvBtn.style.cssText='position:absolute;right:10px;top:26px;z-index:7;background:rgba(10,20,31,.9);border:1px solid #ffffff66;border-radius:14px;color:#fff;font:600 12px system-ui;padding:7px 10px;cursor:pointer';
  mvBtn.onclick=e=>{e.stopPropagation();mvBtn.blur();flags.mapSat=!flags.mapSat;mvText();if(flags.mapSat)mvLoad()};h.appendChild(mvBtn);mvText()}
 if(flags.mapSat&&!mvImg)mvLoad()}
// nombre de tus propiedades al poner el cursor encima (solo mapa grande). mhov = posición del ratón sobre el mapa
let mhov=null;
mm.addEventListener('mousemove',e=>{mhov={x:e.clientX,y:e.clientY}});
mm.addEventListener('mouseleave',()=>{mhov=null});
mm.addEventListener('touchstart',()=>{mhov=null},{passive:true});
function mapHover(tf){const V=NAVV;if(!big||!mhov||mdrag||!V)return;
 const r=mm.getBoundingClientRect(),px=(mhov.x-r.left)*mm.width/r.width,py=(mhov.y-r.top)*mm.height/r.height;
 let txt='',bd=12*12;
 for(const h of HOUSES){if(!h.owned)continue;const q=tf(h.x,h.z),d=(q[0]-px)*(q[0]-px)+(q[1]-py)*(q[1]-py);if(d<bd){bd=d;txt=nomProp(nomTipo(h),h.id,h.local?'🏪':h.apt?'🏢':'🏠',(h.local?'Local':h.apt?'Piso':'Casa')+' en ('+h.x+', '+h.z+')')}}
 if(!txt){const c=Math.cos(V.rot),n=Math.sin(V.rot),u=px-V.s/2,v=py-V.sh/2,x=(u*c+v*n)/V.k+V.cx,z=(-u*n+v*c)/V.k+V.cz; // cursor en coordenadas del mundo
  const t=TERRENOS.find(t=>t.owned&&Math.abs(x-t.x)<=t.w/2&&Math.abs(z-t.z)<=t.d/2);if(t)txt=nomProp('t',t.id,'🟩','Terreno nº '+t.id)}
 if(!txt)return;
 ctx.save();ctx.font='bold 14px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 const w=ctx.measureText(txt).width+16,x=clamp(px-w/2,4,Math.max(4,V.s-w-4)),y=py>40?py-34:py+18;
 ctx.fillStyle='rgba(10,20,31,.92)';ctx.fillRect(x,y,w,24);ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.strokeRect(x,y,w,24);
 ctx.fillStyle='#fff';ctx.fillText(txt,x+w/2,y+13);ctx.restore()}
function drawMap(){const s=mm.width,sh=mm.height,W=big?MW/mz:90,Hz=W*sh/s,t=clamp((mz-1)/1.5,0,1);mapPanStep(W);let cx=big?MC+(pl.x-MC)*t+mox:pl.x,cz=big?MC+(pl.z-MC)*t+moz:pl.z;
 if(big){const gm=mz<1.05?1:0,lo=MX0+gm*W/2,hi=MC+MS/2-gm*W/2;cx=clamp(cx,lo,hi);{const loz=MC-MS/2+gm*Hz/2,hiz=MC+MS/2-gm*Hz/2;cz=loz>hiz?MC:clamp(cz,loz,hiz)}if(mz>1){mox=cx-(MC+(pl.x-MC)*t);moz=cz-(MC+(pl.z-MC)*t)}}
 const k=s/W;NAVV={cx,cz,k,s,sh};
 if(big)mvButton();
 const sat=big&&flags.mapSat&&mvImg,bg=sat||mapBg(),ox=sat?MOFF:-MX0; // ox: dónde cae x=0 en la imagen
 // El mapa (que vive en el móvil) gira para que «delante» (hacia donde mira la cámara/coche) quede arriba. Con la vista completa (zoom 1, botón ⟲) vuelve al norte arriba.
 const rot=(big&&mz<1.05)?0:yaw-Math.PI,cr=Math.cos(rot),sr=Math.sin(rot);NAVV.rot=rot;
 ctx.fillStyle=sat?sat.sea:'#2e78b8';ctx.fillRect(0,0,s,sh); // mar: lo que queda fuera del mapa (esquinas al girar, bordes) se ve como mar, no como un borde
 if(rot){const R=Math.hypot(s,sh)/2,r=R/k;ctx.save();ctx.translate(s/2,sh/2);ctx.rotate(rot);ctx.drawImage(bg,(cx-r+ox)*SC,(cz-r+MOFF)*SC,2*r*SC,2*r*SC,-R,-R,2*R,2*R);ctx.restore()}
 else ctx.drawImage(bg,(cx-W/2+ox)*SC,(cz-Hz/2+MOFF)*SC,W*SC,Hz*SC,0,0,s,sh);
 const tf=rot?(x,z)=>{const u=(x-cx)*k,v=(z-cz)*k;return[u*cr-v*sr+s/2,u*sr+v*cr+sh/2]}:(x,z)=>[(x-cx)*k+s/2,(z-cz)*k+sh/2],ob=objective()[1];
 ctx.font='bold '+(big?15:11)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 PLACES.forEach(p=>{const q=tf(p.x,p.z);if(q[0]<-10||q[1]<-10||q[0]>s+10||q[1]>sh+10)return;
  if(p.key===ob){ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.arc(q[0],q[1],big?15:11,0,7);ctx.stroke()}
  ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(q[0],q[1],big?11:8,0,7);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(p.l,q[0],q[1]+1)});
 STOPS.forEach(p=>{const q=tf(p.x,p.z);if(q[0]<-10||q[1]<-10||q[0]>s+10||q[1]>sh+10)return;const w=big?8:6;ctx.fillStyle=p.route.hex;ctx.fillRect(q[0]-w/2,q[1]-w/2,w,w);ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.strokeRect(q[0]-w/2,q[1]-w/2,w,w)});
 ctx.save();ctx.font='bold '+(big?11:9)+'px sans-serif';METRO.forEach(m=>{const q=tf(m.x,m.z);if(q[0]<-10||q[1]<-10||q[0]>s+10||q[1]>sh+10)return;const w=big?16:12;ctx.fillStyle='#fff';ctx.fillRect(q[0]-w/2-1.5,q[1]-w/2-1.5,w+3,w+3);ctx.fillStyle='#c62828';ctx.fillRect(q[0]-w/2,q[1]-w/2,w,w);ctx.fillStyle='#fff';ctx.fillText('M',q[0],q[1]+1)});ctx.restore();
 BUSES.forEach(b=>{const q=tf(b.x,b.z);if(q[0]<-10||q[1]<-10||q[0]>s+10||q[1]>sh+10)return;ctx.fillStyle=b.route.hex;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(q[0],q[1],big?7:5,0,7);ctx.fill();ctx.stroke()});
 PLANES.forEach(p=>{const q=tf(p.x,p.z);if(q[0]<-10||q[1]<-10||q[0]>s+10||q[1]>sh+10)return;ctx.fillStyle='#1f5fa8';ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(q[0],q[1],big?9:6,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.fillText('✈',q[0],q[1]+1)});
 HOUSES.filter(h=>h.owned).forEach(h=>{const q=tf(h.x,h.z);ctx.fillStyle=h.local?'#fc0':'#2c2';ctx.fillRect(q[0]-4,q[1]-4,8,8)});
// terrenos de la isla principal (contorno blanco; el número solo en el mapa grande)
 ctx.save();ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=big?2:1;ctx.font='bold '+(big?13:9)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 TERRENOS.forEach(t=>{const q=tf(t.x,t.z),w=t.w*k,h=t.d*k;const M=Math.max(w,h);if(q[0]<-M||q[1]<-M||q[0]>s+M||q[1]>sh+M)return;ctx.fillStyle=t.owned?'rgba(44,200,44,.55)':t.rem?'rgba(230,140,40,.55)':'rgba(255,255,255,.22)';ctx.save();ctx.translate(q[0],q[1]);ctx.rotate(rot);ctx.fillRect(-w/2,-h/2,w,h);ctx.strokeRect(-w/2,-h/2,w,h);ctx.restore();if(big||w>14){ctx.fillStyle='#fff';ctx.fillText(String(t.id),q[0],q[1]+1)}});ctx.restore();
 // otros jugadores (multijugador): flecha del color de su personaje, con el nombre en el mapa grande
 if(typeof MP!=='undefined'&&MP.players&&MP.players.size){ctx.save();for(const [pid,rp] of MP.players){const pos=rp.mesh.position,q=tf(pos.x,pos.z);if(q[0]<-14||q[1]<-14||q[0]>s+14||q[1]>sh+14)continue;
  const hue=(Math.abs(String(pid).split('').reduce((a,c)=>a+c.charCodeAt(0),0))*47)%360,r=big?1.15:.9;
  ctx.save();ctx.translate(q[0],q[1]);ctx.rotate(Math.PI-(rp.yaw||0)+rot);ctx.fillStyle='hsl('+hue+',70%,55%)';ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-9*r);ctx.lineTo(6*r,7*r);ctx.lineTo(-6*r,7*r);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();
  if(big&&rp.name){ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.75)';ctx.fillStyle='#fff';ctx.strokeText(rp.name,q[0],q[1]-14);ctx.fillText(rp.name,q[0],q[1]-14)}}ctx.restore()}
 navDraw(tf);jobMap(tf);const q=tf(pl.x,pl.z);ctx.save();ctx.translate(q[0],q[1]);ctx.rotate(Math.PI-yaw+rot);ctx.fillStyle='#ff3';ctx.strokeStyle='#000';ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(6,7);ctx.lineTo(-6,7);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 if(rot){const R=Math.min(s,sh)/2-10,nx=s/2+Math.sin(rot)*R,ny=sh/2-Math.cos(rot)*R;ctx.save();ctx.fillStyle='#d32f2f';ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.arc(nx,ny,8,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('N',nx,ny+.5);ctx.restore()}
 if(big){ctx.font='bold 13px sans-serif';ctx.textAlign='left';ctx.textBaseline='alphabetic';const tx='Zoom ×'+mz.toFixed(1);ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(6,sh-26,ctx.measureText(tx).width+12,20);ctx.fillStyle='#fff';ctx.fillText(tx,12,sh-12);mapHover(tf)}}

// ---------- 22.2 Rutas en el mapa (tipo Google Maps) ----------
// Toca un sitio del mapa del móvil: calcula la ruta más corta por carretera (A* sobre una cuadrícula de calles + autopista).
// Si el destino está al otro lado del mar, deja elegir entre avión/helicóptero (vía aeropuerto) o barco (vía puerto).
let NAVV=null;
const NAVC={cs:3,W:0,road:null,walk:null,water:null,sea:null},NAV={dest:null,org:null,routes:null,sel:null,mode:'drive'};
const NAVSP={walk:5,drive:16,fly:45,sail:12},NAVOV={walk:0,drive:0,fly:25,sail:10};
(function(){const st=document.createElement('style');st.textContent='#navPanel{display:none;position:absolute;left:8px;right:56px;bottom:20px;max-height:46%;overflow:auto;z-index:6;background:rgba(10,20,31,.94);border:1px solid #ffffff44;border-radius:12px;padding:8px 10px;font:12px/1.35 system-ui;color:#fff;text-align:left}#navPanel .nvH{display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:13px}#navPanel .nvX{border:0;background:#ffffff22;color:#fff;border-radius:50%;width:22px;height:22px;cursor:pointer;flex:none}#navPanel .nvM{display:flex;gap:6px;margin:6px 0 2px}#navPanel .nvM button{flex:1;border:2px solid transparent;border-radius:10px;background:#ffffff1f;color:#fff;font:600 12px system-ui;padding:5px 4px;cursor:pointer}#navPanel .nvM button.on{border-color:#4aa3ff;background:#1a73e855}#navPanel .nvQ{margin:6px 0 4px;color:#ffd966}#navPanel .nvB{display:flex;gap:6px}#navPanel .nvB button{flex:1;border:2px solid transparent;border-radius:10px;background:#ffffff1f;color:#fff;font:600 12px system-ui;padding:6px 4px;cursor:pointer}#navPanel .nvB button.on{border-color:#4aa3ff;background:#1a73e855}#navPanel .nvB small{display:block;font-weight:400;opacity:.85}#navPanel .nvT{margin:6px 0 2px;color:#9fe3a8}#navPanel ol{margin:0;padding-left:0;list-style:none}#navPanel li{margin:2px 0}#navPanel li small{opacity:.7}#navPanel .nvR{margin-top:6px;border:0;border-radius:8px;background:#2f7fe0;color:#fff;font:600 12px system-ui;padding:5px 9px;cursor:pointer}';document.head.appendChild(st)})();
function navInit(){
 if(NAVC.road)return;
 const cs=NAVC.cs,W=Math.ceil((LAND1-LAND0)/cs),n=W*W;NAVC.W=W;
 // carreteras: calles del barrio (todo menos las manzanas) + autopista, rampas y camino de la montaña
 const c=document.createElement('canvas');c.width=c.height=W;const g=c.getContext('2d'),X=v=>(v-LAND0)/cs;
 g.fillStyle='#fff';g.strokeStyle='#fff';g.lineJoin='round';g.lineCap='round';
 g.fillRect(X(-14),X(-14),(N*P+14)/cs,(N*P+14)/cs);
 for(let i=0;i<N;i++)for(let j=0;j<N;j++)g.clearRect(X(i*P),X(j*P),40/cs,40/cs);
 // isla: calles de las manzanas (asfalto 54 m con manzanas de 40 m), caminos de arena y muelle; solo se camina
 for(const b of BLD){if(b[1]<600||typeof b[4]!=='string')continue;const h=b[4];if(h==='#3d3d40'||h==='#cdb98a'||h==='#8a6a45'){const w=Math.max(b[2],7),d=Math.max(b[3],7);g.fillRect(X(b[0]+b[2]/2-w/2),X(b[1]+b[3]/2-d/2),w/cs,d/cs)}}
 for(const b of BLD){if(b[1]>=600&&b[4]==='#b9b6ad')g.clearRect(X(b[0]),X(b[1]),b[2]/cs,b[3]/cs)}
 g.lineWidth=10/cs;
 for(const po of HW.polys){g.beginPath();po.forEach((p,i)=>{const a=X(p[0]),b=X(p[1]);i?g.lineTo(a,b):g.moveTo(a,b)});g.stroke()}
 const ring=HW.polys[0],conn=(x,z)=>{let b=ring[0],bd=1e9;for(const p of ring){const d=Math.hypot(p[0]-x,p[1]-z);if(d<bd){bd=d;b=p}}g.beginPath();g.moveTo(X(b[0]),X(b[1]));g.lineTo(X(x),X(z));g.stroke()};
 conn(101,332);conn(343,341); // accesos al aeropuerto y al puerto
 const d=g.getImageData(0,0,W,W).data,m=new Uint8Array(n);for(let i=0;i<n;i++)m[i]=d[i*4+3]>127?1:0;
 NAVC.walk=Uint8Array.from(m); // a pie: todas las calles (barrio, autopista e isla)
 const lab=new Int32Array(n),q=new Int32Array(n);let best=0,bl=0,L=0;
 for(let s0=0;s0<n;s0++){if(!m[s0]||lab[s0])continue;L++;let h=0,t=0;q[t++]=s0;lab[s0]=L;
  while(h<t){const i=q[h++],x=i%W,z=(i/W)|0;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const a=x+dx,b=z+dz;if(a<0||b<0||a>=W||b>=W)continue;const j=b*W+a;if(m[j]&&!lab[j]){lab[j]=L;q[t++]=j}}}
  if(t>best){best=t;bl=L}}
 for(let i=0;i<n;i++)m[i]=lab[i]===bl?1:0;NAVC.road=m;
 // mar: se lee del mapa estático (azul = agua); para navegar se aleja un poco de la costa
 const c2=document.createElement('canvas');c2.width=c2.height=W;const g2=c2.getContext('2d');g2.imageSmoothingEnabled=false;
 g2.drawImage(stat,(LAND0+MOFF)*SC,(LAND0+MOFF)*SC,W*cs*SC,W*cs*SC,0,0,W,W);
 const e=g2.getImageData(0,0,W,W).data,wt=new Uint8Array(n);
 for(let i=0;i<n;i++)wt[i]=(Math.abs(e[i*4]-46)+Math.abs(e[i*4+1]-120)+Math.abs(e[i*4+2]-184)<24)?1:0;
 NAVC.water=wt;const se=new Uint8Array(n);
 for(let z=1;z<W-1;z++)for(let x=1;x<W-1;x++){let ok=1;for(let dz=-1;dz<=1&&ok;dz++)for(let dx=-1;dx<=1;dx++)if(!wt[(z+dz)*W+x+dx]){ok=0;break}se[z*W+x]=ok}
 NAVC.sea=se}
function navSnap(m,x,z,R){const W=NAVC.W,cs=NAVC.cs,cx=Math.floor((x-LAND0)/cs),cz=Math.floor((z-LAND0)/cs);let bi=-1,bd=1e9;for(let dz=-R;dz<=R;dz++)for(let dx=-R;dx<=R;dx++){const a=cx+dx,b=cz+dz;if(a<0||b<0||a>=W||b>=W)continue;const d=dx*dx+dz*dz;if(d<bd&&m[b*W+a]){bd=d;bi=b*W+a}}return bi}
const navXZ=i=>{const W=NAVC.W,cs=NAVC.cs;return[(i%W+.5)*cs+LAND0,((i/W)|0)*cs+cs/2+LAND0]};
function navAStar(m,s,t){
 const W=NAVC.W,n=W*W,g=new Float32Array(n).fill(1e9),par=new Int32Array(n).fill(-1),cl=new Uint8Array(n),hf=[],hi=[];
 const hpush=(f,i)=>{let k=hf.length;hf.push(f);hi.push(i);while(k>0){const p=(k-1)>>1;if(hf[p]<=f)break;hf[k]=hf[p];hi[k]=hi[p];k=p}hf[k]=f;hi[k]=i};
 const hpop=()=>{const ri=hi[0],lf=hf.pop(),li=hi.pop(),len=hf.length;if(len){let k=0;for(;;){let c=2*k+1;if(c>=len)break;if(c+1<len&&hf[c+1]<hf[c])c++;if(hf[c]>=lf)break;hf[k]=hf[c];hi[k]=hi[c];k=c}hf[k]=lf;hi[k]=li}return ri};
 const tx=t%W,tz=(t/W)|0,hh=(x,z)=>{const dx=Math.abs(x-tx),dz=Math.abs(z-tz);return dx+dz-.5858*Math.min(dx,dz)};
 g[s]=0;hpush(hh(s%W,(s/W)|0),s);
 while(hf.length){const i=hpop();if(cl[i])continue;cl[i]=1;if(i===t)break;const x=i%W,z=(i/W)|0;
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const a=x+dx,b=z+dz;if(a<0||b<0||a>=W||b>=W)continue;const j=b*W+a;if(!m[j]||cl[j])continue;
   if(dx&&dz&&(!m[z*W+a]||!m[b*W+x]))continue;
   const c=g[i]+(dx&&dz?1.4142:1);if(c<g[j]){g[j]=c;par[j]=i;hpush(c+hh(a,b),j)}}}
 if(par[t]<0&&s!==t)return null;
 const p=[];for(let i=t;i!==-1;i=par[i])p.push(i);return p.reverse()}
function navSimp(p,eps){if(p.length<3)return p;const keep=new Uint8Array(p.length);keep[0]=keep[p.length-1]=1;const st=[[0,p.length-1]];
 while(st.length){const[a,b]=st.pop();let md=0,mi=-1;const ax=p[a][0],az=p[a][1],dx=p[b][0]-ax,dz=p[b][1]-az,l2=dx*dx+dz*dz||1;
  for(let i=a+1;i<b;i++){const t=clamp(((p[i][0]-ax)*dx+(p[i][1]-az)*dz)/l2,0,1),d=Math.hypot(p[i][0]-ax-dx*t,p[i][1]-az-dz*t);if(d>md){md=d;mi=i}}
  if(md>eps){keep[mi]=1;st.push([a,mi],[mi,b])}}
 return p.filter((_,i)=>keep[i])}
const navLen=p=>{let s=0;for(let i=1;i<p.length;i++)s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return s},
 navLeg=(m,pts,txt)=>({m,pts,len:navLen(pts),txt});
function navMid(p){const h=navLen(p)/2;let s=0;for(let i=1;i<p.length;i++){const l=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(s+l>=h){const u=(h-s)/(l||1);return[p[i-1][0]+(p[i][0]-p[i-1][0])*u,p[i-1][1]+(p[i][1]-p[i-1][1])*u]}s+=l}return p[p.length-1]}
function navDrive(a,b,lab){
 const mk=NAVC.road,s=navSnap(mk,a[0],a[1],60),t=navSnap(mk,b[0],b[1],60),direct=[navLeg('walk',[a,b],'Ve a pie hasta '+lab+' (sin carretera)')];
 if(s<0||t<0||s===t)return direct;
 const path=navAStar(mk,s,t);if(!path)return direct;
 const sp=navXZ(s),tp=navXZ(t),L=[];
 if(Math.hypot(a[0]-sp[0],a[1]-sp[1])>10)L.push(navLeg('walk',[a,sp],'Ve a la calle'));
 L.push(navLeg('drive',navSimp(path.map(navXZ),2.5),'Conduce hasta '+lab));
 if(Math.hypot(b[0]-tp[0],b[1]-tp[1])>10)L.push(navLeg('walk',[tp,b],'Camina hasta '+lab));
 return L}
function navWalk(a,b,lab){
 const mk=NAVC.walk,s=navSnap(mk,a[0],a[1],30),t=navSnap(mk,b[0],b[1],30),direct=[navLeg('walk',[a,b],'Camina hasta '+lab)];
 if(s<0||t<0||s===t)return direct;
 const path=navAStar(mk,s,t);if(!path)return direct;
 return[navLeg('walk',navSimp([a].concat(path.map(navXZ),[b]),2.5),'Camina por las calles hasta '+lab)]}
function navSail(A,B,lab){
 const mk=NAVC.sea,s=navSnap(mk,A[0],A[1],40),t=navSnap(mk,B[0],B[1],40),direct=[navLeg('sail',[A,B],'Navega hasta '+lab)];
 if(s<0||t<0)return direct;const path=navAStar(mk,s,t);if(!path)return direct;
 return[navLeg('sail',navSimp([A].concat(path.map(navXZ),[B]),4),'Navega hasta '+lab)]}
const navReg=(x,z)=>z>600?'isl':'main',
 navNode=(r,k)=>{if(r==='main')return k==='air'?[101,332]:[343,341];const d=ISLDOCK||{x:ISL.x,z:ISL.z};return k==='air'?[290,1103]:[d.x,d.z]};
function navWater(x,z){navInit();const W=NAVC.W,cs=NAVC.cs,a=Math.floor((x-LAND0)/cs),b=Math.floor((z-LAND0)/cs);if(a<0||b<0||a>=W||b>=W)return true;return !!NAVC.water[b*W+a]}
function navPlan(dest){
 navInit();const o=[pl.x,pl.z],d=[dest.x,dest.z],ro=navReg(o[0],o[1]),rd=navReg(d[0],d[1]),old=NAV.sel;
 NAV.dest=dest;NAV.org=o;NAV.sel=null;
 const acc=(r,a,b,lab)=>r==='main'&&NAV.mode==='drive'?navDrive(a,b,lab):navWalk(a,b,lab),
  nm={main:{air:'el aeropuerto',sea:'el puerto'},isl:{air:'el aeródromo de la isla',sea:'el muelle del pueblo pesquero'}};
 if(ro===rd){NAV.routes={land:acc(ro,o,d,dest.name)};NAV.sel='land'}
 else{const mk=k=>{const A=navNode(ro,k),B=navNode(rd,k);return[...acc(ro,o,A,nm[ro][k]),...(k==='air'?[navLeg('fly',[A,B],'Vuela hasta '+nm[rd][k])]:navSail(A,B,nm[rd][k])),...acc(rd,B,d,dest.name)]};
  NAV.routes={air:mk('air'),sea:mk('sea')};if(old&&NAV.routes[old])NAV.sel=old}
 navPanelUpd()}
const navFmtD=m=>m<1000?Math.max(5,Math.round(m/5)*5)+' m':(m/1000).toFixed(1)+' km',navFmtT=s=>s<90?Math.max(5,Math.round(s/5)*5)+' s':Math.round(s/60)+' min',
 navTot=L=>{let m=0,s=0;L.forEach(l=>{m+=l.len;s+=l.len/NAVSP[l.m]+NAVOV[l.m]});return{m,s}};
function navPanelEl(){let e=document.getElementById('navPanel');if(e)return e;const h=document.getElementById('phMapLayer');if(!h)return null;e=document.createElement('div');e.id='navPanel';h.appendChild(e);return e}
function navPanelUpd(){const e=navPanelEl();if(!e)return;if(!NAV.dest){e.style.display='none';return}
 const R=NAV.routes,IC={walk:'🚶',drive:'🚗',fly:'✈️',sail:'⛵'};
 let h='<div class="nvH"><b>📍 '+NAV.dest.name+'</b><button class="nvX" title="Quitar ruta" onclick="navClear()">✕</button></div>';
 h+='<div class="nvM"><button class="'+(NAV.mode==='drive'?'on':'')+'" onclick="navMode(\'drive\')">🚗 En coche</button><button class="'+(NAV.mode==='walk'?'on':'')+'" onclick="navMode(\'walk\')">🚶 A pie</button></div>';
 if(R&&!R.land){h+='<div class="nvQ">El destino está al otro lado del mar. ¿Cómo quieres ir?</div><div class="nvB">';
  [['air','✈️ Avión / helicóptero'],['sea','⛵ Barco']].forEach(([k,t])=>{const T=navTot(R[k]);h+='<button class="'+(NAV.sel===k?'on':'')+'" onclick="navSel(\''+k+'\')">'+t+'<small>'+navFmtD(T.m)+' · ~'+navFmtT(T.s)+'</small></button>'});h+='</div>'}
 const S=R&&R[NAV.sel];
 if(S){const T=navTot(S);h+='<div class="nvT">Total: '+navFmtD(T.m)+' · ~'+navFmtT(T.s)+'</div><ol>'+S.map(l=>'<li>'+IC[l.m]+' '+l.txt+' <small>('+navFmtD(l.len)+')</small></li>').join('')+'</ol><button class="nvR" onclick="navRe()">↻ Recalcular desde mi posición</button>'}
 e.innerHTML=h;e.style.display='block'}
function navMode(m){if(NAV.mode===m)return;NAV.mode=m;if(NAV.dest)navPlan(NAV.dest);else navPanelUpd()}
function navSel(k){NAV.sel=k;navPanelUpd()}
function navClear(){NAV.dest=null;NAV.routes=null;NAV.sel=null;navPanelUpd()}
function navRe(){if(NAV.dest)navPlan(NAV.dest)}
function navPlaceName(p){return({airport:'el Aeropuerto',port:'el Puerto',gas:'Gasolinera',park:'Parking',airstrip:'el aeródromo de la isla'})[p.key]||(SHOPS[p.key]&&SHOPS[p.key].n)||'el destino'}
function navPick(e){const V=NAVV;if(!V)return;
 const r=mm.getBoundingClientRect(),px=(e.clientX-r.left)*mm.width/r.width,py=(e.clientY-r.top)*mm.height/r.height;
 const ro=V.rot||0,rc=Math.cos(ro),rs=Math.sin(ro),u=px-V.s/2,v=py-V.sh/2;
 let x=(u*rc+v*rs)/V.k+V.cx,z=(-u*rs+v*rc)/V.k+V.cz,name='el punto elegido',bd=18*18;
 for(const p of PLACES){const a=(p.x-V.cx)*V.k,b=(p.z-V.cz)*V.k,qx=a*rc-b*rs+V.s/2,qy=a*rs+b*rc+V.sh/2,d=(qx-px)*(qx-px)+(qy-py)*(qy-py);if(d<bd){bd=d;x=p.x;z=p.z;name=navPlaceName(p)}}
 if(x<DB.x1&&x>MX0&&z>DB.z0&&z<DB.z1){toast('Las rutas todavía no llegan al barrio nuevo');return}
 if(name==='el punto elegido'&&navWater(x,z)){toast('Eso es mar: toca un punto en tierra');return}
 navPlan({x,z,name})}
function navDraw(tf){
 if(!NAV.dest)return;const R=NAV.routes,sets=!R?[]:NAV.sel?[[R[NAV.sel],1]]:Object.values(R).map(L=>[L,.45]);
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 for(const[L,al]of sets)for(const l of L){if(l.pts.length<2)continue;ctx.globalAlpha=al;
  ctx.beginPath();l.pts.forEach((p,i)=>{const q=tf(p[0],p[1]);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});
  if(l.m==='drive'){ctx.setLineDash([]);ctx.strokeStyle='#fff';ctx.lineWidth=9;ctx.stroke();ctx.strokeStyle='#1a73e8';ctx.lineWidth=5.5;ctx.stroke()}
  else{ctx.setLineDash(l.m==='walk'?[2,6]:[10,7]);ctx.strokeStyle='rgba(0,0,0,.55)';ctx.lineWidth=5.5;ctx.stroke();ctx.strokeStyle=l.m==='walk'?'#fff':l.m==='fly'?'#c58bff':'#37e6e6';ctx.lineWidth=3.4;ctx.stroke()}
  if(l.m==='fly'||l.m==='sail'){const a=navMid(l.pts),q=tf(a[0],a[1]);ctx.setLineDash([]);ctx.font='20px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(l.m==='fly'?'✈️':'⛵',q[0],q[1])}}
 ctx.restore();
 const q=tf(NAV.dest.x,NAV.dest.z);ctx.save();ctx.font='26px sans-serif';ctx.textAlign='center';ctx.textBaseline='bottom';ctx.fillText('📍',q[0],q[1]+5);ctx.restore()}
