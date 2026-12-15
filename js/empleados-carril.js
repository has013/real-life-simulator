/* ===============================================================================================
   FICHA · empleados-carril.js
   Qué hay:          los carriles de las furgos y camiones de tus empleados: de la ruta del mapa a la línea que siguen, siempre por la derecha
                     (en la ciudad, por el centro de cada calle con las esquinas redondeadas; fuera, por su carril de la autopista). Función window.empCarril(R,m).
   Tócalo si quieres: cambiar por dónde circulan o dónde aparcan las furgos y camiones de los empleados
   Lo carga empleados.js (al final). Mientras no ha cargado, las furgos siguen la ruta del mapa tal cual.
   =============================================================================================== */
'use strict';
(function(){
const EMP_ARCEN=5.4;                             // en la ciudad, aparca a estos metros del centro de la calle (pegada a la acera)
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
window.empCarril=carril;
})();
