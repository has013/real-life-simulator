'use strict';
/* =================================================================================================
   MAPA SATÉLITE
   Qué hay:          Dibuja una imagen «de satélite» del mundo (mar con profundidad, playas, hierba, bosques, montaña con
                     relieve y nieve, calles con marcas, tejados con sombras y la autopista) del mismo tamaño que el mapa
                     simple (`stat` de interaccion-mapa-clima.js), para que drawMap() la use en su lugar.
   Cuándo se carga:  solo al pulsar 🛰️ en el mapa del móvil (guardado-sonido-movil.js crea el <script> la primera vez).
   Cómo se usa:      satBuild(alTerminar(canvas), alAvanzar(0-100)). Trabaja a trozos para no congelar el juego.
   Reglas:           NO usa rnd(), pick() ni rr() (no toca la semilla del mapa): el «azar» sale de un hash fijo (hsh).
   ================================================================================================= */
(function(){
// ---- ruido determinista (sin semilla del juego) ----
const hsh=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),fx=x-i,fz=z-j,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz),a=hsh(i,j),b=hsh(i+1,j),c=hsh(i,j+1),d=hsh(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
const fb=(x,z)=>vn(x,z)*.5+vn(x*2.03+7.1,z*2.03+3.3)*.27+vn(x*4.07+1.7,z*4.07+9.2)*.15+vn(x*8.1+5.3,z*8.1+2.1)*.08;
const cl=(v,a,b)=>v<a?a:v>b?b:v,sm=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const rgbOf=c=>{if(typeof c==='number')return[(c>>16)&255,(c>>8)&255,c&255];if(typeof c==='string'&&c[0]==='#'){if(c.length===7)return[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];if(c.length===4)return[parseInt(c[1]+c[1],16),parseInt(c[2]+c[2],16),parseInt(c[3]+c[3],16)]}return[120,124,128]};
const HOUSEW=[0xe8dcc4,0xd9b99b,0xc8d4c0,0xe3c9c9,0xcfd8e3],ROOFS=[[138,59,43],[106,74,58],[85,90,96]];
const SKIP_SH={'#cdb98a':1,'#bfb59a':1}; // losas del suelo de la isla pequeña: sin sombra

// mar abierto: el fondo del mar está a 2,4 m (heightRaw en mundo-base.js). Cerca del borde de la imagen el agua se va
// igualando a SEA, que es el color con el que drawMap() rellena lo que queda fuera (así no se nota el corte)
const DEEP=-2.4,SEA=[44,141,167],FADE=80;

window.satBuild=function(done,prog){
 const W=MS*SC,cv=document.createElement('canvas');cv.width=cv.height=W;const ctx=cv.getContext('2d');
 cv.sea='rgb('+Math.round(SEA[0]*1.02)+','+SEA[1]+','+Math.round(SEA[2]*.97)+')';
 // 1) cuadrícula de alturas (cada 2 m) para el relieve
 const GS=2,GN=Math.ceil((LAND1-LAND0)/GS)+3,gh=new Float32Array(GN*GN),gi=new Float32Array(GN*GN);let HM=1,gj=0;
 const LIM=LAND0+(GN-2)*GS,band=16;let im=null,py=0,y0=0,phase=0;
 const loop=()=>{const t0=performance.now();
  while(performance.now()-t0<14){
   if(phase===0){ // alturas
    for(let i=0;i<GN;i++){const x=LAND0+i*GS,z=LAND0+gj*GS,h=heightAt(x,z);gh[gj*GN+i]=h;gi[gj*GN+i]=isl(x,z);if(h>HM)HM=h}
    if(++gj>=GN){phase=1;im=ctx.createImageData(W,band)}
    prog&&prog(Math.round(gj/GN*8));
   }else if(phase===1){ // píxeles de la base, una fila cada vez
    row(py,(py-y0)*W*4);py++;
    if(py-y0===band||py>=W){ctx.putImageData(im,0,y0,0,0,W,py-y0);y0=py}
    if(py>=W){phase=2;break}
    if((py&31)===0)prog&&prog(8+Math.round(py/W*84));
   }
  }
  if(phase<2)setTimeout(loop,0);else{overlay();prog&&prog(100);done(cv)}};
 const row=(y,o)=>{const d=im.data,wz=y/SC-MOFF+.25;
  for(let px=0;px<W;px++,o+=4){const wx=px/SC-MOFF+.25;let r,g,b;
   {const out=wx<LAND0||wz<LAND0||wx>=LIM||wz>=LIM; // fuera de la cuadrícula de alturas: mar abierto
    const gx=(wx-LAND0)/GS,gz=(wz-LAND0)/GS,i=gx|0,j=gz|0,fx=gx-i,fz=gz-j,k=j*GN+i,h00=gh[k],h10=gh[k+1],h01=gh[k+GN],h11=gh[k+GN+1];
    const h=out?DEEP:h00*(1-fx)*(1-fz)+h10*fx*(1-fz)+h01*(1-fx)*fz+h11*fx*fz+(vn(wx*.55,wz*.55)-.5)*.3; // costa algo irregular
    if(h<-.25){ // ---- agua: turquesa en lo poco profundo, azul oscuro en lo hondo ----
     const dp=-h,t=cl(dp/16,0,1);
     if(t<.3){const u=t/.3;r=62+(26-62)*u;g=170+(110-170)*u;b=172+(160-172)*u}else{const u=(t-.3)/.7;r=26+(9-26)*u;g=110+(52-110)*u;b=160+(98-160)*u}
     const m=.88+fb(wx*.3+wz*.07,wz*.3-wx*.05)*.26;r*=m;g*=m;b*=m;
     if(vn(wx*1.7,wz*1.7)>.9){r+=16;g+=20;b+=24}
     const f=cl((1.1-dp)/.9,0,1);if(f>0){const fo=f*(.3+.7*vn(wx*2.4,wz*2.4));r+=(228-r)*fo;g+=(240-g)*fo;b+=(240-b)*fo}
     const e=cl(Math.min(px,y,W-1-px,W-1-y)/SC/FADE,0,1);r=SEA[0]+(r-SEA[0])*e;g=SEA[1]+(g-SEA[1])*e;b=SEA[2]+(b-SEA[2])*e;
    }else{
     const dhx=((h10-h00)*(1-fz)+(h11-h01)*fz)/GS,dhz=((h01-h00)*(1-fx)+(h11-h10)*fx)/GS,sl=Math.sqrt(dhx*dhx+dhz*dhz);
     const ex=1.8,lit=(.55*dhx*ex+.65+.55*dhz*ex)/Math.sqrt(1+dhx*dhx*ex*ex+dhz*dhz*ex*ex)/.641,sh=1+(cl(lit,.4,1.6)-1)*.9;
     const iv=h<.7?(gi[k]*(1-fx)*(1-fz)+gi[k+1]*fx*(1-fz)+gi[k+GN]*(1-fx)*fz+gi[k+GN+1]*fx*fz):99;
     if(h<=.5&&iv<10){ // ---- playa ----
      const s=vn(wx*1.3,wz*1.3)*.5+vn(wx*.15,wz*.15)*.5,m=.9+.2*s,wt=cl((.2-h)/.5,0,1);
      r=216*m;g=198*m;b=148*m;r+=(150-r)*wt;g+=(130-g)*wt;b+=(94-b)*wt;
     }else{
      // hierba con manchas grandes (campos) y grano fino
      const pn=fb(wx*.025,wz*.025),gn=1+(vn(wx*2.7,wz*2.7)-.5)*.16;
      r=(84+pn*50)*gn;g=(124+pn*26)*gn;b=(62+pn*14)*gn;
      // bosque: copas con puntitos claros y oscuros
      let fm=sm(.57,.65,fb(wx*.011+31,wz*.011+17));
      const mf=cl(1.15-h/80,0,1);fm=Math.max(fm,mf*sm(.3,.42,fb(wx*.02,wz*.02)+.06)*(h>.6?1:0));
      if(fm>0){const tn=vn(wx*.75,wz*.75)*.55+vn(wx*1.6,wz*1.6)*.3+vn(wx*3.4,wz*3.4)*.15;
       r+=(30+36*tn-r)*fm;g+=(64+44*tn-g)*fm;b+=(34+12*tn-b)*fm}
      // roca y nieve en la montaña
      if(h>2){const rk=cl(sm(HM*.35,HM*.75,h)*.9+sm(.55,1.1,sl)*.8,0,1)*(h>8?1:sm(2,8,h));
       if(rk>0){const rn=fb(wx*.18,wz*.18)*.6+vn(wx*1.1,wz*1.1)*.4;r+=(108+55*rn-r)*rk;g+=(102+50*rn-g)*rk;b+=(92+44*rn-b)*rk}
       if(HM>70){const sn=sm(HM*.86,HM*.95,h+(vn(wx*.2,wz*.2)-.5)*6)*(1-sm(.9,1.5,sl));if(sn>0){r+=(240-r)*sn;g+=(243-g)*sn;b+=(247-b)*sn}}}
     }
     r*=sh;g*=sh;b*=sh;
    }
   }
   d[o]=r*1.02;d[o+1]=g;d[o+2]=b*.97;d[o+3]=255}};

 // 2) capa de dibujo: ciudad, calles, autopista, sombras y tejados (en metros del mundo)
 const grain=(a)=>{const t=document.createElement('canvas');t.width=t.height=128;const g=t.getContext('2d'),q=g.createImageData(128,128);
  for(let i=0;i<16384;i++){const v=128+(hsh(i&127,i>>7)-.5)*110;q.data[i*4]=q.data[i*4+1]=q.data[i*4+2]=v;q.data[i*4+3]=255}
  g.putImageData(q,0,0);return t};
 const overlay=()=>{
  const tile=grain(),pat=ctx.createPattern(tile,'repeat'),gr=(x,z,w,d,a)=>{ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='overlay';ctx.globalAlpha=a;ctx.fillStyle=pat;ctx.fillRect((x+MOFF)*SC,(z+MOFF)*SC,w*SC,d*SC);ctx.restore()};
  ctx.setTransform(SC,0,0,SC,MOFF*SC,MOFF*SC);
  const cs=N*P+14,gw=P-40;
  // asfalto de la ciudad y manzanas con acera
  ctx.fillStyle='#46464b';ctx.fillRect(-14,-14,cs,cs);gr(-14,-14,cs,cs,.55);
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=i*P,z=j*P;
   ctx.fillStyle='#8d8a82';ctx.fillRect(x-.4,z-.4,40.8,40.8);ctx.fillStyle='#b7b4aa';ctx.fillRect(x,z,40,40);gr(x,z,40,40,.45)}
  // marcas de las calles: línea central discontinua, líneas de borde y pasos de cebra
  ctx.fillStyle='#e3c04a';
  for(let c=0;c<=N;c++){const s=c*P-gw/2;
   for(let j=0;j<N;j++){const a=j*P;
    for(let t=a+4.2;t<a+35.8;t+=6){ctx.fillRect(s-.15,t,.3,3);ctx.fillRect(t,s-.15,3,.3)}}}
  ctx.fillStyle='rgba(235,235,235,.85)';
  for(let c=0;c<=N;c++){const s=c*P-gw/2;
   for(let j=0;j<N;j++){const a=j*P;
    ctx.fillRect(s-gw/2+.7,a+.6,.18,38.8);ctx.fillRect(s+gw/2-.88,a+.6,.18,38.8);ctx.fillRect(a+.6,s-gw/2+.7,38.8,.18);ctx.fillRect(a+.6,s+gw/2-.88,38.8,.18);
    for(let k=1;k<gw-1;k+=1){const o=s-gw/2+k;
     ctx.fillRect(o,a+1,.5,2.4);ctx.fillRect(o,a+36.6,.5,2.4);ctx.fillRect(a+1,o,2.4,.5);ctx.fillRect(a+36.6,o,2.4,.5)}}}
  // autopista
  if(typeof HW!=='undefined'&&HW.polys){ctx.lineJoin='round';
   for(const[w,c,dash]of[[9.4,'rgba(120,115,100,.85)',0],[7.6,'#d6d6d6',0],[6.8,'#3b3b40',0],[.35,'#f2f2f2',1]]){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.setLineDash(dash?[4,6]:[]);
    for(const po of HW.polys){ctx.beginPath();po.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke()}}ctx.setLineDash([])}
  // sombras de los edificios (sol desde el noroeste: caen hacia el sureste)
  const bl=BLD.filter(b=>b&&b.length>=5&&!SKIP_SH[b[4]]);
  ctx.fillStyle='rgba(8,10,18,.34)';
  for(const[x,z,w,d,c]of bl){const L=c==='#7b8590'?14:cl(Math.sqrt(w*d)*.2,2.5,9),s=L*.75;
   ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(x+w,z);ctx.lineTo(x+w+s,z+s);ctx.lineTo(x+w+s,z+d+s);ctx.lineTo(x+s,z+d+s);ctx.lineTo(x,z+d);ctx.closePath();ctx.fill()}
  // tejados
  for(const b of BLD){if(!b||b.length<5)continue;const[x,z,w,d,c]=b;
   if(SKIP_SH[c]){ctx.fillStyle=c;ctx.fillRect(x,z,w,d);gr(x,z,w,d,.5);continue}
   const cx=x+w/2,cz=z+d/2,hv=hsh(Math.round(x),Math.round(z));
   if(typeof c==='number'&&HOUSEW.indexOf(c)>=0&&Math.abs(w-15.6)<.6){ // casa: tejado a cuatro aguas
    const rc=ROOFS[(hv*3)|0],f=(k)=>'rgb('+Math.min(255,rc[0]*k|0)+','+Math.min(255,rc[1]*k|0)+','+Math.min(255,rc[2]*k|0)+')',tri=(ax,az,bx,bz,col)=>{ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(ax,az);ctx.lineTo(bx,bz);ctx.lineTo(cx,cz);ctx.closePath();ctx.fill()};
    tri(x,z,x+w,z,f(1.05));tri(x,z,x,z+d,f(1.2));tri(x+w,z,x+w,z+d,f(.78));tri(x,z+d,x+w,z+d,f(.7));
    ctx.strokeStyle='rgba(0,0,0,.28)';ctx.lineWidth=.12;ctx.beginPath();[[x,z],[x+w,z],[x+w,z+d],[x,z+d]].forEach(p=>{ctx.moveTo(p[0],p[1]);ctx.lineTo(cx,cz)});ctx.stroke();
    ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=.25;ctx.strokeRect(x,z,w,d);gr(x,z,w,d,.3);
   }else{ // tejado plano: color de la fachada algo apagado, borde, grano y aparatos
    const q=rgbOf(c),m=[0,1,2].map(k=>(q[k]*.55+112*.45)*.88|0);
    ctx.fillStyle='rgb('+m[0]+','+m[1]+','+m[2]+')';ctx.fillRect(x,z,w,d);gr(x,z,w,d,.5);
    ctx.strokeStyle='rgba(255,255,255,.22)';ctx.lineWidth=.35;ctx.strokeRect(x+.2,z+.2,w-.4,d-.4);ctx.strokeStyle='rgba(0,0,0,.35)';ctx.lineWidth=.2;ctx.strokeRect(x,z,w,d);
    if(w*d>120){const n=1+((hv*3)|0);for(let k=0;k<n;k++){const ax=x+2+hsh(k,Math.round(x))*(w-6),az=z+2+hsh(Math.round(z),k)*(d-6);
     ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(ax+.5,az+.5,2,1.6);ctx.fillStyle='#c4c7ca';ctx.fillRect(ax,az,2,1.6)}}
   }}
  ctx.setTransform(1,0,0,1,0,0);
 };
 setTimeout(loop,0);
};
})();
