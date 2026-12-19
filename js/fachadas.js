/* ===============================================================================================
   FICHA · fachadas.js
   Qué hay:          Texturas de las fachadas de los edificios (dibujadas con código): mkTex, TEX (cristal opaco), TEXG (cristal transparente), TXC (colores), TXS (resolución), y las listas EMT, WINM, EMM y GLASSW (ventanas que se encienden de noche).
   Tócalo si quieres: cambiar cómo se ven las paredes y ventanas de los edificios
   Ojo:              Se carga justo después de personajes.js (antes de coches.js). Antes estaba dentro de mundo-base.js.
   Este fichero se carga en el orden de la lista de <script> de index.html y comparte variables con todos los demás.
   =============================================================================================== */
'use strict';
const EMT=[],WINM=[],EMM=new Map(),GLASSW=[]; // GLASSW: fachadas transparentes que se encienden de noche
// fachadas: cada casilla son 4x4 m (se dibuja en 128 unidades). st = tipo de ventana, 0 a 5; see = cristal transparente
// TXS = resolución en píxeles de cada fachada (512 detallado; 256 si el móvil va justo de memoria)
const TXS=512;
function mkTex(wall,win,brick,st,see){const S=128,mk=px=>{const c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d');g.scale(px/S,px/S);return[c,g]},[c,g]=mk(TXS),[e,h]=mk(256),K=TXS/S,R=Math.random,
 F=(x,y,w,d,col)=>{g.fillStyle=col;g.fillRect(x,y,w,d)},
 WR=f=>{for(const ox of[-S,0,S])for(const oy of[-S,0,S]){g.save();g.translate(ox,oy);f();g.restore()}}, // se repite en los bordes para que encaje al enlosar
 VG=(x,y,w,d,c0,c1)=>{const q=g.createLinearGradient(0,y,0,y+d);q.addColorStop(0,c0);q.addColorStop(1,c1);F(x,y,w,d,q)};
 F(0,0,S,S,wall);
 if(brick){F(0,0,S,S,'#b9ac9a');const rh=S/21;for(let r=0;r<21;r++){const y=r*rh,o=r%2*8;for(let x=0;x<S;x+=16){const dark=R()<.07,col=dark?'rgba(45,20,10,':R()<.5?'rgba(0,0,0,':'rgba(255,200,150,',al=(dark?.3:0)+R()*.2+')';
   for(const xx of[x+o,x+o-S]){F(xx+.7,y+.7,14.6,rh-1.4,wall);F(xx+.7,y+.7,14.6,rh-1.4,col+al);F(xx+.7,y+.7,14.6,.7,'rgba(255,255,255,.14)');F(xx+.7,y+rh-1.3,14.6,.6,'rgba(0,0,0,.22)')}}}}
 // manchas grandes de suciedad y desgaste
 for(let i=0;i<30;i++){const x=R()*S,y=R()*S,r=8+R()*24,w=R()<.55,al=.03+R()*.05;WR(()=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,w?'rgba(40,35,30,'+al+')':'rgba(255,250,235,'+al+')');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)})}
 // grano
 for(let i=0;i<3600;i++)F(R()*S,R()*S,.4+R()*.5,.4+R()*.5,'rgba('+(R()<.5?'0,0,0':'255,255,255')+','+(.03+R()*.08)+')');
 if(!brick){ // chorretones de lluvia y grietas finas
  for(let i=0;i<7;i++){const x=R()*S,y=R()*S,w=.8+R()*2.4,d=24+R()*60;WR(()=>VG(x,y,w,d,'rgba(50,45,40,.1)','rgba(50,45,40,0)'))}
  for(let i=0;i<2;i++){let x=R()*S,y=R()*S;g.strokeStyle='rgba(45,40,35,.38)';g.lineWidth=.35;WR(()=>{g.beginPath();g.moveTo(x,y);let px=x,py=y;for(let k=0;k<16;k++){px+=R()*4-2;py+=R()*3.5;g.lineTo(px,py)}g.stroke()})}}
 // ventana: [x,y,ancho,alto,hojas]
 const[x,y,w,d,n]=[[34,24,60,68,2],[38,24,52,70,2],[36,22,56,94,2],[10,32,108,56,4],[42,24,44,70,2],[24,22,80,76,3]][st],
  frame=st===3?'#4a525a':st===4?'#7a5236':'#ece8de';
 if(st===1){F(x-8,y-12,w+16,8,'#d9cdb8');F(x-8,y-12,w+16,1,'rgba(255,255,255,.4)');F(x-8,y-5,w+16,1.5,'rgba(0,0,0,.28)');F(x+w/2-4,y-14,8,12,'#c4b69e')} // dintel de piedra
 if(st===5){g.fillStyle=frame;g.beginPath();g.moveTo(x-8,y-5);g.lineTo(x+w/2,y-18);g.lineTo(x+w+8,y-5);g.fill();g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x-8,y-5,w+16,1.4)} // frontón
 // sombra suave del marco sobre la pared
 g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=3.5*K;g.shadowOffsetX=1*K;g.shadowOffsetY=1.6*K;F(x-4,y-4,w+8,d+8,frame);g.restore();
 g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=.7;g.beginPath();g.moveTo(x-4,y+d+4);g.lineTo(x-4,y-4);g.lineTo(x+w+4,y-4);g.stroke();
 g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=.7;g.strokeRect(x-.4,y-.4,w+.8,d+.8);
 const gr=g.createLinearGradient(0,y,0,y+d);gr.addColorStop(0,'#a9c3d6');gr.addColorStop(.6,win);gr.addColorStop(1,'#1c2936');
 if(see){g.clearRect(x,y,w,d);F(x,y,w,d,'rgba(150,200,230,.2)')}else{
  F(x,y,w,d,gr);
  const t=R(); // lo que se intuye dentro de la casa
  if(t<.3){const cl=['#c9b79a','#9bb1a4','#c98f86','#d7d2c4'][R()*4|0],l=R()<.5,cw=w*(.28+R()*.2);VG(l?x:x+w-cw,y,cw,d,cl,'rgba(60,50,45,.85)');for(let k=0;k<cw;k+=3.5)F((l?x:x+w-cw)+k,y,.8,d,'rgba(0,0,0,.18)')}
  else if(t<.55){const ph=d*(.25+R()*.5);F(x,y,w,ph,'#cfc8b8');for(let k=y+2;k<y+ph;k+=3.2)F(x,k,w,.9,'rgba(0,0,0,.25)');F(x,y+ph,w,1.6,'#a9a290')}
  else if(t<.8){const q=g.createRadialGradient(x+w*.6,y+d*.6,2,x+w*.6,y+d*.6,w*.8);q.addColorStop(0,'rgba(255,225,170,.28)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x,y,w,d)}
  g.fillStyle=(q=>{q.addColorStop(0,'rgba(210,230,245,.3)');q.addColorStop(.55,'rgba(210,230,245,0)');return q})(g.createLinearGradient(0,y,0,y+d));g.fillRect(x,y,w,d); // reflejo del cielo
  VG(x,y,w,9,'rgba(0,0,0,.45)','rgba(0,0,0,0)');const sl=g.createLinearGradient(x,0,x+7,0);sl.addColorStop(0,'rgba(0,0,0,.4)');sl.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sl;g.fillRect(x,y,7,d); // fondo de la ventana
  g.fillStyle='rgba(255,255,255,.2)';g.beginPath();g.moveTo(x+w*.5,y);g.lineTo(x+w*.85,y);g.lineTo(x+w*.15,y+d);g.lineTo(x,y+d);g.lineTo(x,y+d*.85);g.fill()}
 h.fillStyle='#000';h.fillRect(0,0,S,S);
 for(let i=0;i<n;i++){const px=x+i*w/n;if(R()<.65){h.fillStyle=R()<.5?'#ffd9a0':'#ffeccc';h.fillRect(px+1,y+1,w/n-2,d-2)}
  if(i)F(px-1.5,y,3,d,frame)}
 if(st!==3)F(x,y+d*.3,w,2,frame);
 if(st===0){const ph=14+R()*10;F(x,y,w,ph,'#b9b2a2');for(let k=y+3;k<y+ph;k+=3)F(x,k,w,.8,'rgba(0,0,0,.3)');F(x,y+ph,w,1.2,'#8f897a');h.fillStyle='#000';h.fillRect(x,y,w,ph)} // persiana
 if(st===4)for(const sx of[x-22,x+w+4]){F(sx,y-2,18,d+4,'#4f7358');F(sx,y-2,18,1.2,'rgba(255,255,255,.25)');for(let k=y+2;k<y+d;k+=4)F(sx+2,k,14,1.4,'rgba(0,0,0,.35)')} // contraventanas
 if(st===2){F(x-14,y+d,w+28,6,'#b8b2a6');F(x-14,y+d,w+28,1,'rgba(255,255,255,.4)');VG(x-14,y+d+6,w+28,10,'rgba(0,0,0,.35)','rgba(0,0,0,0)'); // balcón
  const bar='#2c3036';F(x-12,y+d-28,w+24,3,bar);for(let k=x-12;k<=x+w+11;k+=7){F(k,y+d-28,1.4,28,bar);h.fillStyle='#000';h.fillRect(k,y+d-28,1.4,28)}}
 else{F(x-8,y+d+4,w+16,5,'#d6d0c2');F(x-8,y+d+4,w+16,1,'rgba(255,255,255,.45)');VG(x-8,y+d+9,w+16,4,'rgba(0,0,0,.4)','rgba(0,0,0,0)');
  for(const sx of[x-6,x+w+3]){const dl=10+R()*22;VG(sx,y+d+12,3.5,dl,'rgba(40,35,30,.16)','rgba(40,35,30,0)')}} // alféizar y chorretones
 // cornisa entre plantas: luz arriba, sombra debajo y sombra arrojada sobre la planta siguiente
 F(0,S-9,S,6,st===3?'#aab2ba':'#ddd6c6');F(0,S-9,S,1.2,'rgba(255,255,255,.55)');F(0,S-3,S,3,'rgba(0,0,0,.32)');VG(0,0,S,9,'rgba(0,0,0,.28)','rgba(0,0,0,0)');
 const t=new THREE.CanvasTexture(c),te=new THREE.CanvasTexture(e);for(const q of[t,te]){q.wrapS=q.wrapT=THREE.RepeatWrapping;q.anisotropy=4}EMT.push(te);EMM.set(c,te);return t}
// TEX = cristal opaco (edificios macizos); TEXG = cristal transparente (edificios con interior)
const TXC=[['#c9b79c','#3b556b'],['#b5654a','#2e3f52'],['#d8d2c4','#44627a'],['#8f9aa6','#26384a'],['#e0c27a','#3b556b'],['#a7b8a0','#2e4a5e']],TEX=TXC.map((a,i)=>mkTex(a[0],a[1],i===1,i)),TEXG=TXC.map((a,i)=>mkTex(a[0],a[1],i===1,i,true));
