/* ===============================================================================================
   FICHA · estacion-autobuses.js
   Qué hay:          Estación de autobuses (fase 1: solo el edificio), en la tierra nueva al norte de la ciudad, al final de la salida norte de la autopista:
                     calle de acceso, calle delante, explanada, vestíbulo con ventanas transparentes, puertas correderas de cristal e interior (taquilla, panel de salidas, sala de espera y cafetería), torre del reloj,
                     6 andenes con marquesina y el carril de entrada y salida de autobuses.
   Tócalo si quieres: cambiar el edificio de la estación de autobuses, sus muebles o sus andenes
   Ojo:              Se carga justo después de isla-grande-metro.js. No crea casas (HOUSES) ni usa rnd()/pick(): no cambia el mapa ni las partidas.
                     Las líneas, los billetes y el panel que funciona son la fase 2.
   Este fichero se carga en el orden de la lista de <script> de index.html y comparte variables con todos los demás.
   =============================================================================================== */
'use strict';
// =================================================================================================
// 35. ESTACIÓN DE AUTOBUSES
// =================================================================================================
// EB: medidas (m). Calle delante (E-O) en z 100..110 al norte de la ciudad (z negativo = norte), vestíbulo detrás de la explanada y los andenes detrás del vestíbulo.
const EB={cx:142,w:62,d:14,H:7,zf:-126,          // vestíbulo: centro x, ancho, fondo, alto y z de la fachada (mira al sur, hacia la calle)
 calle:{x0:95,x1:235,z0:-110,z1:-100},          // calle delante de la estación
 acceso:{x0:150,x1:160,z0:-100,z1:-72},         // une la calle con el final de la salida norte de la autopista (155,-72)
 expl:{x0:103,x1:205,z0:-126,z1:-110},          // explanada (acera)
 patio:{x0:110,x1:205,z0:-165,z1:-140},         // patio de andenes (asfalto)
 carril:{x0:205,x1:225,z0:-165,z1:-104},        // entrada y salida de autobuses (lado este)
 and:{x0:114,paso:11.5,w:3,z0:-163,z1:-142,n:6}, // andenes: x del primero, separación, ancho, z de principio a fin y cuántos
 col:{pared:0xe8e0ce,azul:0x1d6fd6,rojo:0xd64a3c,cristal:0x7fb7d6,acera:0xb9b6ad,asfalto:0x4a4a4e,poste:0x464b52}};
