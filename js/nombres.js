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
// cuadro «Nombre del letrero» de la ventana de gestionar local (lo llama bizHtml en tiendas-negocios.js). Los negocios de terrenos (id ≥ 100000) no tienen letrero
function nomBizHtml(h){if(h.id>=100000)return'';const n=(flags.letreros&&flags.letreros[h.id])||'',a='nomBizGuardar('+h.id+')';
 return'<div class="r" style="flex-wrap:wrap"><span style="flex:1 1 100%">🏷️ Nombre del letrero <small>(solo el letrero; vacío = el de siempre)</small></span>'
  +'<input id="nomBiz" maxlength="24" placeholder="'+LTYPES[h.ty].n+'" value="'+n+'" onkeydown="event.stopPropagation();if(event.key===\'Enter\')'+a+'" onkeyup="event.stopPropagation()" onkeypress="event.stopPropagation()" style="flex:1;min-width:120px;box-sizing:border-box;padding:7px 9px;border-radius:6px;border:0;font:15px system-ui">'
  +'<button onclick="'+a+'">Guardar</button></div>'}
function nomBizGuardar(id){const i=document.getElementById('nomBiz');if(!i)return;const n=nomLimpia(i.value);
 if(!flags.letreros||typeof flags.letreros!=='object')flags.letreros={};
 if(n)flags.letreros[id]=n;else delete flags.letreros[id];
 nomLetreros();toast(n?'🏷️ Letrero cambiado: '+n:'🏷️ Letrero de siempre');saveGame();bizOpen(id)}
// vuelve a montar los locales cuyo letrero no está al día (p. ej. partida recién cargada)
function nomLetreros(){HOUSES.forEach(h=>{if(!h.local||!h.owned||!h.ty||!h.inner)return;if((h.signNom||'')!==((flags.letreros&&flags.letreros[h.id])||''))localIn(h,h.ty)})}
setInterval(nomLetreros,1000);
