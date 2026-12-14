'use strict';
// =================================================================================================
// DISTANCIA · solo se dibuja lo que está cerca (como la distancia de renderizado de Minecraft)
//   El mapa se construye entero igual que siempre (así no cambian la semilla, los números de casa,
//   las partidas guardadas ni el multijugador). Lo que hace este fichero es ESCONDER (visible=false)
//   los objetos lejanos y volver a mostrarlos al acercarte. Las colisiones y las puertas no se tocan.
//   Se carga justo después de three.js y ANTES de mundo-base.js, porque necesita enganchar el
//   renderizador antes de que se cree. No usa rnd(), pick() ni rr().
//   La zona que se ve es un CUADRADO centrado en la cámara (como los chunks de Minecraft). Se elige en
//   el móvil del juego: Opciones → 🧱 Zona visible (se guarda en este dispositivo, clave 'rls_dist').
//   Consola: DIST.setLado(500) (lado del cuadrado en metros; 0 = sin límite) · DIST.info() · DIST.on=false
// =================================================================================================
const DIST={on:true,R:250,lado:500,lados:[50,100,150,200,300,400,500,700,1000,0],scene:null,cam:null,lista:[],tot:0,ocultos:0, // R = mitad del lado
 setLado(l){l=+l||0;this.lado=l;if(l>0){this.R=l/2;this.on=true}else this.on=false;try{localStorage.setItem('rls_dist',String(l))}catch(e){}},
 sig(){const i=this.lados.indexOf(this.lado);this.setLado(this.lados[(i+1)%this.lados.length])}, // siguiente nivel
 txt(){return this.lado>0?this.lado+' × '+this.lado+' m':'Sin límite'},
 info(){return 'Objetos vigilados: '+this.lista.length+' · ocultos: '+this.ocultos+' · zona: '+this.txt()}};
try{const g=localStorage.getItem('rls_dist');if(g!==null&&DIST.lados.includes(+g))DIST.setLado(+g)}catch(e){}
(function(){
 // ---- 1) Capturar la escena y la cámara principal cuando el juego dibuja ----
 try{
  const R0=THREE.WebGLRenderer;
  const R1=function(p){
   const r=new R0(p),f=r.render;
   r.render=function(s,c){
    if(c&&c.isPerspectiveCamera){if(!DIST.scene)DIST.scene=s;if(s===DIST.scene)DIST.cam=c}
    return f.apply(this,arguments)};
   return r};
  R1.prototype=R0.prototype;
  THREE.WebGLRenderer=R1;
 }catch(e){console.warn('DIST: no se pudo enganchar el renderizador',e)}

 const V=new THREE.Vector3(),B=new THREE.Box3(),S=new THREE.Sphere();
 const INF=new WeakMap();      // objeto -> 'd' (grupo grande: se mira dentro) | 'x' (no tocar) | 'c' (ya está en la lista)
 let ultimaRec=-1e9;

 // Qué hay dentro de un objeto: luces (si se ocultan, el juego recompila y da tirones) y cosas raras
 function revisa(o){
  let luz=false,raro=false;
  o.traverse(n=>{
   if(n.isLight)luz=true;
   if(n.isInstancedMesh||n.isSkinnedMesh||(n.isMesh&&n.frustumCulled===false))raro=true});
  return {luz,raro}}

 function caja(o,c){ // centro y radio en el mundo
  B.makeEmpty();B.setFromObject(o);
  if(B.isEmpty()||!isFinite(B.min.x+B.max.x+B.min.z+B.max.z))return false;
  B.getBoundingSphere(S);
  c.x=S.center.x;c.y=S.center.y;c.z=S.center.z;c.r=S.radius+2;return true}

 function mira(o,prof){
  const st=INF.get(o);
  if(st==='x'||st==='c')return;
  if(st==='d'){for(const h of o.children)mira(h,prof+1);return}
  if(o.isLight||o.isCamera||o.isScene||(o.userData&&o.userData.noCull)){INF.set(o,'x');return}
  const q=revisa(o),hijos=o.children.length;
  if(q.luz||q.raro){
   if(hijos&&prof<5){INF.set(o,'d');for(const h of o.children)mira(h,prof+1)}else INF.set(o,'x');
   return}
  const c={o,x:0,y:0,z:0,r:0,px:0,py:0,pz:0,h:false};
  if(!caja(o,c)){INF.set(o,'x');return}
  if(!o.isMesh&&hijos>1&&c.r>80&&prof<5){INF.set(o,'d');for(const h of o.children)mira(h,prof+1);return}
  const e=o.matrixWorld.elements;c.px=e[12];c.py=e[13];c.pz=e[14];
  INF.set(o,'c');DIST.lista.push(c)}

 function dentro(o,esc){for(let i=0;o&&i<12;i++,o=o.parent)if(o===esc)return true;return false}

 function recoger(){
  const esc=DIST.scene;if(!esc)return;
  ultimaRec=performance.now();
  // quitar los que ya no están en la escena
  DIST.lista=DIST.lista.filter(c=>dentro(c.o,esc));
  for(const h of esc.children)mira(h,0)}

 function pasada(){
  const esc=DIST.scene,cam=DIST.cam;if(!esc||!cam)return;
  if(performance.now()-ultimaRec>4000)recoger();
  cam.getWorldPosition(V);
  const cx=V.x,cz=V.z,R=Math.min(1400,DIST.R+Math.max(0,V.y-12)*4) // si vuelas alto, la zona crece;
  let oc=0;
  for(const c of DIST.lista){
   const o=c.o,e=o.matrixWorld.elements;
   if(e[12]!==c.px||e[13]!==c.py||e[14]!==c.pz){ // se ha movido (coche, barco…): recalcular dónde está
    c.px=e[12];c.py=e[13];c.pz=e[14];caja(o,c)}
   const d=Math.max(Math.abs(c.x-cx),Math.abs(c.z-cz))-c.r; // cuadrado, no círculo
   if(!DIST.on||d<R){if(c.h){c.h=false;if(!o.visible)o.visible=true}}
   else if(!c.h&&d>R+20){if(o.visible){o.visible=false;c.h=true}}
   if(c.h)oc++}
  DIST.ocultos=oc}

 DIST.recoger=recoger;DIST.pasada=pasada;
 setInterval(()=>{try{pasada()}catch(e){console.warn('DIST',e)}},400);
})();
