'use strict';
// =================================================================================================
// NOMBRES · nombre propio para tus casas, pisos, locales y terrenos
//   Se cambia en el inventario (I) → 🏘️ Propiedades: cada propiedad tiene un cuadro y un botón «Guardar».
//   Se guarda en flags.nombres = {'l:12':'Mi pizzería','h:3':'Casa de la playa','t:2':'Obra'} (así se guarda solo con la partida).
//   Claves: 'l:id' local (HOUSES[id] con local) · 'h:id' casa o piso (HOUSES[id]) · 't:id' terreno (TERRENOS, nº id).
//   nomProp(t,id,icono,textoPorDefecto) devuelve «icono + nombre» (o el texto de siempre si no le has puesto nombre).
//   Lo usan movil-apps.js (comida, Gestoría), empleados.js. Solo se ve en tu partida. No usa rnd() ni pick().
// =================================================================================================
let nomVer=0; // sube cada vez que cambias un nombre: las apps del móvil lo usan para repintarse
const nomTipo=h=>h.local?'l':'h'; // tipo de clave de una entrada de HOUSES
function nomLimpia(s){return String(s==null?'':s).replace(/[\u0000-\u001f<>&"'`\\]/g,'').replace(/\s+/g,' ').trim().slice(0,24)}
function nomProp(t,id,ic,def){const n=flags.nombres&&flags.nombres[t+':'+id];return(ic?ic+' ':'')+(n||def)}
function nomGuardar(t,id){const i=document.getElementById('nomI_'+t+'_'+id);if(!i)return;const n=nomLimpia(i.value);
 if(!flags.nombres||typeof flags.nombres!=='object')flags.nombres={};
 if(n)flags.nombres[t+':'+id]=n;else delete flags.nombres[t+':'+id];
 nomVer++;toast(n?'🏷️ Nombre guardado: '+n:'🏷️ Nombre quitado');saveGame();renderInv()}
// una fila del inventario: el nombre actual (o el texto de siempre) y un cuadro para cambiarlo
function nomFila(t,id,ic,def){const n=(flags.nombres&&flags.nombres[t+':'+id])||'',a="nomGuardar('"+t+"',"+id+")";
 return'<div class="r" style="flex-wrap:wrap"><span style="flex:1 1 100%">'+ic+' '+(n?'<b>'+n+'</b> <small>('+def+')</small>':def)+'</span>'
  +'<input id="nomI_'+t+'_'+id+'" maxlength="24" placeholder="Pon un nombre" value="'+n+'" onkeydown="event.stopPropagation();if(event.key===\'Enter\')'+a+'" onkeyup="event.stopPropagation()" onkeypress="event.stopPropagation()" style="flex:1;min-width:120px;box-sizing:border-box;padding:7px 9px;border-radius:6px;border:0;font:15px system-ui">'
  +'<button onclick="'+a+'">Guardar</button></div>'}
// contenido de la sección «Propiedades» del inventario (lo llama renderInv en estudios-gimnasio.js)
function nomInvHtml(){const hs=HOUSES.filter(x=>x.owned),ts=TERRENOS.filter(x=>x.owned);if(!hs.length&&!ts.length)return'';
 return hs.map(x=>nomFila(nomTipo(x),x.id,x.local?'🏪':x.apt?'🏢':'🏠',(x.local?'Local':x.apt?'Piso':'Casa')+' en ('+x.x+', '+x.z+')')).join('')
  +ts.map(x=>nomFila('t',x.id,'🟩','Terreno nº '+x.id+' ('+x.w+'×'+x.d+' m)')).join('')
  +'<small>Escribe un nombre y pulsa Guardar (vacío = quitarlo). Saldrá en el móvil, en tus empleados.</small>'}
// ---------- Letrero del local ----------
// Es independiente del nombre del mapa: se guarda en flags.letreros = {id del local: texto}
// cuadro «Nombre del letrero», vista previa y adornos en la ventana de gestionar local (lo llama bizHtml en tiendas-negocios.js). Los negocios de terrenos (id ≥ 100000) no tienen letrero
// Los adornos se guardan en flags.letEst = {id del local: {c:color, s:diseño, f:letra, i:dibujo, x:movido a los lados, y:movido arriba/abajo}}
const LET_C=['#27ae60','#2980b9','#8a2be2','#c0392b','#e91e63','#a0522d','#f1c40f','#f4f4f4','#111111'],
 LET_S={liso:'Liso',rayas:'Rayas',degradado:'Brillo',marco:'Marco dorado',bombillas:'Bombillas',madera:'Madera',neon:'Neón'},
 LET_L={normal:'Normal',elegante:'Elegante',maquina:'Máquina',fuerte:'Fuerte',divertida:'Divertida'},
 LET_I=['','⭐','🔥','❤️','👑','⚡','🌴','🍕','🍺','🥖','👕','🛒','🛋️'];
let nomDeco=false; // recuerda si el apartado «Decorar» está abierto
function nomBizHtml(h){if(h.id>=100000)return'';const C=letCfg(h.id),e=C.e,a='nomBizGuardar('+h.id+')';
 const bt=(k,v,txt,on,css)=>'<button onclick="nomBizDeco('+h.id+',\''+k+'\',\''+v+'\')" style="margin:2px;'+(on?'outline:3px solid #ffd966;':'')+(css||'')+'">'+txt+'</button>',
  fila=(t,b)=>'<div style="flex:1 1 100%;margin-top:6px"><small>'+t+'</small><br>'+b+'</div>';
 return'<div class="r" style="flex-wrap:wrap"><span style="flex:1 1 100%">🏷️ Nombre del letrero <small>(solo el letrero; vacío = el de siempre)</small></span>'
  +'<input id="nomBiz" maxlength="24" placeholder="'+LTYPES[h.ty].n+'" value="'+C.n+'" onkeydown="event.stopPropagation();if(event.key===\'Enter\')'+a+'" onkeyup="event.stopPropagation()" onkeypress="event.stopPropagation()" style="flex:1;min-width:120px;box-sizing:border-box;padding:7px 9px;border-radius:6px;border:0;font:15px system-ui">'
  +'<button onclick="'+a+'">Guardar</button>'
  +'<img alt="Vista previa del letrero" src="'+signCanvas(C.n||LTYPES[h.ty].n,LTYPES[h.ty].c,sucEmp(h),e).toDataURL()+'" style="flex:1 1 100%;width:100%;margin-top:6px;border-radius:4px">'
  +'<details'+(nomDeco?' open':'')+' ontoggle="nomDeco=this.open" style="flex:1 1 100%"><summary style="cursor:pointer;margin-top:6px">🎨 Decorar el letrero</summary>'
  +fila('Color',LET_C.map(c=>bt('c',c,'&nbsp;',e.c===c,'width:30px;height:30px;background:'+c)).join(''))
  +fila('Diseño',Object.keys(LET_S).map(k=>bt('s',k,LET_S[k],(e.s||'liso')===k)).join(''))
  +fila('Letra',Object.keys(LET_L).map(k=>bt('f',k,LET_L[k],(e.f||'normal')===k)).join(''))
  +fila('Dibujo',LET_I.map(i=>bt('i',i,i||'Ninguno',(e.i||'')===i)).join(''))
  +fila('Mover las letras',[['mx',-20,'⬅️'],['mx',20,'➡️'],['my',-8,'⬆️'],['my',8,'⬇️'],['mc',0,'Centrar']].map(m=>bt(m[0],m[1],m[2],false)).join(''))
  +fila('',bt('x','','↺ Dejarlo como al principio',false))+'</details></div>'}
// cambia un adorno (k='x' los quita todos) y vuelve a pintar la ventana sin perder el sitio ni lo escrito
function nomBizDeco(id,k,v){if(!flags.letEst||typeof flags.letEst!=='object')flags.letEst={};
 if(k==='x')delete flags.letEst[id];else{const e=flags.letEst[id]||(flags.letEst[id]={});
  if(k==='mc'){delete e.x;delete e.y}
  else if(k==='my')e.y=letLim((e.y||0)+Number(v),-32,32);
  else if(k==='mx'){const h=HOUSES[id],m=signCanvas(letCfg(id).n||LTYPES[h.ty].n,LTYPES[h.ty].c,sucEmp(h),e).maxX;e.x=letLim(letLim(e.x||0,-m,m)+Number(v),-m,m);if(!m)toast('El nombre es muy largo para moverlo a los lados')}
  else e[k]=v}
 const i=document.getElementById('nomBiz'),txt=i?i.value:null,sc=dlg.scrollTop;nomDeco=true;nomLetreros();saveGame();bizOpen(id);
 const j=document.getElementById('nomBiz');if(j&&txt!==null)j.value=txt;dlg.scrollTop=sc}
function nomBizGuardar(id){const i=document.getElementById('nomBiz');if(!i)return;const n=nomLimpia(i.value);
 if(!flags.letreros||typeof flags.letreros!=='object')flags.letreros={};
 if(n)flags.letreros[id]=n;else delete flags.letreros[id];
 nomLetreros();toast(n?'🏷️ Letrero cambiado: '+n:'🏷️ Letrero de siempre');saveGame();bizOpen(id)}
// vuelve a montar los locales cuyo letrero no está al día (p. ej. partida recién cargada)
function nomLetreros(){HOUSES.forEach(h=>{if(!h.local||!h.owned||!h.ty||!h.inner)return;if(h.signNom!==JSON.stringify(letCfg(h.id)))localIn(h,h.ty)})}
setInterval(nomLetreros,1000);