(function(){
 const C=EB.col,zc=EB.zf-EB.d/2,x0=EB.cx-EB.w/2,x1=EB.cx+EB.w/2,
  R=(r,y,h,c,nombre)=>{box((r.x0+r.x1)/2,y,(r.z0+r.z1)/2,r.x1-r.x0,h,r.z1-r.z0,c,false);if(nombre)BLD.push([r.x0,r.z0,r.x1-r.x0,r.z1-r.z0,nombre])},
  // cartel de texto (lienzo con textura) que mira al sur (+z) o hacia donde diga ry
  cartel=(t,x,y,z,w,h,bg,fg,ry)=>{const c=document.createElement('canvas');c.width=512;c.height=Math.max(32,Math.round(512*h/w));const g=c.getContext('2d');
   g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.fillStyle=fg;let fs=Math.round(c.height*.62);g.font='bold '+fs+'px sans-serif';
   while(fs>10&&g.measureText(t).width>c.width*.9){fs-=2;g.font='bold '+fs+'px sans-serif'}g.textAlign='center';g.textBaseline='middle';g.fillText(t,c.width/2,c.height/2+2);
   const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(x,y,z);m.rotation.y=ry||0;scene.add(m);return m},
  banco=(x,z,giro)=>{const a=giro?.5:1.8,b=giro?1.8:.5;IA(box(x,G,z,a,.45,b,0x8b5a2b,true),'sit')};

 // ---------- calles, explanada, patio y carril ----------
 R(EB.acceso,-.2,.3,0x3d3d40,'#3d3d40');R(EB.calle,-.2,.3,0x3d3d40,'#3d3d40');
 for(let x=EB.calle.x0+3;x<EB.calle.x1-3;x+=7)box(x,.1,(EB.calle.z0+EB.calle.z1)/2,3.5,.02,.25,0xe8e8e8,false); // línea discontinua
 for(let z=EB.acceso.z0+3;z<EB.acceso.z1-3;z+=7)box((EB.acceso.x0+EB.acceso.x1)/2,.1,z,.25,.02,3.5,0xe8e8e8,false);
 R(EB.expl,0,G,C.acera,'#b9b6ad');
 R(EB.patio,-.2,.3,C.asfalto,'#4a4a4e');R(EB.carril,-.2,.3,C.asfalto,'#4a4a4e');
 for(let z=EB.carril.z0+4;z<EB.carril.z1-4;z+=7)box((EB.carril.x0+EB.carril.x1)/2,.1,z,.25,.02,3.5,0xe8e8e8,false);

 // ---------- vestíbulo: paredes con ventanas de cristal transparente y dos entradas con puerta corredera de cristal ----------
 // (delante, en el centro; detrás, hacia los andenes, en EB.cx+10). Las paredes se hacen a trozos alrededor de los huecos.
 const PT=.3,PH=3.4,HT=EB.H+G,VID=new THREE.MeshLambertMaterial({color:0xa8d4ec,transparent:true,opacity:.28,depthWrite:false}),
  // pared a lo largo de x (en z) o de z (en x) con huecos [a,b,y0,y1]: donde hay hueco pone solo el trozo de abajo y el de arriba
  paredH=(eje,fijo,a0,a1,huecos)=>{const cortes=[a0,a1];huecos.forEach(h=>cortes.push(h[0],h[1]));cortes.sort((p,q)=>p-q);
   const pon=(a,b,y0,y1)=>{if(b-a<.05||y1-y0<.05)return;const m=(a+b)/2;if(eje==='x')box(m,y0,fijo,b-a,y1-y0,PT,C.pared,true);else box(fijo,y0,m,PT,y1-y0,b-a,C.pared,true)};
   for(let i=0;i<cortes.length-1;i++){const a=cortes[i],b=cortes[i+1],h=huecos.find(q=>a>=q[0]-1e-6&&b<=q[1]+1e-6);if(h){pon(a,b,0,h[2]);pon(a,b,h[3],HT)}else pon(a,b,0,HT)}},
  // cristal transparente en un hueco (tiene colisión: no se puede atravesar) con un travesaño oscuro
  cristal=(eje,fijo,a,b,y0,y1)=>{const m=(a+b)/2,L=b-a;if(eje==='x'){box(m,y0,fijo,L,y1-y0,.06,VID,true);box(m,(y0+y1)/2,fijo,L,.1,.08,0x3a4550,false)}
   else{box(fijo,y0,m,.06,y1-y0,L,VID,true);box(fijo,(y0+y1)/2,m,.08,.1,L,0x3a4550,false)}},
  vf=[],vl=[],zF=EB.zf-PT/2,zB=EB.zf-EB.d+PT/2;
 for(let x=x0+3;x<=x1-3;x+=4){if(Math.abs(x-EB.cx)<4)continue;vf.push([x-1.8,x+1.8,G+.7,G+6.3])}
 for(let z=zc-4;z<=zc+4;z+=4)vl.push([z-1.3,z+1.3,G+2,G+5.5]);
 box(EB.cx,0,zc,EB.w,G+.03,EB.d,0xd8d2c4,false);                     // suelo
 paredH('x',zF,x0,x1,vf.concat([[EB.cx-2,EB.cx+2,0,G+PH]]));            // fachada (sur)
 paredH('x',zB,x0,x1,[[EB.cx+8,EB.cx+12,0,G+PH]]);                      // pared del fondo (norte)
 for(const x of[x0+PT/2,x1-PT/2])paredH('z',x,EB.zf-EB.d+PT,EB.zf-PT,vl);  // lados (oeste y este)
 vf.forEach(h=>cristal('x',zF,h[0],h[1],h[2],h[3]));vl.forEach(h=>{cristal('z',x0+PT/2,h[0],h[1],h[2],h[3]);cristal('z',x1-PT/2,h[0],h[1],h[2],h[3])});
 BLD.push([x0,EB.zf-EB.d,EB.w,EB.d,'#e8e0ce']);
 box(EB.cx,G+EB.H,zc,EB.w+1.2,.5,EB.d+1.2,C.azul,false);            // tejado azul con alero
 box(EB.cx,G+EB.H+.5,zc,EB.w+1.2,.08,EB.d+1.2,0x1a5bb0,false);
 // puertas correderas de cristal (como las de las tiendas): dos hojas que se apartan solas cuando te acercas, con raíl y sensor.
 // xc = centro del hueco, zp = cara de fuera de la pared, s = hacia dónde está fuera (+1 sur, -1 norte). Mientras está cerrada, una colisión tapa el hueco.
 const AL=0xb8bec5,puerta=(xc,zp,s)=>{const zh=zp+s*.12,hojas=[],cd={x0:xc-2,x1:xc+2,z0:Math.min(zp,zh)-.3,z1:Math.max(zp,zh)+.3,y0:0,y1:G+PH,on:true};colliders.push(cd);
   for(const k of[-1,1]){const g=new THREE.Group();g.position.set(xc+k,G,zh);scene.add(g);
    box(0,.05,0,1.9,3.2,.05,VID,false,g);                                                  // cristal
    box(0,0,0,2,.1,.08,AL,false,g);box(0,3.2,0,2,.1,.08,AL,false,g);                       // marco abajo y arriba
    box(-.95,0,0,.1,3.3,.08,AL,false,g);box(.95,0,0,.1,3.3,.08,AL,false,g);                // marco a los lados
    box(0,1.15,0,1.8,.08,.07,0xf4f4f4,false,g);                                            // franja blanca (para verla)
    box(-k*.75,1.05,s*.06,.06,.5,.06,0x6b737c,false,g);                                    // tirador
    hojas.push({g,k})}
   box(xc,G+PH-.05,zh,4.4,.15,.15,AL,false);box(xc,G+PH+.15,zh+s*.05,.3,.12,.12,0x222222,false); // raíl y sensor
   let o=0,t0=performance.now();
   const paso=()=>{const ahora=performance.now(),dt=Math.min(.1,(ahora-t0)/1000);t0=ahora;
    const cerca=typeof pl!=='undefined'&&Math.abs(pl.x-xc)<3&&Math.abs(pl.z-zp)<4.2&&(typeof py==='undefined'||py<4);
    o+=clamp((cerca?1:0)-o,-2.2*dt,2.2*dt);for(const h of hojas)h.g.position.x=xc+h.k*(1+o*1.85);cd.on=o<.5;requestAnimationFrame(paso)};
   requestAnimationFrame(paso)};
 puerta(EB.cx,EB.zf,1);puerta(EB.cx+10,EB.zf-EB.d,-1);
 // letrero y marquesina de la entrada
 box(EB.cx,G+EB.H+.55,EB.zf+.35,30.4,2.4,.3,C.azul,false);
 cartel('ESTACIÓN DE AUTOBUSES',EB.cx,G+EB.H+1.75,EB.zf+.52,29.5,2,'#1d6fd6','#ffffff');
 box(EB.cx,G+3.6,EB.zf+2,12,.4,4,C.rojo,false);
 for(const sx of[-1,1])box(EB.cx+sx*5.6,G,EB.zf+3.7,.35,3.6,.35,C.poste,true);

 // ---------- interior ----------
 const I=(x,y,z,w,h,d,c,s)=>box(EB.cx+x,G+.03+y,zc+z,w,h,d,c,s),zb=-EB.d/2+PT; // z del interior: zb = cara de dentro de la pared del fondo (norte)
 // taquilla (izquierda al entrar): mostrador con cristal y cartel
 I(-20,0,zb+2.2,10,1.1,1,0x2f5f8a,true);I(-20,1.1,zb+2.2,10.2,.06,1.1,0xdfe3e8,false);I(-20,1.16,zb+2.2,10,1.2,.05,VID,false);
 for(const k of[-3,0,3])I(-20+k,1.2,zb+1.6,.5,.35,.4,0x222222,false);                // pantallas de las ventanillas
 cartel('🎫 TAQUILLA',EB.cx-20,G+3.4,zc+zb+.08,6,1,'#1d6fd6','#ffffff');
 {const t=person(0x1d6fd6,{noIdle:1});t.position.set(EB.cx-20,G+.03,zc+zb+1);scene.add(t)}
 // panel de salidas (colgado en la pared del fondo, en el centro)
 I(0,2.4,zb+.15,12,3.2,.2,0x15181c,false);
 {const c=document.createElement('canvas');c.width=1024;c.height=280;const g=c.getContext('2d');g.fillStyle='#0b0f14';g.fillRect(0,0,1024,280);
  g.fillStyle='#ffcf4a';g.font='bold 46px sans-serif';g.fillText('SALIDAS',30,58);g.font='bold 30px sans-serif';g.fillStyle='#9fb3c8';g.fillText('Hora   Destino                Andén',30,110);
  g.fillStyle='#ffffff';[['--:--','Próximamente','-'],['--:--','Próximamente','-'],['--:--','Próximamente','-']].forEach((r,i)=>{g.fillText(r[0],30,160+i*40);g.fillText(r[1],170,160+i*40);g.fillText(r[2],720,160+i*40)});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(11.6,11.6*280/1024),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(EB.cx,G+.03+4,zc+zb+.27);scene.add(m)}
 // sala de espera: filas de bancos en el centro
 for(const x of[-9,-5,5,9])for(const z of[-1.5,1.5])banco(EB.cx+x,zc+z,false); // deja libre el paso de la puerta (centro)
 // cafetería (derecha al entrar): barra, taburetes, mesas y máquina de café
 I(20,0,zb+2.2,9,1.1,1,0x8b5a2b,true);I(20,1.1,zb+2.2,9.2,.06,1.1,0x2f2f2f,false);I(22,1.16,zb+2.2,.8,.7,.6,0x9aa0a6,false);
 I(17,0,zb+.4,6,2.2,.5,0xc9b089,false);for(let k=0;k<4;k++)I(15+k*1.6,1.3,zb+.45,1,.3,.4,[0xc0392b,0x27ae60,0xf1c40f,0x2980b9][k],false);
 cartel('☕ CAFETERÍA',EB.cx+20,G+3.4,zc+zb+.08,6,1,'#8b5a2b','#ffffff');
 {const t=person(0x8b5a2b,{noIdle:1});t.position.set(EB.cx+20,G+.03,zc+zb+1);scene.add(t)}
 for(const x of[17,21,25]){I(x,0,1.5,1.2,.75,1.2,0xf2f2f2,true);banco(EB.cx+x,zc+2.8,false)}
 // baños (pared con dos puertas, al fondo a la derecha)
 I(28.6,0,zb+3.5,.2,3,7,0xd8d2c4,true);cartel('🚻 ASEOS',EB.cx+28.4,G+2.8,zc+zb+5.5,2.2,.6,'#4a4a4e','#ffffff',-Math.PI/2);
 // plantas
 for(const x of[-27,-9,9,27])I(x,0,EB.d/2-1.2,.8,.8,.8,0x8a4a2a,false),I(x,.8,EB.d/2-1.2,.9,1,.9,0x2a8a3a,false);

 // ---------- torre del reloj (al oeste del vestíbulo) ----------
 const tx=x0-3.6,tz=zc-1.5,TH=17;
 box(tx,0,tz,7,TH,7,C.pared,true);box(tx,TH,tz,7.8,1,7.8,C.azul,false);box(tx,TH+1,tz,4,1.6,4,C.azul,false);
 BLD.push([tx-3.5,tz-3.5,7,7,'#e8e0ce']);
 // reloj en la cara sur: esfera y agujas que marcan la hora del juego (tod) cada segundo
 {const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#fbfaf5';g.beginPath();g.arc(128,128,124,0,7);g.fill();
  g.lineWidth=10;g.strokeStyle='#1d6fd6';g.stroke();g.fillStyle='#222';for(let k=0;k<12;k++){const a=k/12*6.283;g.fillRect(128+Math.sin(a)*100-4,128-Math.cos(a)*100-8,8,16)}
  const zf=tz+3.52,cy=TH-3,cara=new THREE.Mesh(new THREE.CircleGeometry(2.4,32),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));cara.position.set(tx,cy,zf);scene.add(cara);
  const aguja=(l,w)=>{const p=new THREE.Group(),m=new THREE.Mesh(new THREE.BoxGeometry(w,l,.05),mat(0x1a1a1a));m.position.y=l/2;p.add(m);p.position.set(tx,cy,zf+.04);scene.add(p);return p},
   hh=aguja(1.3,.18),mm=aguja(2,.12);
  const mover=()=>{let h;if(typeof tod==='number')h=tod;else{const d=new Date();h=d.getHours()+d.getMinutes()/60}hh.rotation.z=-(h%12)/12*6.2832;mm.rotation.z=-(h%1)*6.2832};mover();setInterval(mover,1000)}

 // ---------- andenes con marquesina ----------
 const A=EB.and;
 for(let i=0;i<A.n;i++){const x=A.x0+i*A.paso,xm=x+A.w/2,zm=(A.z0+A.z1)/2,L=A.z1-A.z0;
  box(xm,0,zm,A.w,.3,L,0xcfc9bc,false);FLOORS.push({x0:x,x1:x+A.w,z0:A.z0,z1:A.z1,y:.3});
  colliders.push({x0:x,x1:x+A.w,z0:A.z0,z1:A.z1,y0:-.2,y1:.3,on:true,car:true}); // los coches no se suben al andén
  box(xm,.3,A.z1-.2,A.w,.02,.25,0xf2c230,false);box(xm,.3,A.z0+.2,A.w,.02,.25,0xf2c230,false);
  for(const z of[A.z0+2,zm,A.z1-2])box(xm,.3,z,.4,4.3,.4,C.poste,true);
  box(xm,4.6,zm,A.w+2.4,.35,L+1,0xf2f2f2,false);box(xm,4.95,zm,A.w+2.4,.12,L+1,C.rojo,false);
  box(xm,2.9,A.z1+.25,1.6,1.4,.1,C.azul,false);cartel(String(i+1),xm,3.6,A.z1+.31,1.4,1.2,'#1d6fd6','#ffffff');
  for(const z of[zm-4,zm+4])banco(xm,z,true);
  BLD.push([x,A.z0,A.w,L,'#d64a3c'])}
 // líneas amarillas de las dársenas (donde aparcan los autobuses)
 for(let i=0;i<A.n;i++){const x=A.x0+i*A.paso+A.w+4.2;box(x,.1,(A.z0+A.z1)/2,.2,.02,A.z1-A.z0,0xf2c230,false)}
 cartel('🚌 A LOS ANDENES',EB.cx+10,G+PH+.6,EB.zf-EB.d+PT+.02,4.4,.8,'#1d6fd6','#ffffff');            // dentro, encima de la salida a los andenes
 cartel('ENTRADA',EB.cx+10,G+PH+.6,EB.zf-EB.d-.02,3,.7,'#1d6fd6','#ffffff',Math.PI);                    // fuera, mirando a los andenes
 R({x0:EB.patio.x0,x1:EB.patio.x1,z0:EB.and.z1,z1:EB.zf-EB.d},0,G,C.acera,'#b9b6ad');                  // acera entre el vestíbulo y los andenes
 R({x0:x1,x1:EB.carril.x0,z0:EB.zf-EB.d,z1:EB.zf},0,G,C.acera,'#b9b6ad');                                 // acera al este del vestíbulo

 // ---------- detalles de la explanada ----------
 for(const x of[108,122,162,178,196])tree(x,G,-113,1.1,x%2?0:1,x%3),colliders.push({x0:x-.3,x1:x+.3,z0:-113.3,z1:-112.7,y1:3,on:true});
 for(const x of[115,135,150,170,190])lampPost(x,-111,0,1);
 for(const x of[128,156])banco(x,-117,false);
 box(201,0,-118,.2,3.8,.2,C.poste,false);cartel('🚌 ESTACIÓN',201,G+3.4,-117.8,3,.8,'#1d6fd6','#ffffff');
 // farolas del patio de andenes y del carril
 for(const z of[-158,-146])lampPost(215,z,-1,0);

 PLACES.push({x:EB.cx,z:EB.zf+6,key:'busst',l:'🚌',c:'#1d6fd6',nt:1});
})();
