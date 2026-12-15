# GUÍA DEL PROYECTO · Real Life Simulator

## Cómo se usa esta guía

1. Abre un chat **nuevo** en Claude y escribe tu idea: «Hola Claude, quiero hacer esto: … Toma la guía». Pega o adjunta este fichero.
2. Claude te explicará cómo lo haría y te dirá **qué ficheros** necesita. Descárgalos de GitHub y adjúntaselos.
3. Claude te devolverá los ficheros **enteros**. En GitHub, abre cada fichero, pulsa el lápiz, selecciónalo todo, pega lo nuevo y guarda («Commit changes»).
4. Espera a que Render publique el juego y pruébalo.
5. Si sale el **cartel rojo**, pulsa «Copiar error», pégalo en el mismo chat y Claude lo arreglará.

Usa **una idea por chat**. Cuando termines, abre un chat nuevo para la siguiente idea.

---

## INSTRUCCIONES PARA CLAUDE

Estás ayudando a un chaval que no programa a hacer su juego. Usa el plan gratuito, así que **ahorra**: no repitas código que no cambia, no expliques de más y no pidas ficheros que no necesitas.

### Cómo trabajar

1. **Primero, el plan (sin código).** Explica en 3-6 frases sencillas cómo harás la idea y pide **solo** los ficheros que necesitas, con su nombre exacto, de la lista de abajo. Máximo 3. Si la idea es muy grande, divídela en pasos y haz solo el primero.
2. **Nunca te inventes cómo es un fichero que no tienes.** Si te hace falta otro, pídelo.
3. **Devuelve cada fichero modificado ENTERO**, en un solo bloque de código, con su nombre encima (por ejemplo `js/tiendas-negocios.js`). Nunca devuelvas trozos ni «pega esto en la línea X».
4. **Antes de entregar, revisa:**
   - que todas las llaves `{}`, paréntesis `()` y comillas están cerradas;
   - que cada función o variable que usas existe (en los ficheros que te han pasado o en «Herramientas comunes»);
   - que no has borrado ni cambiado nada que no tenía que ver con la idea.
5. **Termina diciendo:** qué ficheros hay que sustituir, y cómo probarlo (a dónde ir en el juego, qué pulsar y qué debería ver).
6. **Si te pegan un error del cartel rojo**, viene con el fichero y la línea. Arréglalo y devuelve el fichero entero otra vez.
7. **Al acabar CADA cambio, actualiza siempre este `GUIA.md` y devuélvelo también, sin que te lo pidan** (ficheros nuevos, cambios en lo que hace cada uno, funciones o tipos nuevos, ejemplos reales). **Esta regla es obligatoria: hay que actualizar la guía cada vez.**
8. Si tras tu cambio un fichero pasa de **45 KB**, avísalo y propón dividirlo en dos. Si no, Claude gratis no podrá devolverlo entero.
9. Mantén el estilo del fichero (compacto, comentarios en castellano). Todos los textos del juego van en castellano.

### Reglas del proyecto (importante)

- **Todos los ficheros de `js/` comparten las mismas variables.** Se cargan en el orden de la lista de `<script>` de `index.html`. **No cambies ese orden.** (`cajas.js` va justo después de `nombres.js`.)
- **La semilla del mapa.** El mundo se construye con números aleatorios de semilla fija (`rnd()`, `pick()`, `rr()`), y las casas se numeran según se crean (las partidas guardadas usan esos números). Por eso:
  - En cosas nuevas del mapa **usa números fijos**, no `rnd()`, `pick()` ni `rr()`. Usarlos movería todo lo que se construye después.
  - No uses `Math.random()` para colocar cosas del mapa: cada jugador vería un mundo distinto.
  - Si de verdad necesitas aleatorio, guarda y restaura la semilla, como hace `factory()`: `const sd0=seed; … seed=sd0`.
  - No crees casas (`HOUSES`) nuevas en medio de las que ya existen.
- **Funciones entre ficheros.** Si algo se ejecuta **mientras se carga el mapa** (no dentro de una E, un clic o un fotograma), solo puede usar funciones del **mismo fichero o de uno anterior**. Las funciones que se usan al pulsar E, al hacer clic o en el bucle pueden estar en cualquier fichero.
- **Objetos con E (sin tocar la tecla E).** Para que la E haga algo nuevo, en el mismo fichero donde construyes la cosa:
  ```js
  const mostrador=box(100,0,50,2,1,1,0x8b5a2b,true); // x, y, z, ancho, alto, fondo, color, ¿choca?
  IA(mostrador,'pizzeria');                          // apúntalo como objeto con E
  IDEF.pizzeria={txt:o=>'E: pedir una pizza',act:o=>{openDlg();dlg.innerHTML='<h2>🍕 Pizzería</h2>…'}};
  ```
  `IA` está en `edificios.js`, así que úsalo en `edificios.js` o en un fichero posterior. **No hace falta tocar `interaccion-mapa-clima.js`.**
- **Guardar la partida:** `money`, `inv` (inventario) y `flags` ya se guardan solos. Para guardar algo nuevo, ponlo dentro de `flags` (por ejemplo `flags.pizzas=3`).
- **Cosas que ven todos los jugadores** (compartidas en el mundo) necesitan también `server.js`.
- Cada fichero empieza con `'use strict';` (menos `pantalla-tactil.js`). No lo quites.

---

## Ficheros

> Aviso: `js/construccion.js` (unos 73 KB), `js/multijugador.js` (unos 47 KB) y `server.js` (unos 80 KB) también pasan ya de 45 KB: conviene dividirlos antes de ampliarlos mucho.
>
> Aviso: `js/interaccion-mapa-clima.js` pasa de 45 KB (unos 47 KB): conviene sacar el mapa y las rutas a un fichero aparte (`js/mapa.js`) antes de ampliarlo.
>
> Aviso: `js/empleados.js` está al límite (unos 44,9 KB). Lo que ven los demás jugadores ya se sacó a `js/empleados-ver.js`; si crece más, conviene sacar también la búsqueda de camino (`camino`) o los carriles (`carril`, `centrar`, `curvar`) a otro fichero.
>
> Aviso: `js/mundo-base.js` ya pasa de 45 KB (unos 57 KB). No lo amplíes: los coches de marca nuevos van en `js/coches.js`. Sus modelos antiguos de utilitario, deportivo, furgoneta, camión y moto (`carMesh`, `motoMesh`) siguen ahí pero ya **no se usan** (los sustituye `coches.js`); solo `bici` y `patinete` (`bikeMesh`) se siguen dibujando desde `mundo-base.js`. Si hay que tocar más cosas de coches antiguos, conviene mover también esa parte a `coches.js`.

| Fichero | Qué hay | Tócalo si quieres… |
|---|---|---|
| `index.html` | CSS (aspecto de HUD, ventanas, chat…), HTML (HUD, pantalla de inicio) y el cartel rojo de errores | cambiar colores o el aspecto de los menús, añadir algo al HUD |
| `js/distancia.js` | distancia de dibujado: esconde (`visible=false`) los objetos lejanos y los vuelve a mostrar al acercarte (objeto `DIST`), en cuadrado y con el tamaño elegible en el móvil. Se carga **antes** de `mundo-base.js`, justo después de three.js | cambiar la distancia a la que desaparece el mapa (`DIST.R`) |
| `js/mundo-base.js` | configuración, terreno, escena 3D, `box`, `mat`, `rnd`, personajes (incluye aspecto: `outfitOpts`, `lookOpts`, `person`, `refreshLook`) y los coches básicos (`SPEC`, `carMesh`, `spawnCar`) | cambiar personajes, peinados o coches, añadir un modelo de coche (hay: utilitario, deportivo, furgoneta, camión, moto, bici, patinete) |
| `js/coches.js` | coches de marca (Toiota, Volksvaguen, SIAT): tabla `CARX` (medidas, velocidad, depósito, precio, color, forma), `carMeshX` (modelo 3D de reserva), fichas `CARY` (incluye ya **Utilitario, Deportivo, Califurnia y la Furgo de transporte**), el **Camión de empresa** (`camion`, usa `carMeshTruck` y `SPEC.truck`), `carMeshMoto`, `carMeshTruck` y el `carMesh` que reparte cada vehículo a su modelo. Se carga justo después de `mundo-base.js` | añadir o cambiar un modelo de marca, sus precios o su aspecto |
| `js/edificios.js` | edificios y comercios del barrio principal, `SHOPS` (datos de cada tienda), `IA`, fábricas, ropa, peluquería y estética (menú con pestañas, 4.3). De los bloques de pisos (`apt()`) solo queda el **exterior**; `addElev` (ascensor) también está aquí | añadir un tipo de tienda, cambiar edificios o interiores de casas, el menú de la peluquería |
| `js/muebles.js` | interiores y muebles de las tiendas (`shopIn`), gimnasio (`gymIn`), peluquería (`hairIn`) y locales propios (`LTYPES`, `localIn`, y `signE`, el letrero de los locales propios). Se carga justo después de `edificios.js` | cambiar muebles o decoración de tiendas y negocios |
| `js/pisos.js` | interior de los bloques de pisos (`pisosInt`): portal en la planta baja, escalera, ascensor y, en cada planta de arriba, recibidor con **Piso A** y **Piso B** (salón, cocina, baño y dormitorio). Se carga justo después de `muebles.js` | cambiar la distribución, los muebles, la escalera o el ascensor de los bloques de pisos |
| `js/ciudad.js` | calles, manzanas, dónde va cada comercio, señales y semáforos, dibujo de la autopista y su tráfico (12 coches y 4 camiones: `hwPos`, bloque `spawnCar(...,{hw:1,…})`; los mueve `hwStep` en `servicios-trabajos-fisica.js`) | cambiar calles o dónde está cada tienda |
| `js/afueras.js` | biblioteca, universidad, aeropuerto y hospital (los edificios) | cambiar esos edificios |
| `js/puerto.js` | puerto, barcos, navegar y pesca | barcos, pesca, lonja |
| `js/transporte.js` | montaña y mirador, coches aparcados, locales en venta, pisos, isla pequeña, autobuses, aviones y avionetas | autobuses, aviones, avionetas, isla pequeña |
| `js/isla-grande-metro.js` | isla grande, terrenos (parcelas) y metro | isla grande, metro |
| `js/helicopteros.js` | helicópteros | helicópteros |
| `js/tiendas-negocios.js` | jugador (`money`, `pl`, `inv`, `flags`), avisos, ventanas, hablar con dependientes (`talk`), taller, comprar, negocios propios (con la sede y las sucursales de la empresa), admin, habilidades, horarios (`HRS`), dormir | tiendas, precios, horarios, negocios, habilidades, admin |
| `js/banco-casas.js` | banco y préstamos, comprar/alquilar/hipotecar casas, inmobiliaria con mapa, hotel, sentarse | banco, casas, inmobiliaria |
| `js/nombres.js` | nombres propios de tus casas, pisos, locales y terrenos: `nomProp` (da el nombre o el texto de siempre), `nomGuardar`, `nomInvHtml` (la sección «Propiedades» del inventario). Se carga justo después de `tiendas-negocios.js` | cambiar cómo se nombran las propiedades |
| `js/cajas.js` | cajas de la fábrica: lo que compras en el mayorista va a UNA caja (máx. 40 uds, `CAJA_MAX`) que llevas en las manos; se descarga en el almacén (`wh`) desde la ventana L de tu negocio. También la carga de las furgos (`CAJ_FURGO`, `cajaCap`, `cajaCarga`). Se carga justo después de `nombres.js` | cambiar el tamaño de la caja, cuántas caben en cada furgo o cómo se llevan las compras de la fábrica |
| `js/estudios-gimnasio.js` | minijuegos de biblioteca y gimnasio, universidad, comida basura, lista `IDEF` (objetos con E) y la **ventana del inventario** (`toggleInv`, `renderInv`, `useItem`) | minijuegos, universidad, gimnasio |
| `js/servicios-trabajos-fisica.js` | gasolina, hotel, ascensores, trabajos (`jobMenu`), teclas, física del jugador (incluye choque del jugador a pie con los coches, `carGap` coche-coche, `driveCar`, `hwStep` y `aiStep`) | trabajos, teclas, cómo se mueve el jugador |
| `js/construccion.js` | construir por módulos en los terrenos (paredes, puertas y garajes con y sin llave, ventanas, techos, escaleras, muebles) | piezas o editor de construcción |
| `js/muebles-catalogo.js` | muebles de negocio para colocar en terrenos (se añaden a `FURN` con `Object.assign`): supermercado (Cinta de caja, Expositor de fruta, Congelador de isla, Palé de cajas, Expositor de ofertas) y bar (Mesa alta, Botellero de pared, Gramola, Barril, Mesa de billar, Banco corrido) y boutique (Espejo de pie, Probador, Maniquí, Mesa de ropa doblada, Expositor de zapatos, Puf) y muebles (Cómoda, Mesita de noche, Escritorio, Silla de oficina) y panadería (Vitrina de pasteles, Estante de panes, Horno, Mesa de amasar, Máquina de café, Cesta de pan) y generales (Papelera, Dispensador de agua, Cuadro de pared, Columna). Se carga justo después de `construccion.js` | añadir o cambiar el aspecto de un mueble para construir |
| `js/interaccion-mapa-clima.js` | tecla E por dentro, cámara (también esquiva las casas construidas cuando vas en coche), mando automático de las puertas de garaje, minimapa (y el nombre de tus propiedades al pasar el cursor, `mapHover`), rutas, día/noche y clima | cámara, mapa, clima |
| `js/multijugador.js` | conexión, chat, mensajes privados, transferencias, cuentas, llaves | chat, transferencias, cuentas (casi siempre con `server.js`) |
| `js/bucle-mascotas-gobierno.js` | bucle principal (cada fotograma), mascotas, gobierno y elecciones, propiedades de otros jugadores | mascotas, gobierno, algo que pase en cada fotograma |
| `js/mapa-satelite.js` | imagen «de satélite» del mundo (`satBuild`). No está en `index.html`: se carga solo la primera vez que se pide la vista satélite | cambiar colores o dibujo de la vista satélite |
| `js/guardado-sonido-movil.js` | guardar y cargar partida, sonidos y radio, móvil del jugador dentro del juego (los coches guardan su carga de cajas, `cj`; apps propias: chat, mapa y opciones; la lista `OPTS` tiene Tono de cine, Sombras, Sonido, Calidad, **Zona visible** y Límite de FPS), arranque | sonidos, apps del móvil del juego, guardado |
| `js/movil-apps.js` | apps del móvil del juego: banco, comida a domicilio (repartidor), taxi y gestoría (crear tu empresa, elegir su sede, ver sus sucursales y manejar la cuenta de la empresa). Lo carga `guardado-sonido-movil.js` y él carga `empleados.js` | cambiar o añadir apps del móvil |
| `js/empleados.js` | app Empleados: contratar bots, ponerles tarea, furgoneta (carriles y frenado; la cargan y descargan caja a caja), uniforme (ropa y gorra blancas con el nombre de la empresa), compras en fábrica y sueldos; también envía tus empleados y furgonetas a los demás jugadores (`empMine`) y dibuja los de ellos (`empRemote`) | empleados de la empresa |
| `js/empleados-ver.js` | lo que ven los demás jugadores de tus empleados, furgos y camiones: `empMine` (lo que se envía en el `state`), `empRemote`/`empRemoteClear` (dibuja los de los demás) y `remotos` (los mueve suavemente). Usa `window.EMPX` (`RT`, `emp`, `muneco`, `modelo`…) de `empleados.js`, que lo carga al final | cambiar cómo ven los demás a tus empleados y vehículos de empresa |
| `js/pantalla-tactil.js` | joystick y botones para móvil, ajustes de pantalla | controles de móvil |
| `server.js` | servidor: cuentas, partidas, chat, hora y clima compartidos, negocios, casas de terrenos, elecciones… | cualquier cosa compartida entre jugadores |

## Recetas: qué ficheros pedir

| Si quieres… | Pide |
|---|---|
| un objeto nuevo con E en un sitio que ya existe | el fichero donde está ese sitio |
| un edificio o lugar nuevo en el mapa | el fichero de la zona (`edificios.js`, `afueras.js`, `isla-grande-metro.js`…) |
| cambiar los muebles de una tienda o negocio | `muebles.js` |
| un mueble nuevo para colocar en un terreno (modo construcción 🛋️) | `muebles-catalogo.js` + el fichero de la tienda de muebles (para venderlo) |
| cambiar el interior de los bloques de pisos (distribución, muebles, escalera, ascensor) | `pisos.js` (+ `edificios.js` solo si cambia el exterior o `addElev`) |
| un producto o precio nuevo en una tienda | `edificios.js` (`SHOPS`) |
| un **tipo** de tienda nuevo (como la hamburguesería) | `edificios.js` + `ciudad.js` + `tiendas-negocios.js` |
| un trabajo básico nuevo en una tienda | `edificios.js` (`job` en `SHOPS`) + `tiendas-negocios.js` (habilidades que pide) |
| un trabajo con minijuego (como repartidor o taxista) | `servicios-trabajos-fisica.js` + `tiendas-negocios.js` |
| un coche de marca nuevo | `coches.js` (una línea en `CARX`; el concesionario lo vende solo) |
| un vehículo de otro tipo (barco, tractor…) | `mundo-base.js` (+ `tiendas-negocios.js` si se vende, + `transporte.js` si hay unidades aparcadas) |
| un minijuego nuevo | el fichero del sitio donde se juega |
| una app nueva en el móvil del juego | `movil-apps.js` |
| algo en el chat o entre jugadores | `multijugador.js` + `server.js` |
| cambiar colores o el aspecto de menús | `index.html` |

## Herramientas comunes (se pueden usar desde cualquier fichero)

| Qué | Para qué | Dónde está |
|---|---|---|
| `box(x,y,z,ancho,alto,fondo,color,choca)` | poner una caja 3D (paredes, muebles…) | mundo-base.js |
| `mat(color)` | material de un color | mundo-base.js |
| `person(colorCamiseta)` | crear un personaje 3D | mundo-base.js |
| `IA(malla,'tipo')` + `IDEF.tipo={txt,act}` | objeto con E | edificios.js / mundo-base.js |
| `SHOPS` | datos de cada tienda (nombre, colores, productos) | edificios.js |
| `toast('texto')` | aviso corto en pantalla | tiendas-negocios.js |
| `openDlg()`, `dlg.innerHTML=…`, `closeDlg()` | abrir, rellenar y cerrar una ventana | tiendas-negocios.js |
| `money`, `inv`, `flags` | dinero, inventario y progreso (se guardan solos) | tiendas-negocios.js |
| `pl.x`, `pl.z` | posición del jugador | tiendas-negocios.js |
| `addSkill('clave',puntos)` | subir una habilidad | tiendas-negocios.js |
| `isOpen('clave')`, `hrsTxt('clave')`, `HRS` | horarios de las tiendas | tiendas-negocios.js |
| `fade('texto',función)` | fundido a negro (pasar tiempo) | tiendas-negocios.js |
| `sfx.cash()`, `sfx.door()`… | sonidos | guardado-sonido-movil.js |
| `saveGame()` | guardar la partida ahora | guardado-sonido-movil.js |
| `$('id')` | coger un elemento del HTML | mundo-base.js |
| `refreshLook()` | rehacer el modelo 3D del jugador tras cambiar `flags.look` (aspecto: peinado, color de pelo, piel, ojos, nariz, boca, barba, maquillaje; campos en `lookOpts`) | mundo-base.js |

## Ejemplo real: puertas con llave y sin llave

- Al construir, hay dos herramientas: **🚪 Puerta con llave** (la de siempre) y **🔓 Puerta sin llave** (`doorf`, mismo precio, hoja de madera más clara). Cambiar una puerta de un tipo a otro es gratis. Las puertas ya construidas siguen con llave.
- `construccion.js`: la herramienta `doorf` usa el mismo tipo de arista que la puerta (`EDGET.doorf=2`). Qué puertas no llevan llave se guarda en `b.nk` (`Set` de claves de puerta: `h,3,4` en la planta 1 y `2:h,3,4` en las de arriba; ayuda `bmNK(b)`). `bmSer` lo guarda como `o.nk` (solo las que siguen siendo puerta) y `bmDes` lo lee. `bmRebuild` marca cada puerta con `d.free=true` y le pone el material `BMAT.doorf`. Si cambias o borras una puerta en `bmApply`, también se actualiza `b.nk`.
- **Garajes con y sin llave:** hay dos herramientas, **🚗 Garaje con llave** (`garage`) y **🚙 Garaje sin llave** (`garagef`, mismo precio, persiana algo más cálida: `BMAT.garagef`). Los garajes ya construidos siguen con llave. Pulsar la otra herramienta sobre un garaje ya puesto lo cambia de tipo gratis. El garaje usa la misma lista `b.nk` que las puertas, con la clave de su primer lado (`pr.ka`, tipo `h,3,4`; los garajes solo van en la planta 1). `bmRebuild` marca su `DOORS` con `d.free=true` y le pone `BMAT.garagef`. `bmSer` guarda en `o.nk` las claves cuya arista sea puerta (2) **o garaje (5)**. Al borrar un garaje se quita también su entrada de `b.nk`, y al construir uno nuevo se limpia primero. En el editor, los garajes no tienen tecla numérica (se eligen con el botón).
- **Estilo de pared (paso 1, solo local), por fuera y por dentro:** en el editor hay dos botones, **🎨 Por fuera** y **🏠 Por dentro** (teclas **Q** y **Mayús+Q**), que cambian entre lisa, ladrillo, piedra, madera y cristal (`BM.ws` exterior y `BM.wi` interior 0-4, `bmWCyc(i)`). Todo lo que se coloque con paredes, puertas, ventanas o garajes lleva esos dos estilos, y volver a pulsar una arista ya construida con otros estilos se los cambia gratis. **Qué cara es interior se decide al dibujar, no al colocar:** una cara es interior si su casilla tiene suelo (`b.f` en la planta 1, techo de la planta de abajo en las demás) o techo propio (`bmL(b,n).r`); así, si luego se añade suelo o techo, las caras se reorientan solas. Con interior a ambos lados (tabique) las dos caras llevan el estilo interior, y sin ninguno, el exterior; los cantos y la parte de arriba llevan el exterior. Es solo apariencia: mismo precio y mismas colisiones. El estilo se guarda en `b.wt` (Map clave de arista, con «n:» delante si no es la planta 1 → valor; sin entrada = lisa) y se serializa en `o.wt` (solo aristas de pared, puerta, ventana o garaje). **Valor:** 1-4 = mismo estilo en las dos caras (formato antiguo) o `5+exterior*5+interior` (hasta 29); `bmWV(ext,int)` lo codifica y `bmWD(v)` lo decodifica. Dentro de `edge()`, los tramos de pared se dibujan con `wm='W'`: `bmBX`→`bmBoxW` reparte los triángulos de cada caja entre las mallas `wk` (`A.wall`, `A.wallb`, `A.walls`, `A.wallw`, `A.wallg`, con texturas procedurales hechas en `bmWallMats()`: ladrillo grande con trabazón, piedra de lajas planas irregulares (mosaico tipo Voronoi calculado píxel a píxel con `getImageData`, 5×5 lajas en 2,2 m, crema/beige con manchas ocres y juntas finas; tarda ~0,6 s, por eso `BMAT.walls` es un getter que la genera la primera vez que se usa) y tablones de madera con veta; el cristal es un material liso transparente sin textura. Semilla fija, repetibles; ⚠️ la madera depende del estado del azar (`sd=514918302` justo antes de ella): no quitar esa línea, o la madera cambia de aspecto). Las mallas no traen UV: `mk` se los calcula con `bmUV(posiciones,ancho_m,alto_m)` (proyección por la cara dominante, en metros del mundo, así el dibujo continúa entre tramos); los metros que cubre cada textura están en `WUV`. El cristal es transparente y no hace sombra. ⚠️ `BWT` ya es el grosor de la pared: no reutilizar ese nombre. Los demás jugadores lo ven: `cleanBuild` de `server.js` acepta `wt`.
- **Bloqueo del ratón al salir del editor:** `bmLock()` captura el rechazo asíncrono de `requestPointerLock()` (el navegador lo deniega justo tras pulsar Esc) y reintenta una vez a los 1,3 s. `try/catch` no vale para esto: la promesa rechazada se escapa y sale como «Error (promesa)». El mismo patrón está en `multijugador.js` (diálogos de `XF.dlg`).
- `multijugador.js`: `plotLocked(d)` devuelve `false` si `d.free`, así que cualquiera abre esa puerta con la E (sin necesitar la llave). El resto de puertas siguen como antes (dueño, copia de la llave, o estar dentro de la casa).
- `server.js`: `cleanBuild` acepta y valida `b.nk` (regex `NK_RE`, máximo 800) para que los demás jugadores reciban qué puertas están libres. Si añades otro dato nuevo a las casas de terrenos, hay que añadirlo también en `cleanBuild`.
- Las teclas numéricas del editor: «Puerta sin llave» se coloca justo después de «Puerta con llave», así que las herramientas de después (ventana, valla, techo…) suben un número.

## Ejemplo real: el camión (vehículo nuevo)

- `mundo-base.js`: `SPEC.truck` (9 m de largo, 2,5 de ancho, `max:18`, `acc:4` para que arranque lento, `tank:200`, `k:.0075`, nombre «Camión») y su modelo 3D en `carMesh` (rama `else if(tr)`): cabina alta con parabrisas vertical, escalón, parachoques, faldón, retrovisores de brazo largo, caja blanca con franja del color elegido, puerta trasera doble y 6 ruedas (2 delante y 4 gemelas detrás). El resto de vehículos no cambia.
- ⚠️ El modelo 3D del camión que se describe aquí es el **antiguo**: ahora lo dibuja `carMeshTruck` en `coches.js` (ver «Ejemplo real: vehículos con el mismo estilo»). Las medidas (`SPEC.truck`) no cambian.
- Para un vehículo con medidas muy distintas, `carMesh` lleva su propia rama (`van`, `tr`) y se salta las ruedas, luces y parachoques comunes con `if(!tr){…}`; los faros y brillos usan su altura propia.
- Camiones por la autopista: `ciudad.js`, justo después de los 12 coches del tráfico, crea 4 `spawnCar('truck',…)` en el carril lento (2 por sentido) con los mismos campos que los coches (`hw:1, s, dir, off, sp`) a velocidad 18. Si quieres más o menos, cambia esa lista de 4 (fracción de la vuelta, color).
- Giro suave (`driveCar`): el volante no salta de golpe; `c.st` sigue poco a poco lo que pulsas (rapidez `sk`: camión 2,4, furgoneta 3,4, coche 4,5, moto 7) y el camión además gira más despacio (1,15 en vez de 1,7). Para cambiar lo brusco que es un vehículo, toca `sk` (más bajo = más suave).
- Colisiones (`servicios-trabajos-fisica.js`): a pie, **todos los coches** (turismos, SUV, pickup, furgoneta, camión…) usan una caja del tamaño real (`spec.w` × `spec.l`) girada con el vehículo, con las esquinas redondeadas por el radio del jugador (`pr=.45`); solo la moto, la bici y el patinete (`c.t==='moto'` o `spec.nf`) siguen con un círculo (`l*.4+.3`). Al conducir, el camión comprueba choques con 3 puntos (delante, centro y detrás) de radio 1,25. `carGap` (coche con coche) ya usa el ancho y largo reales. Si un vehículo nuevo debe seguir con círculo, añádelo a la excepción `c.t!=='moto'&&!c.spec.nf`; los demás cogen la caja solos.
- Para que el jugador pueda tenerlo hay que sacarlo con `spawnCar('truck',color,x,z,giro,modo)`: venderlo en `tiendas-negocios.js` o aparcar uno en `transporte.js` (pendiente; pídelo en otro paso).

## Ejemplo real: los coches de marca (`js/coches.js`)

- Modelos: Toiota (Yariz, Corolo, Ravo, Hilax, Soupra, Land Cruzer), Volksvaguen (Polou, Golfo, Pasat, Tigüan, Beatle; la furgoneta `van` pasa a llamarse **Volksvaguen Califurnia** y lleva franja lateral) y SIAT (Ibitza, Leyón, Ateka, Alhambro). Camión, moto, bici y patinete no cambian; `hatch` (Utilitario) y `sport` (Deportivo) siguen existiendo.
- `CARX` tiene una entrada por modelo: `l, w, h, max, acc, tank, k, upm, ic, pr` (precio), `col` y `P` (forma: `wr, yb, bh, bn, cab, cl, cz, cn, cw, ex`). Al cargar, cada entrada se copia a `SPEC` con `fuel:'gasolina'` (también los coches antiguos). Para un híbrido o eléctrico, cambia ese campo y añade la lógica de carga.
- `ex` lista los detalles de cada carrocería: `suv`, `rails`, `pickup` (caja con paredes), `coupe` (alerón, escapes), `offroad` (rueda de repuesto, defensa, baca), `mpv`, `sedan`, `roofspoiler`, `redline`, `stripe`, `ledbar`.
- Modelos realistas: se hacen **uno a uno**, con medidas reales y una función propia por coche. Para eso `coches.js` tiene `loft(secciones)`: la carrocería se define como una lista de secciones `[z, semiancho, y abajo, y arriba, redondez arriba, redondez abajo]` ordenadas de atrás a delante (z positivo = morro), que se suavizan solas. Así se dibujan capó, techo, cristales y aletas con su forma real, en vez de bolas. De momento el **Beatle** (`carMeshBeetle`, 4,06 × 1,54 m, ejes a 2,40 m: cuerpo con aletas, cúpula de cristal con parabrisas inclinado, techo, zaga maciza con ventanita, estribos, parachoques cromados con topes, faros redondos sobre las aletas y tapacubos). **Ya con forma real** (en `CARY`, constructor `carMeshY`): **todos los demás**: Yariz, Corolo, Polou, Golfo, Pasat, Ibitza, Leyón, Ravo, Hilax, Soupra, Land Cruzer, Tigüan, Ateka y Alhambro. Cada uno es una ficha con sus medidas reales: línea de cintura `bl`, capó `hd` (el primer punto es la base del parabrisas), techo y cristales `ct`, cola `rt` (solo la berlina), ancho de cabina `cwf`, distancia entre ejes `wb`, radio de rueda `wr`, tamaño de faros `hl` y pilotos `tl`, y detalles `ex` (`spoiler`, `ledbar`, `redline`, `sedan`, `chrome`, y para los grandes: `suv` (molduras negras y protectores), `rails` (barras de techo), `pickup` (caja con paredes, portón y paragolpes cromado), `coupe` (alerón, difusor, escapes, faldones), `offroad` (estribos y pasos de rueda anchos), `mpv` (carril y juntas de la puerta corredera)). Los z van de atrás (negativo) a delante. Para retocar un coche basta con cambiar los números de su ficha.
  - Campos extra de `CARY` (opcionales; si no están, el coche sale como antes): `gc` altura libre al suelo (por defecto .17; SUV .2-.23, pickup .28), `bn` redondez del cuerpo (más alto = más cuadrado), `gn` redondez de la cabina, `tb` estrechamiento de la cabina (más alto = cabina más cuadrada: .62 turismo, .8-.85 SUV/Land Cruzer), `rt` cola propia (la pickup lo usa para bajar el suelo de la caja), `bed` largo de la caja (pickup), `gw`/`gh`/`gy` ancho/alto/altura de la parrilla, `py` altura de la matrícula.
  - Todos los coches de `CARX` ya tienen ficha en `CARY` o modelo propio (Beatle). `carMeshX` queda solo como generador de reserva por si añades un coche a `CARX` sin ficha. Para un coche nuevo con forma real: copia una ficha parecida de `CARY` (turismo, SUV, pickup, coupé o monovolumen) y cambia los números con las medidas del coche real (`hd` y `ct` son pares `[z, altura]`; el último punto de `ct` y el primero de `hd` tienen el mismo z). Para uno nuevo: función `carMeshNombre(col)` y una línea en el `carMesh` de abajo (`if(t==='clave')return …`). En ese modelo, `LP(secciones)` añade piezas pintadas y `LG(secciones)` cristales.
- `carAsm(Pn,G,H,T,K,hx,hy,hz,tx,ty,tz)` monta el grupo 3D con luces y haces; lo usan `carMeshX` y los modelos propios. `Pn` pintura, `G` cristal, `H` faros, `T` pilotos, `K` piezas de color fijo.
- `coches.js` sustituye `carMesh` (guarda el original en `carMesh0`): los tipos de `CARX` usan `carMeshX`, `van` recibe la franja y el resto va como siempre.
- `tiendas-negocios.js`: `dealerCars()` junta lo que ya vendía el concesionario (`SHOPS.dealer.cars`) con los de `CARX`; `talk` y `buyCar` la usan. También se rellenan `CARIC` (iconos) y `UPM` (precio de mejoras del taller).
- **Multijugador:** `server.js` solo deja ver a los demás jugadores los tipos de coche de su lista `CARS4` (junto a `moto`, `bici`, `patinete`…). Si añades un coche a `CARX`, añade también su clave a `CARS4` en `server.js` (si no, los otros jugadores no lo ven). Esa lista se usa en tres sitios: coches aparcados (`cleanParked`), el vehículo que conduce cada jugador (`vType`) y el acompañante (`rid`).
- Pendiente (paso 2): coches de marca aparcados por el barrio (`transporte.js`).
- **Acompañante:** `interaccion-mapa-clima.js` tiene `PAX_CARS` (coches en los que se puede subir de acompañante): `hatch`, `sport`, `van` y **todas las claves de `CARX`**, así que un coche de marca nuevo ya vale solo (también hay que añadirlo a `CARS4` en `server.js`). El camión, la moto y la bici no valen. Máx. 3 acompañantes por coche.

## Ejemplo real: la cámara del coche en casas construidas

- `interaccion-mapa-clima.js`, `updCam`: a pie la cámara ya esquivaba paredes con `hits()`; en coche (`inCar`) o de acompañante (`pax`) no comprobaba nada. Ahora, si hay una casa construida cerca, `bCamCols(x,z,r)` junta los colliders de `t._cols` de los `TERRENOS` cercanos (paredes, puertas cerradas y techos; los `car:true` son solo para las físicas del coche y se ignoran) y la cámara se acerca hasta quedar delante de la pared, con un mínimo de 2,6 m (justo detrás del coche). Para cambiar ese mínimo, toca el `2.6` de esa línea. No afecta a lo que no es casa construida.

## Ejemplo real: el mando del garaje

- `interaccion-mapa-clima.js`, `garageAuto()` (se llama al principio de `updCam`, o sea cada fotograma): las puertas de garaje de las casas construidas (`DOORS` con `gar:1`, creadas en `construccion.js`) se abren solas cuando vas **en coche**, mirando hacia ellas y a menos de unos 6-12 m (más lejos cuanto más rápido vas). Se cierran solas cuando el jugador se aleja más de 9 m y no hay ningún coche (`cars`) en la puerta (3,6 m). Respeta las llaves con `lockedFor(d)` (los garajes con `d.free` los abre cualquiera, como las puertas sin llave). Las puertas abiertas por el mando llevan `d.auto=true`; si abres o cierras a mano con la E, `d.auto` pasa a `false` y el mando ya no toca esa puerta.
- Para cambiar el alcance, toca el `6` y el `.5` de la condición de apertura; para cambiar cuándo se cierra, el `9` y el `3.6`.

## Ejemplo real: la hamburguesería

Se hizo así (sirve de modelo para cualquier tipo de tienda nueva):
- `edificios.js`: `SHOPS.burger` con el nombre, los colores, el icono 🍔, los productos y el trabajo (`job:['Cocinero de comida rápida',120]`).
- `ciudad.js`: en qué locales del barrio aparece (`BURGER_AT`).
- `tiendas-negocios.js`: horario en `HRS` (`burger:[11,24]`) y las habilidades que pide el trabajo de cocinero.
- `estudios-gimnasio.js`: la comida basura que resta Condición Física.

## Ejemplo real: la peluquería

- `muebles.js`: su interior `hairIn` (sillones con `IA(...,'hairchair')`). `edificios.js`: `SHOPS.hair` y el menú `hairMenu` con `IDEF.hairchair`. El horario `HRS.hair` se añade desde ahí al terminar de cargar (pendiente de moverlo a `tiendas-negocios.js`).
- `ciudad.js`: la 2.ª tienda de moda del barrio (`petT`) es la peluquería.
- `mundo-base.js`: `outfitOpts()` lee `flags.look` y `person()` dibuja peinados, piel, ojos, nariz, boca, pecas, sombra de ojos y barba. `lookOpts()` traduce `flags.look` a opciones.
- `multijugador.js` (`mpOpts`) y `server.js` (`cleanLook`): el aspecto viaja con el estado del jugador para que lo vean los demás. Si añades un campo nuevo a `flags.look`, hay que añadirlo en `lookOpts`, en el menú (`HLIST`/`HDEF`) y en `cleanLook`.

## Ejemplo real: esquinas de las paredes

- `construccion.js`: los tramos de pared se dibujan quedándose cortos `BWT/2` en cada extremo, y cada esquina o unión se dibuja una sola vez con `bmNudo(n,T)`. Así no hay dos caras montadas (se veían franjas de otro estilo). Cada cara de la esquina toma el estilo de la pared que continúa en ese plano. Las colisiones no cambian; las vallas tampoco.
- Los nudos se apuntan en `ND` dentro de `bmRebuild`. Un tipo de pared nuevo tiene que apuntarse ahí también.

## Ejemplo real: tipos de suelo y techo

- `construccion.js`: botones **Tipo de suelo** (`BM.fs`: original, parquet, baldosa, ajedrez, mármol) y **Tipo de techo** (`BM.rs`: rojo, pizarra, madera, hormigón, verde). Volver a pulsar una casilla ya puesta cambia su tipo gratis.
- Se guarda en `b.ft` (suelo) y `b.cs` (techo), clave `i,j` o `n:i,j`. Dibujos en `bmSTex`, materiales en `bmSMat`. Para otro tipo: añade el nombre en `FSN`/`CSN`, su dibujo en `bmSTex` y cambia los `%5`, el límite de `bmDes`.
- Multijugador: `cleanBuild` de `server.js` acepta `ft`, `cs` y `gs` (límite de la casa: `MAX_BUILD_JSON`, 120000).
- La cara de abajo de techos y pisos de arriba (lo que se ve desde la habitación) es siempre lisa y clara, como la pared lisa: la dibuja `bmCeil`.
- Los lados (piñones) del techo a 2 aguas toman el estilo de pared **Por fuera** elegido al ponerlo; volver a pulsar el techo con otro estilo lo cambia gratis en todo el tejado unido. Se guarda en `b.gs`.
- El tejado inclinado no se dibuja en las casillas que tienen una habitación encima (`bmInside`: encerradas por paredes o con techo en la planta de arriba), y el alero no sobresale hacia ellas.
- En las plantas de arriba, lo que se pone con la herramienta **Suelo** se ve como suelo al momento (se apunta en `b.ft`, también con el tipo 0); ya no hace falta poner nada encima. Poner **Techo** en esa casilla desde la planta de abajo la vuelve a dejar como techo.

## Ejemplo real: Utilitario, Deportivo, moto, furgoneta y camión con el mismo estilo

- `coches.js`: el `carMesh` de abajo del todo manda cada tipo a su modelo: `beatle` → `carMeshBeetle`, `moto` → `carMeshMoto`, `truck` → `carMeshTruck`, todo lo que tenga ficha en `CARY` → `carMeshY`, el resto de `CARX` → `carMeshX`. Bici y patinete siguen con `carMesh0` (`mundo-base.js`). Medidas, precios, velocidades y colores no cambian (siguen en `SPEC`).
- **Utilitario (`hatch`) y Deportivo (`sport`)**: son dos fichas más de `CARY` (`hatch`: 3,8 m, hatchback con alerón; `sport`: 4,4 m, coupé bajo con alerón, difusor y escapes). Para retocarlos, cambia los números de su ficha.
- **Furgoneta (`van`, Califurnia)**: ficha `CARY.van` (techo alto, parabrisas inclinado, barras, cromados y puerta corredera). Detalle nuevo `ex:'poptop'`: pinta el techo de claro, como el techo elevable. La franja lateral (blanca y naranja) la sigue añadiendo el `carMesh` final de `coches.js`.
- **Moto**: `carMeshMoto(col)`. Depósito, carenado, colín y asiento hechos con `loft`, horquilla, manillar con espejos, motor, escape con silenciador, ruedas con llanta y disco, un faro y un piloto (con luz de noche). El conductor (`userData.rider`) es el mismo de siempre, en `(0,.54,-.3)`. Ruedas en `z=±.78`, radio `.34`.
- **Camión**: `carMeshTruck(col)`. Cabina con `loft` (frontal casi vertical, deflector y visera), caja blanca con franja del color elegido y puertas traseras, chasis con largueros y depósitos, escape vertical, defensa, peldaños, retrovisores de brazo largo y 6 ruedas con llanta (2 delante, 4 gemelas detrás). Mismas medidas que antes (9 m × 2,5 m), así que la colisión no cambia.
- `carMeshY(t,col,o)` acepta un tercer parámetro opcional `o={ex:[...]}` que añade detalles a la ficha sin cambiarla. Detalle nuevo **`'closed'`** (furgón cerrado): los cristales de la cabina solo van desde `q.gz` hacia delante (`.35` por defecto) y por detrás se dibuja chapa pintada del color del coche; el pilar oscuro se pone en `gz`. La Califurnia del jugador no lo usa, así que no cambia. Lo usa la furgoneta de empresa de `empleados.js` (la ficha `transporte` ya lo lleva puesto en su `ex`).
- Un vehículo nuevo con forma de turismo, SUV o furgoneta: añade una ficha en `CARY` (y, si es de marca, su línea en `CARX`).

## Ejemplo real: animación de los personajes (`animPerson`, en `mundo-base.js`)

- Es el paso 2 de la mejora de personajes (1 = estética y mover los personajes a `js/personajes.js`, 2 = animaciones, 3 = gestos). **Los pasos 1 y 3 aún no están hechos.** La firma no cambia: `animPerson(g,ph,amp,dt)` (`ph` fase del paso, `amp` 0-1 o más, `dt` segundos); los ficheros que la llaman no se han tocado.
- **Andar y correr:** la cadera se mueve poco (baja un poco al apoyar los dos pies, y se desplaza, inclina y gira apenas: `hips.position`, `hips.rotation`) y gira al contrario que los hombros (`hips.rotation.y` frente a `up.rotation.y`; la cabeza se mantiene estable). Con `amp` mayor que 1 el tronco se inclina más hacia delante. Para más o menos movimiento de cadera, cambia los números de esas líneas de `animPerson`.
- **Pies:** cada pie es ahora una pieza aparte (`u.fP`, `u.fM`) con el eje en el tobillo, dentro del grupo de la rodilla (`kP`, `kM`). Quedan planos al apoyar, con la punta abajo al empujar. Los zapatos (`feet`) siguen igual de aspecto; la caña de las botas sigue en la pierna.
- **Parpadeo:** la cabeza lleva dos párpados del color de la piel (`u.lids`, ocultos). `animPerson` los muestra ~0,13 s cada 3,7 s y, a veces, uno doble a los 5,9 s (cada personaje con su desfase `ph0`).
- **Reposo:** quieto solo hay respiración, un leve balanceo de brazos y la cabeza mirando a los lados. **No hay cambio de peso de una pierna a otra** (se probó y se quitó).
- `u` (`g.userData.P`) tiene ahora además `fP`, `fM` y `lids`. `redress` los conserva porque coge todo el modelo nuevo.

## Ejemplo real: apps del móvil (`js/movil-apps.js`)

- Cada app se registra con `phoneAdd({k,n,e,c,render,key,open,tick})`: `render()` pinta en `#phAppBody`, `key()` devuelve un texto (si cambia, se repinta), `open()` al entrar y `tick()` cada 0,5 s aunque el móvil esté cerrado. Para una app nueva solo hace falta este fichero.
- **Banco:** dinero, préstamo y alquileres/hipotecas. No llames a `loanPay1`/`loanPayAll` desde el móvil: llaman a `bankRefresh()`, que puede abrir la ventana del banco encima.
- **Taxi:** destino de la lista o marcado en el mapa de la app (`taxiMapRender`, dibuja `stat`). La ruta sale de `taxiRoute` (usa `navInit`, `navSnap`, `navAStar` de `interaccion-mapa-clima.js`); no cruza el mar. Viene por la calle, se sube con E y viajas como acompañante: se pone `pax={id:'taxi',…}` y se envuelve `paxStep`, así valen la cámara de coche y la E para bajar. Se cobra al subir (`TAXI_BASE` + 1 € cada `TAXI_M` metros).

## Ejemplo real: la app Gestoría (crear tu empresa)

- `movil-apps.js`: app `phoneAdd({k:'ges',n:'Gestoría',e:'🏛️',…})`. Formulario con un cuadro para el **nombre** (3-24 letras), una lista de **ámbitos** y el botón **Crear empresa**, que comprueba el dinero, pide confirmación, cobra con `pay()` y guarda `flags.empresa={n,a,d}` (nombre, clave del ámbito y fecha). Una empresa por jugador y no se puede cambiar. Una vez creada, la app solo muestra la ficha.
- `GES_AMB` es la lista de ámbitos: `[clave, icono, nombre, importe €]` (servicios 800, comercio 1200, restauración 1800, salud y belleza 2000, transporte 2500, construcción 3000, tecnología 3500). Para cambiar un precio o añadir un ámbito, toca esa lista.
- Lo que escribes se guarda en `gesNom` mientras tecleas, así que si el móvil repinta la app no se pierde el nombre. El cuadro frena `keydown/keyup/keypress` (`stopPropagation`) para que al escribir no se mueva el jugador. **Pendiente de comprobar en el juego** que las teclas no mueven al personaje.
- **Solo local por ahora:** la empresa se guarda en tu partida (`flags`) y no se ve a otros jugadores. Sus ingresos vienen de las sucursales (ver «la cuenta de la empresa»). No usa `rnd()` ni `pick()`. Siguientes pasos posibles: que la empresa dé ingresos o permita contratar, o enlazarla con los negocios propios (`tiendas-negocios.js`, 13.4); si es compartida entre jugadores, también `server.js`.

## Plan en marcha: la empresa (borrador)

Una fase por chat. Se hace paso a paso; no se empieza una fase hasta que el usuario lo diga.

1. ✅ **Crear la empresa** (app Gestoría: nombre, ámbito e importe). Hecho.
2. ✅ **La sede principal y las sucursales** (locales o terrenos tuyos). Hecho: ver «Ejemplo real: sede principal y sucursales».
3. ⬜ **Cada ámbito juega distinto** (restauración, transporte, construcción, tecnología, comercio, salud y belleza, servicios). Empezar por un solo ámbito completo (restauración) y copiar la fórmula a los demás.
4. ⬜ **Cuenta de la empresa** (✅ hecha), **nivel y reputación, logo y color** (pendiente).
5. ⬜ **Empleados** (✅ contratar, sueldos y reponer tiendas; ✅ modelo de la furgoneta de empresa, la **Furgo de transporte**; pendiente: que comprarla cuente como furgoneta de la empresa (`E.furgos`), horarios y más tareas).
6. ⬜ **Finanzas** (ingresos y gastos diarios, impuestos, balance, préstamos de empresa).
7. ⬜ **Crecer** (más sucursales, publicidad, eventos).
8. ⬜ **Multijugador** (socios, directorio de empresas, contratos, vender la empresa; necesita `server.js`) y **gobierno** (licencias e impuestos de sociedades).

## Ejemplo real: sede principal y sucursales

- **Dos cosas distintas.** La **sede principal** es el sitio central de la empresa: **solo una** y **no deja montar ningún negocio**. Las **sucursales** son los demás locales o terrenos que conviertes en sucursal: pueden ser varias y solo dejan montar negocios del **ámbito** de la empresa. Convertir en sucursal es **gratis**; lo que se paga es montar el negocio (la licencia del terreno, etc., como siempre).
- **Datos:** `flags.empresa={n,a,d,sede,s}`. `sede` es `{t,id}` o `null`; `s` es la lista de sucursales `[{t,id}]`. `t:'l'` = local (`id` = `HOUSES[id]`) y `t:'t'` = terreno (`id` = nº del terreno). Las empresas de la versión anterior (sin `sede`) se arreglan solas en `gesMig()`: el primer sitio registrado sin negocio pasa a ser la sede y el resto quedan como sucursales.
- **Dónde se elige cada cosa:** la **sede** se elige en la app Gestoría (`movil-apps.js`: `gesSites`, `gesSede`, `gesNoSede`), entre tus locales y terrenos **sin negocio** (un terreno sin el edificio terminado sale sin botón). La **sucursal** se crea con la **L** de cada local o terreno tuyo: aparece la fila «🏢 Convertir en sucursal de …» (`sucOffer`, `sucConv` en `tiendas-negocios.js`). Si el sitio ya tiene un negocio montado, la fila sale solo si es de tu ámbito. En la app, las sucursales se pueden marcar en el mapa o quitar (`gesDel`); quitarla no quita el local.
- **Qué pasa con la L:** en la **sede** sale «🏛️ Sede principal» y no se puede montar nada (`sedeHtml`; `sucKeys` devuelve lista vacía). En una **sucursal** solo salen los negocios de su ámbito (`sucKeys` filtra `LTYPES` con `GES_TIPOS`). En un sitio que no es de la empresa todo funciona como antes, con la fila de convertir arriba. Lo comprueban también `bizChoose` y `terrBizChoose`.
- **Qué negocio monta cada ámbito:** `GES_TIPOS` (arriba de la sección 13.4 de `tiendas-negocios.js`): comercio → `super`, `ropa`, `muebles`; restauración → `bar`, `pan`. Los demás ámbitos aún no tienen negocios: su sucursal se crea, pero no se puede montar nada (la ventana lo avisa). Para dar un tipo nuevo a un ámbito, añade su clave de `LTYPES` a esa lista.
- Funciones globales de `tiendas-negocios.js`: `gesMig()` (devuelve la empresa), `sedeEs(t,id)`, `sucEs(t,id)`, `sucKeys(t,id)`, `sucNone`, `sedeHtml`, `sucOffer`, `sucOfferH`, `sucConv`, `sucEsc`, `sucEmp` y `sucSignFix` (ver «el nombre de la empresa en el letrero»). `movil-apps.js` las usa, así que **hay que sustituir los dos ficheros a la vez**.
- No usa `rnd()` ni `pick()`. Todo es local (no toca `server.js`). ⚠️ `tiendas-negocios.js` ya pesa unos 43 KB: antes de ampliarlo mucho hay que dividirlo.
- **Pendiente de comprobar en el juego:** que `GES_TIPOS` coincide con las claves reales de `LTYPES` (en `muebles.js`, que no se ha visto).

## Ejemplo real: la cuenta de la empresa

- **Datos:** `flags.empresa.cta` (saldo en €) y `flags.empresa.mov` (los 8 últimos movimientos `[fecha, texto, importe]`). Las empresas antiguas sin estos campos empiezan en 0.
- **Ingresos:** `gesCobrar()` (`movil-apps.js`, en el `tick` de la app Gestoría) pasa la caja (`till`) de cada **sucursal** a la cuenta, pagando `taxNet` igual que al recogerla a mano. Sirve venga de donde venga el dinero de la caja. Los negocios que no son sucursal siguen con su caja y el botón Recoger.
- **En el juego:** en la app Gestoría se ve el saldo, se **ingresa** y se **saca** dinero (`gesPasar`) y salen los últimos movimientos. La ventana L de una sucursal ya no tiene fila de Caja.
- **Mejoras:** subir de nivel una sucursal (`bizUp`) se paga con la cuenta (`empPagar` en `tiendas-negocios.js`); los locales que no son sucursal, con `money`.
- El dinero de la empresa no cuenta como dinero del personaje: montar negocios y reponer a mano se sigue pagando con `money`.

## Ejemplo real: empleados (bots)

- `empleados.js` (app `k:'emp'`). Lo carga la última línea de `movil-apps.js`. Ajustes arriba: `EMP_ALTA` (300 €), `EMP_HORA` (10 € por hora de jornada), `EMP_INI`/`EMP_FIN` (jornada al contratar: 9 a 17), `EMP_MAX` (5), `EMP_CARGA` (150 uds por viaje), `EMP_BAJO` (salen si algún producto baja del 50 %).
- **Datos:** `flags.empresa.emp=[{id,n,task,st,dest,carga,debe,ini,fin,hm}]`. `task` es `''` (descansar), `'all'` o la clave de una sucursal (`'l:id'` / `'t:id'`).
- **En el mundo:** cada empleado es un muñeco con su nombre (`muneco`). Descansando espera en la sede; con tarea, en la puerta de su tienda. Con la **E** cuenta qué hace (`charla`).
- **Ciclo** (`r.fase`): `libre` → `subir` → `ida` → `entra` → `compra` → `sale` → `vuelta` → `mete` → `sitio`. Va en furgoneta por la carretera, entra andando en la fábrica (`caminoFab`, por su puerta de `DOORS`), compra con `flags.empresa.cta` (usa antes `wh`) y carga cajas. En la panadería compra ingredientes y hornea. Con la fábrica cerrada espera.
- **Furgonetas:** `furgo(nombre)` pide a `coches.js` el modelo de la **Furgo de transporte** (`carMeshY('transporte',EMP_FURGO,{ex:['closed']})`; si `coches.js` fuera antiguo y no la tuviera, usa la Califurnia `van`, con los letreros de antes): blanca (`EMP_FURGO`), sin la franja naranja, con cristales solo en la cabina (parabrisas y ventanillas delanteras; detrás, chapa pintada) y el nombre de la empresa (`EMP_LETRA`) en los dos laterales y en la trasera (tres planos con textura; para moverlos, toca la lista de `furgo`: `[x, z, giro, ancho, alto, y]`). Si `coches.js` no estuviera, `furgo` usa el modelo antiguo de cajas que sigue debajo, como reserva. Aparcan junto a la tienda de su empleado.
- **Uniforme:** `muneco(e,empresa)` crea el muñeco con `person(EMP_BLANCO,{noIdle:1,fem,top:{s:'tee',c:EMP_BLANCO},pants:EMP_BLANCO,shoe:EMP_ZAPA,head:{s:'cap',c:EMP_BLANCO}})`: camiseta, pantalón y gorra blancos (`EMP_BLANCO`, arriba del fichero) y zapatillas casi blancas (`EMP_ZAPA`). `crear` le pasa el nombre de la empresa (`E.n`). `fem` sale de la posición del nombre en `NOMBRES` (pares = mujer) y, si el nombre no está, de `e.id%2`; antes era al azar. `uniforme(g,nombre,fem)` pega en el pecho, dentro de `g.userData.P.up`, un trozo de cilindro curvo (30 × 7,5 cm) con el mismo `rotulo(nombre,'',EMP_LETRA)` de las furgonetas; usa los mismos números que `person()` (`sh`, `wst`, torso aplastado a `.58`). Para subirlo o bajarlo, cambia el `.48` (`m.position.y`) y las alturas `.52`/`.44`; para hacerlo más ancho, el `.3` de `L`. Si cambias el nombre de la empresa, los empleados ya creados conservan el nombre viejo hasta que se rehagan (igual que las furgonetas). `COLS` ya no se usa. **Pendiente de comprobar en el juego:** que el letrero se lee bien y no queda flotando ni hundido en la camiseta.
- **Jornada:** dos desplegables (Entra / Sale, con las 24 horas en cuadrícula). Se guarda en `e.ini` y `e.fin` (horas de `tod`; puede pasar de medianoche; iguales = 24 h). Fuera de su jornada no empieza viajes, pero acaba el que tenga a medias (`enJornada` en `buscar`).
- **Sueldos:** horas × `EMP_HORA`, se apuntan al cambiar de día (si cambias la jornada, ese día cobra la más larga, `e.hm`); sin saldo, el empleado no sale hasta cobrar.
- **Los demás jugadores los ven** (ver «Ejemplo real: los empleados y furgonetas los ven todos»). Las furgonetas frenan al jugador y a su coche (`choques`), y las puertas de `DOORS` se abren al pasar un empleado (`puertas`). Andan con su propia búsqueda de camino (`camino`, rejilla de 0,4 m sobre `colliders`) y solo abren puertas de tiendas, fábricas y tus locales. Los personajes que anima tu propio código deben crearse con `person(color,{noIdle:1})`; si no, el juego les deja las piernas quietas (lista `IDLERS`). **Pendiente de comprobar en el juego.** Los desplegables (tarea, entra, sale) son propios, con el estilo del móvil: `cabecera`, `opcion` y `panel`; `abierto` recuerda cuál está abierto. Para una tarea nueva, añádela en `tareas`, `tareaTxt` y `paso`.

## Ejemplo real: tarea Mostrador (sin atención no hay ventas)

- **Regla (todo o nada):** cada negocio lleva un `h.atend` (no se guarda en la partida). `bizDay` (`tiendas-negocios.js`, a medianoche) vende lo de siempre solo si `h.atend` es verdadero y lo pone a 0; si no, el local no vende ese día (aviso «nadie atendió el mostrador»). Esto vale para **todos** los negocios, tengan empleados o no: si no hay empleado en el mostrador, el jugador tiene que pasar por la tienda durante el día.
- **Quién lo pone a 1** (todo en `empleados.js`): (1) un empleado con la tarea **🛒 Mostrador de …** cuando llega al mostrador (fase `mostr`); (2) el jugador, con `mostrador(dt)` (cada 0,5 s, a pie): si está a menos de `MOST_R` (7 m) del interior de la puerta de su local, o dentro de su terreno. Es una aproximación: no se conoce la posición real del mostrador.
- **Tarea:** `e.task='m:'+clave de tienda` (por ejemplo `'m:l:5'`). `esM(e)` dice si es de mostrador y `tk(e)` da la clave de la tienda. Se añade en `tareas()` y `tareaTxt`, `buscar` manda al empleado al interior de la puerta (`dentro`; en un terreno se queda en la puerta) y la fase `mostr` lo mantiene ahí mientras esté en jornada y cobrado. Al acabar vuelve a la puerta (`sitio`). Es una tarea aparte: un empleado repone **o** atiende, no las dos a la vez.
- Solo se puede poner en las sucursales con negocio de mercancía (las mismas que `tiendas()`).
- No toca `server.js` ni la copia que ven los demás jugadores. **Hay que sustituir `empleados.js` y `tiendas-negocios.js` a la vez** (`tiendas-negocios.js` queda en unos 44,9 KB: ya no cabe casi nada más).
- **Pendiente de comprobar en el juego:** que el empleado llega al mostrador y se queda, que sin nadie el local no vende, que `MOST_R` encaja con el tamaño de los locales y que el aviso sale al dormir.

## Ejemplo real: las furgos de empleados van por su carril y frenan

- Todo está en `empleados.js`. `r.pts` = ruta por el centro de la calle (la usan también los que van a pie); `r.via` = línea que sigue la furgoneta, siempre por la derecha.
- **Carriles:** `trazar(r,ruta,desde)` llama a `carril()`: en la ciudad (usa `P` y `N`) `centrar()` lleva la ruta al centro de cada calle y `curvar()` redondea esquinas; en la autopista y sus carreteras usa `HW.polys` (`autovia`). Distancia al centro: ciudad 2,5 m (como `aiStep`), anillo 6 m, otras carreteras 2,1 m, resto 2 m. En la ciudad aparca a `EMP_ARCEN` (5,4 m). A la vuelta `volver(r)` usa el otro lado.
- **Frenar:** `estorbo(r)` mira unos 30 m de su camino: coches (también el del jugador y los aparcados en el carril), autobuses, otras furgos de empleados, el jugador a pie, empleados andando y lo de otros jugadores (`MP.remoteRoot`). `conducir` frena según `EMP_FRENO` y deja `EMP_HUECO` m. A las personas las espera siempre; si un vehículo no se quita en `EMP_PACIENCIA` s (10), lo adelanta por la izquierda (`r.des`, `r.salta`).
- **Pendiente:** (1) semáforos (`TLS`, `tlState` de `ciudad.js`); (2) que el tráfico (`aiStep`, `hwStep`) vea las furgos (`window.empCoches()`): hoy las atraviesa. Probado solo con una simulación fuera del juego.

## Ejemplo real: la Furgo de transporte (furgoneta de empresa)

- **Qué es:** un vehículo nuevo del concesionario, clave `transporte`, nombre «Furgo de transporte». Es un furgón blanco de techo alto, cerrado por detrás (cristales solo en la cabina). Está pensada para los empleados de tu empresa, pero también se puede comprar y conducir como cualquier coche.
- **`coches.js`:** una línea nueva en `CARX` (`transporte`: 5,4 m × 2,0 m, `max:27`, `acc:6.5`, depósito 80 L, `k:.005`, `upm:1.4`, icono 🚐, **22 000 €**, color blanco) y su ficha en `CARY.transporte` (`bl:1.15`, techo a 2,14 m, `wb:3.5`, `gz:.45` = donde acaba el cristal de la cabina, `ex:['closed']`). Como tiene ficha en `CARY`, la dibuja `carMeshY` (el `carMesh` de abajo del todo no se ha tocado). Para cambiarla de aspecto, toca los números de esa ficha; para el precio o la velocidad, la línea de `CARX`.
- **El concesionario la vende sola** (`dealerCars()` junta `CARX`; `CARIC` y `UPM` se rellenan solos), y como está en `CARX` también vale de acompañante (`PAX_CARS`). No hace falta tocar `tiendas-negocios.js`.
- **`empleados.js`:** `furgo(nombre)` usa ahora este modelo (blanca, con el nombre de la empresa en los dos lados y detrás: lista `R` de `furgo`, `[x, z, giro, ancho, alto, y]`). Como mide 5,4 m en vez de 5,0, se ajustó: `sacar()` (la furgo frena al jugador y a su coche: `L=2.75+m`), `camino()` (la zona que esquivan los empleados a pie: 3,3 m de caja y 2,95 de medio largo) y `preparar()` (separación al aparcar varias furgos seguidas: `i*7` en vez de `i*6`).
- **Probado fuera del juego** con three.js: el modelo se construye sin errores y mide unos 5,4 m de largo × 2,16 m de alto (más los retrovisores en el ancho). **Pendiente de comprobar en el juego:** que el nombre de la empresa queda bien pegado a la chapa (laterales y trasera) y que la furgo se ve bien de lejos y de cerca.
- **Pendiente, paso siguiente:** (1) que los empleados usen la furgo **solo si la has comprado**. Hoy `hayFurgo(E)` mira `E.furgos` (furgonetas de la empresa) y en `empleados.js` nada lo sube; hay que enlazar la compra del concesionario (`buyCar`, en `tiendas-negocios.js`) con ese número. (2) ✅ Hecho: `'transporte'` y `'camion'` ya están en `CARS4` de `server.js`, así que los demás ven tu furgo y tu camión cuando los conduces o están aparcados.
- No usa `rnd()` ni `pick()`: el mapa y los números de casa no cambian. Hay que sustituir `coches.js` y `empleados.js` a la vez.

## Ejemplo real: los empleados y furgonetas los ven todos

- **Idea:** tus empleados siguen siendo cosa de tu partida (ellos andan y conducen en tu navegador); a los demás jugadores les llega solo una **copia para mirar**: sin E, sin choques y sin puertas que se abran. Viaja dentro del mensaje `state` que ya se envía con tu posición, así que no hay mensajes nuevos.
- **Formato** (campo `emp` del `state`): `{n:'Empresa', l:[[id,nombre,x,y,z,giro,anda,caja],…], v:[[id,x,y,z,giro],…]}`. `l` = empleados a pie y `v` = furgonetas. Solo se mandan los que están **en el mundo**: el que descansa dentro del local o va al volante no sale como persona (su furgoneta sí). Sin nada que mandar, `emp` es `null`. Máx. 5 de cada.
- `empleados.js`: `window.empMine()` arma esa lista (usa `r.mov`, que `paso` pone a 0 y `andar` a 1 si se mueve). `window.empRemote(idJugador,emp)` crea, mueve y quita los muñecos (`muneco`) y furgonetas (`furgo`) de otro jugador en `MP.remoteRoot`; `window.empRemoteClear(idJugador)` los quita todos. Claves del mapa `REM`: `p:jugador:empleado` y `v:jugador:empleado`. `remotos(dt)` (se llama en `bucle`, cada fotograma) los acerca suavemente a la última posición recibida y anima las piernas de los que andan (si están a más de 10 m, saltan). Si cambia el nombre del empleado o de la empresa, se rehace el muñeco.
- `multijugador.js` (3 líneas): el parche de `ws.send` añade `o.emp=window.empMine()` junto a `pk` y `look`; `mpUpsert` llama a `empRemote(String(d.id),d.emp)`; `mpRemove` llama a `empRemoteClear(id)`. Las tres comprueban que `window.empMine/empRemote/empRemoteClear` existan, porque `empleados.js` se carga después.
- `server.js`: `cleanEmp(e)` (junto a `cleanParked`) limpia el campo (números dentro de rango y redondeados, nombres sin `<` `>`, máx. 5 y 5); el manejador de `state` hace `p.emp=cleanEmp(msg.emp)` y `pub(p)` lo reparte solo (también en la bienvenida a quien entra).
- **Hay que sustituir los tres ficheros a la vez** (`empleados.js`, `multijugador.js`, `server.js`). Si un jugador aún tiene el juego antiguo en el navegador, simplemente no verá los empleados ni mandará los suyos.
- **Pendiente de comprobar en el juego** (hacen falta dos jugadores): que el muñeco y la furgoneta se ven donde están y se mueven sin tirones, que la caja aparece, y que al despedir a un empleado o desconectarse el jugador desaparecen. Posible mejora: dibujarlos solo a cierta distancia.

## Ejemplo real: desplegables en el móvil

- `movil-apps.js` define `phFold(id,titulo,cuerpo)` (devuelve el HTML), `phFoldOn(b)` (llamarlo después de `b.innerHTML=…`) y `phFoldAbrir(id)`. Recuerdan qué está abierto aunque la app se repinte.
- **Gestoría:** desplegables de Dinero, Sede principal, Sucursales y Empleados (estos solo se ven; `empTarea(e)` de `empleados.js` da el texto de su tarea). **Empleados:** un desplegable por empleado.

## Ejemplo real: el nombre de la empresa en el letrero

- Cuando un **local** es sucursal de tu empresa y tiene un negocio montado, su letrero lleva el **nombre de la empresa pequeño, abajo a la derecha**. `muebles.js`: `signE(text,x,y,z,w,fz,col,emp)` hace lo mismo que `sign` (`mundo-base.js`, que no se ha tocado) pero con el lienzo al doble de resolución (512×128) y, si `emp` no está vacío, sube un poco el nombre del negocio y escribe `emp` en pequeño (`bold 22px`, esquina inferior derecha, color blanco algo transparente). `localIn` lo usa en lugar de `sign` y apunta en `h.signEmp` el nombre con el que dibujó el letrero.
- `tiendas-negocios.js`: `sucEmp(h)` da el nombre de la empresa si el local es sucursal (si no, `''`). `sucSignFix()` repasa los locales propios con negocio y, si `h.signEmp` no coincide con `sucEmp(h)`, vuelve a llamar a `localIn(h,h.ty)`. Se llama al convertir un local en sucursal (`sucConv`) y cada 0,5 s desde el `tick` de la app Gestoría (`movil-apps.js`, solo si `started`). Así el letrero también se arregla al cargar la partida y al quitar la sucursal (vuelve a quedar sin nombre).
- Un local **sin negocio** (por ejemplo la sede) no tiene letrero, así que no muestra nada. Los negocios de **terrenos** no tienen letrero propio, así que tampoco lo llevan (pendiente, si se quiere).
- Para cambiar el tamaño o el sitio del nombre, toca la línea `g.font='bold 22px…'` y los números de `fillText(emp,500,122,300)` en `signE`. No usa `rnd()` ni `pick()` (aunque `localIn` sí usa `pick()` al repintarse, como al mejorar el negocio, así que las personas y colores del interior pueden cambiar al repintar).

## Ejemplo real: la app de Comida a domicilio y el repartidor

- `movil-apps.js` (`k:'food'`): carta de `SHOPS.burger`, `pizza` e `ice`, con sus horarios. Se elige dónde entregar entre lo que es tuyo (`foodPlaces()`: casas, pisos, locales y terrenos). El pedido va en `flags.order` y se marca la ruta en el mapa. Se puede cancelar (devuelve el dinero).
- Repartidor: `dlvSpawn` crea la moto (`carMeshMoto` + caja amarilla), viene en línea recta por el lado más despejado (`dlvClear` mira `colliders`), espera y con la E (`IDEF.pedido`) da la comida; luego se va. No sigue las calles. En terrenos, `dlvDoor(t)` busca la puerta de la planta baja que más da a la calle (`DOORS` con `plot` y `col`).
- Ejemplo de objeto con E que se crea y se quita durante el juego: `IA(m,'tipo')`, guardar `INTERACTS[INTERACTS.length-1]` y quitarlo con `splice`.
- Envío `FOOD_FEE`, espera `FOOD_WAIT`, velocidad `FOOD_SPEED`, sitios `FOOD_AT`.

## Plan en marcha: mejorar los muebles de las tiendas

Una fase por chat. Suelo, paredes y techo no se tocan.

1. ✅ Mover los interiores a `js/muebles.js` (sin cambios visibles).
2. ✅ Piezas básicas (estantería, mostrador, caja, nevera) en el supermercado y las tiendas con pasillos. Hecho con `shopBasics(F,L,w,big,col)` en `muebles.js`: pantalla, cajón, cinta y lector en el mostrador, soporte de bolsas, carteles de pasillo (color de la tienda), neveras en las paredes laterales (solo si no tocan los pasillos), cestas y carrito junto a la puerta. Se llama desde `shopIn` solo para las tiendas con pasillos (la misma condición que las estructuras de estantería). Usa colores fijos y no gasta `cl()`/`pick()`. Para retocarlo, cambia los números de esa función. Además, las estanterías de los pasillos ya no llevan paneles cerrados a los lados: `aisleSides(F,x)` pone postes en los extremos, un listón de precios y filas de envases de colores (colores fijos) en cada balda, visibles desde el pasillo, como una góndola real.
3. ✅ Bar, hamburguesería, pizzería y heladería. Hecho con `barExtras(F,L,w,key)` en `muebles.js` (se llama al final de la rama `bar` de `shopIn`). Se añade encima de los muebles de siempre (mismas medidas y mismos `IA(...,'sit')`): frente de la barra con franja y reposapiés cromado, taburetes con asiento y aros, mesas con tablero o mantel y objeto central, sillas con cojín y respaldo. Paleta por local en `P`. Extras: bar (grifos, vasos, lámparas colgantes, barriles, gramola), hamburguesería (plancha con campana, freidora, menús, hamburguesa de muestra), pizzería (horno de ladrillo con chimenea, mantel a cuadros, pizza en tabla, cajas, sacos), heladería (vitrina de tarrinas, conos, toldo a rayas). Colores fijos, sin `cl()`/`pick()`.
4. ✅ Tienda de ropa y peluquería. Hecho con `clothesExtras(F,L,w)` (se llama al final de la rama `shop` de `shopIn`: ropa doblada y cartel en los percheros, peanas de maniquíes, espejos con marco dorado, puf, dos probadores con cortina —solo si la tienda es ancha, `w/2-1.4>6.3`— y bolsas en el mostrador) y `hairExtras(F,L,w)` (al final de `hairIn`: tocadores con cajones, luces de espejo, secador y botellas, sillones con reposabrazos y reposacabezas, lavacabezas con pila y grifo, sala de espera con cojines y carteles). Se añaden encima de lo que ya había (mismos `IA 'hairchair'` y `'sit'`), con colores fijos y sin `cl()`/`pick()`.
5. ✅ Tienda de muebles e inmobiliaria. Hecho con `furnExtras(F,L,w)` (final de la rama `furn` de `shopIn`: cojines, alfombra, mesa con florero y lámpara en cada sofá; camas con cabecero, manta, almohadas y mesitas con lámpara; puertas y tiradores del armario; escritorio con ordenador y silla con `IA 'sit'` nuevo) y `estateExtras(F,L,w)` (final de la rama `estate`: teclado, teléfono y placa en las mesas, sillas del agente con `IA 'sit'` y respaldos de las de los clientes, fichas de casas en el tablón, mapa en la pared este, maqueta de una casa sobre una mesa y archivador). Encima de lo que ya había, con colores fijos y sin `cl()`/`pick()`.
6. ✅ Concesionario, taller y gimnasio. Hecho con `dealerExtras` (placas de precio y luces azules en cada peana, tablero de llaves, zona de espera con sofá `IA 'sit'` y dispensador de agua), `garageExtras` (cajones en la caja de herramientas, panel de herramientas en la pared este, bidones, compresor, lámpara sobre el elevador) y `gymExtras` (rack de mancuernas, árbol de discos, pelota, taquillas, fuente), llamadas al final de su rama en `shopIn` (y de `gymIn`). Colores fijos, sin `cl()`/`pick()`.
7. Negocios propios (`localIn`).

Reglas para estas fases:
- Solo hace falta `muebles.js` (y esta guía).
- `shopIn` se ejecuta al cargar el mapa y `cl()` usa `pick()`: hay que llamar a `cl()` **exactamente las mismas veces y en el mismo orden** que ahora (si un mueble desaparece, se llama en vacío, como hacen `gymIn` y `hairIn`). Las piezas nuevas llevan colores fijos.
- No quitar los `IA(...)` (`sit`, `bed`, `shelf`, `hairchair`, `gym…`).

## Ejemplo real: puertas correderas de las tiendas

- `edificios.js`, `slideDoor(dr,dw)` (se llama en `shop()` justo después de crear la puerta con `hollow`): dibuja **dos hojas de cristal transparente** (`PANE`) con marco de aluminio, franja blanca y tirador, más un raíl arriba y un sensor. Las hojas van por fuera de la pared (`zo`, 0,27 m delante) y se deslizan hacia los lados (`sd` = mitad de la puerta menos 0,1 m). La hoja de bisagra de siempre (`dr.leaf`) se oculta con `visible=false` pero sigue existiendo, así que el colisionador `dr.col` sigue siendo el mismo.
- **Totalmente automáticas, sin tecla E:** `slideDoor` saca la puerta de `DOORS` (así no sale «E: abrir» ni la E interfiere) y `slideTick` (un `requestAnimationFrame` propio, 2,2 hojas por segundo) la abre cuando el jugador (`pl.x`, `pl.z`) está a menos de ~1,2 m por delante o ~3,5 m por detrás, **si la tienda está abierta** (`isOpen(dr.shop)`), y la cierra al alejarse. El colisionador `dr.col` lo controla `slideTick` (`col.on=o.s<.5`). `dr.open` se mantiene sincronizado por si otro fichero lo lee.
- Afecta a las puertas creadas con `shop()` (tiendas, banco, hotel, ayuntamiento, etc.). La entrada de los **bloques de pisos** (`apt()`, puerta de 2,8 m) tiene también hojas de cristal, pero con `slideDoor(ad,dw,2)` (ver «puerta de cristal en los locales en venta»): se queda en `DOORS` y se abre con E y llave. Las casas y las fábricas no cambian. Para cambiar la velocidad, toca el `2.2`; para el alcance, los números de `dx`/`dz`.

## Ejemplo real: letreros de las tiendas ambientados

- `muebles.js`, `shopSign(key,S,x,y,z,w,fz)`: dibuja el cartel de cada tienda en un canvas de 1024×256 con un estilo propio (supermercado verde con franja de ofertas, concesionario con banderas de cuadros, alimentación con toldo a rayas, muebles de madera, moda elegante, bar con neón, hamburguesería roja y amarilla, pizzería con los colores de Italia y cuadros, heladería con chorreones, inmobiliaria con edificios, peluquería con letra de pincel, gimnasio negro y naranja, hotel con estrellas doradas, taller con franjas de peligro, gasolinera, ayuntamiento con columnas, banco dorado y mascotas con huellas). Lleva un icono (emoji) a cada lado y un marco oscuro con grosor. Para retocar una tienda, cambia su `case` del `switch`; para una tienda nueva, añade su `case` y su emoji en `E`.
- La llama `shop()` de `edificios.js` (antes llamaba a `sign`). `sign` (en `mundo-base.js`) sigue igual y lo usan el parking, la gasolinera de `ciudad.js` y los locales propios (`localIn`, pendiente en el paso 7). Se ejecuta al cargar el mapa, pero está en `muebles.js` (que se carga antes de `ciudad.js`, donde se llama a `shop()`), así que es seguro. No usa `rnd()` ni `pick()`.
- Tamaño: el cartel mide 4,8 × 1,2 m en tiendas normales y 7,2 × 1,8 m en las grandes (`ww`, mantiene la proporción 4:1) y va subido: su borde de abajo queda a G+2,75, por encima del raíl de la puerta corredera, para no tapar la puerta. Para cambiarlo, toca `ww` y el `2.83` en `shopSign`.

## Ejemplo real: puertas de las casas (más estrechas y realistas)

- `edificios.js`, `house()`: la puerta pasa de 2,4 m a **1,2 m** (`hollow(...,1.2,...)`) y se le añade `houseDoor(dr,dw)`: marco blanco, ventanita con cristal (`PANE`) y panel hundido (`DSH`, sombra suave) por las dos caras, pomo y placa dorados, farol sobre la puerta y felpudo. Los adornos de la hoja son hijos de `dr.pv`, así que giran con la puerta; el color de la hoja lo siguen poniendo `house()` (con `pick`, igual que antes) y `setHouseColor`. El hueco de la valla del jardín no cambia (2,4 m).
- No se toca nada de `rnd()`/`pick()`, así que el mapa y los números de casa no cambian. Las casas siguen abriéndose con la E (no son automáticas).
- La gasolinera (`makeGas` en `ciudad.js`) también usa `slideDoor(dr,3.2)` y `shopSign('gas',…)` para la puerta y el cartel del edificio. Los carteles del toldo y de precios de la gasolinera siguen con `sign`.

## Ejemplo real: puerta de cristal en los locales en venta

- Los locales en venta son **casas normales** (`house()`) que `transporte.js` marca con `h.local=true` y pinta de naranja con `setHouseColor` (sección 8.3, 13 locales). Para distinguirlos de las casas, en `edificios.js` hay una lista fija `LOCAL_IDS=[1,4,6,8,11,13,16,18,21,23,26,28,31]` (los `id` de esas casas, sacados del juego con `HOUSES.filter(h=>h.local).map(h=>h.id)`). `house()` mira `LOCAL_IDS.includes(HOUSES.length)` (el id que va a tener la casa): si es local, hace el hueco de **3,2 m** (`hdw`) y le pone `slideDoor(dr,hdw,1)` (puerta corredera de cristal) en vez de `houseDoor`. Las casas normales siguen igual (1,2 m y `houseDoor`).
- ⚠️ Si cambias qué casas son locales en `transporte.js` (la lista de fracciones `[.06,.14,…]` o el número de casas antes de ellas), hay que volver a sacar los ids y actualizar `LOCAL_IDS`. Si no, la puerta de cristal saldrá en casas que no son locales.
- `slideDoor(dr,dw,keep)`: con `keep=1` la puerta **no sale de `DOORS`**, así que la E, la llave, la compra y el colisionador siguen igual que en una casa. Las hojas de cristal solo siguen a `dr.open` (lo pone la E), no hay sensor de proximidad. El marco usa un material propio (`o.fm`) cuyo color copia cada fotograma el de `dr.leaf.material`, así que el marco se ve **naranja** mientras el local está en venta y cambia con `setHouseColor`. `slideTick` no toca `dr.col` si la puerta es de este tipo.
- No cambia ningún `rnd()`/`pick()` (`hollow` y `winHoles` no usan azar; se mantiene el `pick` del color de la hoja), así que el mapa y los números de casa no cambian. `transporte.js` no se ha tocado.
- Posible mejora: hacerla automática para el dueño (necesita ver `interaccion-mapa-clima.js` y `banco-casas.js`).
- ⚠️ **Pisos (`apt()`):** (las puertas de dentro de cada piso, creadas en `pisos.js`, **no** llevan `apt:true`: si lo llevaran, `transporte.js` las registraría como bloques comprables) su puerta de entrada tiene `apt:true` y `transporte.js` (línea 72, `DOORS.filter(d=>d.apt)`) la usa para registrar cada piso en `HOUSES` como comprable. **Nunca llames a `slideDoor(ad,dw)` sin `keep` en una puerta que deba registrarse o abrirse con E/llave**: la saca de `DOORS`, los pisos dejan de registrarse y cualquiera entra sin comprar (pasó con los pisos). Usa `keep=2` (pisos) o `keep=1` (locales).
- `keep=2` deja el marco de aluminio normal; `keep=1` lo pinta del color de la hoja (`o.cs`).

## Ejemplo real: el mapa del móvil gira con el jugador

- El minimapa de la esquina **ya no existe**: `guardado-sonido-movil.js` mueve el lienzo `mm` a la capa `#phMapLayer` del móvil y lo usa siempre en modo grande (`enterMap` → `toggleMap`, `mz=2`). El dibujo es el de `drawMap()` en `interaccion-mapa-clima.js`.
- `drawMap()`: `rot=(big&&mz<1.05)?0:yaw-Math.PI`. El mapa gira para que «delante» (`yaw`: hacia donde mira la cámara o el coche) quede arriba, como Google Maps navegando. Con la vista completa (zoom 1, botón ⟲) `rot=0` y vuelve el norte arriba. `rot` se guarda en `NAVV.rot`.
- Cómo se dibuja: el fondo (`stat`) con `ctx.rotate(rot)` alrededor del centro, cogiendo un cuadrado de mundo de lado `2R/k` (`R`=mitad de la diagonal) para que no queden esquinas vacías. `tf(x,z)` aplica la misma rotación, así que iconos, letras, rutas (`navDraw`) y trabajos (`jobMap`) se colocan bien y **no giran** (el texto queda recto). Llevan `+rot` las flechas (la tuya siempre arriba) y los terrenos (rectángulos girados).
- Interacción con el mapa girado (siempre con ejes del mundo, pasando por `NAVV.rot`): `mapPan(dx,dy,k)` (arrastre con ratón o dedo), las flechas del teclado en `mapPanStep` y `navPick` (tocar para elegir destino, incluida la búsqueda del sitio más cercano). Si cambias la rotación, toca estos tres sitios a la vez.
- Una chincheta roja **N** en el borde marca el arriba del mapa sin girar (−z). Para quitarla, borra la línea `if(rot){const R=Math.min(s,sh)/2-10…`. Para dejar siempre el norte arriba, pon `rot=0`. No usa `rnd()` ni `pick()`.
- **Sin bordes al girar:** antes de dibujar `stat`, `drawMap()` pinta todo el lienzo del color del mar (`#2e78b8`, el mismo del fondo de `stat`), así que lo que queda fuera del mapa se ve como mar y el mundo parece más grande. Con zoom (`mz>=1.05`) ya no se limita el centro para que la vista quede dentro del mapa (`gm=0`): tu flecha sigue en el centro aunque estés en la costa. Con la vista completa (`mz<1.05`) se limita como antes. El lienzo ya ocupa todo el móvil (`sizeMap()` en `guardado-sonido-movil.js`).

## Ejemplo real: vista sencilla o satélite en el mapa del móvil

- `interaccion-mapa-clima.js`: `mvButton()` (lo llama `drawMap()`) pone el botón **🛰️ Vista satélite / 🗺️ Vista sencilla** en `#phMapLayer`, arriba a la derecha (`right:10px;top:26px`). La elección se guarda en `flags.mapSat`.
- `mvLoad()` carga `js/mapa-satelite.js` la primera vez y llama a `satBuild(alTerminar,alAvanzar)`. La imagen queda en `mvImg`; mientras se genera se sigue viendo el mapa sencillo y el botón muestra el porcentaje.
- `drawMap()` dibuja `mvImg` en lugar de `stat`. `stat` no se modifica (las rutas lo usan para saber dónde hay agua).
- **Mar sin bordes en satélite:** `satBuild` guarda en `mvImg.sea` el color del mar abierto y `drawMap()` rellena con él lo que queda fuera. En `mapa-satelite.js`: `SEA` (color), `DEEP` (profundidad del fondo) y `FADE` (metros en los que el agua se iguala a `SEA` junto al borde de la imagen).

## Plan en marcha: pisos con dos viviendas por planta

1. ✅ **Distribución (hecho).** `apt()` en `edificios.js` dibuja solo el exterior (muros de cristal, techo, puerta de entrada con `apt:true`) y al final llama a `pisosInt(px,pz,fz,fl,H)` de `js/pisos.js`. Se sigue comprando el **bloque entero** con la puerta de la entrada (`transporte.js` línea 72, `price:6000+d.fl*600`, sin cambios). Las puertas A y B de dentro son libres (se abren con la E, sin llave ni compra).
2. ⬜ **Compra por separado (pendiente).** Cada piso con su precio, su llave y alquiler o hipoteca. Habrá que registrar cada puerta de piso (`DOORS` con `piso:'1A'`…) en `HOUSES`, y quien ya tenga un bloque comprado no debe perderlo. Ficheros que harán falta: `transporte.js`, `banco-casas.js`, `multijugador.js` (`plotLocked`/llaves) y el fichero donde está la E de las puertas (`interaccion-mapa-clima.js`); quizá `server.js`.

### Cómo es `pisos.js`
- **Coordenadas del bloque:** `u` = ancho (derecha positiva al entrar) y `v` = fondo (la fachada con la entrada es `v=+7.8`). Se pasan al mundo con `x=px+fz*u`, `z=pz+fz*v` (`X(u)`, `Z(v)` dentro de `pisosInt`), así el Piso A queda siempre a la izquierda al entrar, mire el bloque hacia donde mire. Las medidas están en el objeto `PIS` de arriba del fichero.
- **Planta baja = portal:** alfombra, buzones (una cajita por piso: azul A, rojo B), banco, sofá, plantas y tablón. Sin tabiques: las zonas A y B quedan abiertas.
- **Plantas de arriba (`nivel(m)`):** tabiques del recibidor en `u=±2.5` con una puerta de 1 m en `v=5`, un cartel «1º A» junto a cada puerta (lienzo con textura en caché `PIS_TX`), alfombra, luces y plantas. Cada piso mide unos 5 × 15,6 m (≈ 78 m²) y lo dibuja `piso(m,sd)` (`sd=-1` Piso A, `sd=+1` Piso B en espejo). Dentro, `Q(a,y,v,…)` usa `a` = distancia al tabique del recibidor. Reparto: salón-comedor delante, pasillo de 1,1 m junto al recibidor, cocina, baño y dormitorio al fondo; los pasos entre habitaciones son huecos sin hoja.
- **Suelos:** `lo` es la lista de rectángulos de suelo de cada planta (los pisos A y B enteros, y el recibidor con el hueco de la escalera `SE` y el del ascensor `EE` restados con `sub`). Cada trozo dibuja la losa y apunta un `FLOORS`. El techo de la última planta (`m===fl`) es una losa entera sin huecos.
- **Escalera:** hueco `u` de −2,425 a −0,075, `v` de −4 a 3,8 (tramo de 7,8 m, sube 3 m). Un muro alto en `u=0` la separa del recibidor. Los tramos están apilados en zigzag (`RAMPS`); el primero parte del portal y sube hacia el fondo, el segundo baja hacia el portal, etc. (`up=(k%2?1:-1)*fz`). En cada planta hay una **barandilla** en el extremo del hueco al que no llega el tramo (`far=m%2?S1:S0`), para que nadie caiga. En la planta baja un muro (`u=-2.5`) cierra el lado oeste.
- **Ascensor:** `addElev` con `dz:fz` (nueva opción de `addElev`: `dz=-1` pone la puerta en el lado `z0`; por defecto `+1`, como siempre, y el hotel no cambia). Siempre queda al fondo del recibidor con la puerta mirando al portal.
- **Puertas de piso:** son `DOORS` normales (`pv`, `col`, `leaf`, `x`, `z`, `fz:1`, `open`, `ang`) pero dentro de un grupo girado 90° (`THREE.Group` con `rotation.y=-sd*fz*π/2`), porque los tabiques van a lo largo de z y las puertas de siempre van a lo largo de x. Llevan `piso:'1A'` (no `apt:true`). **Pendiente de comprobar en el juego:** que la E las abre y que giran hacia dentro del piso (el código que las anima está en un fichero que no se ha visto).
- No usa `rnd()` ni `pick()`: las casas y el mapa no cambian. La función `aptLevel` de `edificios.js` ya no existe.
- Prueba hecha fuera del juego: simulación de andar por bloques de 3, 5 y 9 plantas mirando a los dos lados (entrada, escalera, recibidores, y salón, cocina, baño y dormitorio de cada piso alcanzables; sin huecos por los que caer).

## Ejemplo real: distancia de dibujado (solo se ve lo cercano)

- `js/distancia.js` (nuevo) se carga en `index.html` justo después de three.js y **antes** de `mundo-base.js` (es la única excepción al orden de los scripts: necesita enganchar `THREE.WebGLRenderer` antes de que se cree). El mundo se construye entero como siempre; así no cambian la semilla, los números de casa ni el guardado.
- Cada 0,4 s mira dónde está la cámara y **esconde** (`visible=false`) los objetos que quedan fuera de un **cuadrado** centrado en ella (por defecto 500 × 500 m; `DIST.R` es la mitad del lado; crece si vuelas alto: `+4 m por cada metro de altura sobre 12`, máx. 1400). Al acercarte los vuelve a mostrar. Histéresis de 20 m para que no parpadeen. Los coches y barcos que se mueven se recalculan solos.
- Nunca esconde: luces (y los grupos que las contienen se miran por dentro, porque ocultar una luz hace que el juego recompile y dé tirones), cámaras, objetos con `frustumCulled=false`, `InstancedMesh`, `SkinnedMesh` ni nada con `userData.noCull=true`. El suelo y el mar no desaparecen porque su radio es enorme.
- Los grupos grandes (radio > 80 m) se abren y se vigila cada pieza por separado; los pequeños (una casa, un coche) se esconden enteros. Cada 4 s se revisa si hay objetos nuevos (casas construidas, coches nuevos) y se olvidan los que ya no están.
- **Opción del móvil:** Opciones (⚙️) → **🧱 Zona visible**. Es un **desplegable** (`<select class="phSel">`) con los lados 50, 100, 150, 200, 300, 400, 500, 700, 1000 m y «Sin límite» (50 y 100 m son muy pequeños: solo se ve lo que tienes pegado). En `OPTS`, una opción con `sel()` (lista `[valor,texto]`), `get()` y `set(v)` se pinta como desplegable en `renderOpts`; el resto siguen siendo botones que cambian al pulsar. Está en `OPTS` de `guardado-sonido-movil.js` y llama a `DIST.setLado(v)`. Se guarda en este dispositivo (`localStorage`, clave `rls_dist`, igual que Calidad y FPS), **no** dentro de la partida; `distancia.js` la lee al arrancar. Para cambiar los niveles, edita `DIST.lados`. `DISTOK()` (justo encima de `OPTS`) comprueba que `distancia.js` es la versión nueva; si no, la opción dice «Falta actualizar distancia.js» en vez de dar error. Si ves ese texto, o el cartel rojo `DIST.txt is not a function`, es que en GitHub sigue `distancia.js` antiguo (o el navegador lo tiene en caché: recarga con Ctrl+F5).
- Consola: `DIST.info()` dice cuántos objetos hay ocultos; `DIST.setLado(300)` cambia el lado; `DIST.on=false` lo apaga. No usa `rnd()` ni `pick()`.
- Si el juego **esconde algo él mismo** con `.visible=false`, no se le vuelve a mostrar salvo que lo hubiera escondido este fichero. Si algo concreto no debe esconderse nunca, ponle `obj.userData.noCull=true`.
- Pendiente (si sigue yendo lento): dejar de actualizar cada fotograma el tráfico, las mascotas y los bots lejanos en `bucle-mascotas-gobierno.js` y `servicios-trabajos-fisica.js`; y niebla suave al fondo para que no se note cuándo aparecen las cosas.

## Ejemplo real: nombres propios de las propiedades

- **Dónde se cambia:** inventario (**I**) → desplegable **🏘️ Propiedades**. Cada casa, piso, local y terreno tuyo tiene un cuadro de texto y un botón **Guardar** (Enter también guarda; vacío = quitar el nombre; máx. 24 caracteres). La ventana del inventario está en `estudios-gimnasio.js` (`toggleInv`, `renderInv`): la sección `invSec('prop',nomInvHtml()…)`.
- **Dónde se guarda:** `flags.nombres={'l:12':'Mi pizzería','h:3':'Casa de la playa','t:2':'Obra'}` (se guarda solo con la partida; no pasa por el servidor más que dentro de `flags`). Claves: `'l:id'` local (`HOUSES[id].local`), `'h:id'` casa o piso (`HOUSES[id]`), `'t:id'` terreno (`TERRENOS`, nº `id`). Son las mismas claves `t:id` que ya usa la empresa (`s.t`, `s.id`).
- **`js/nombres.js` (nuevo):** se carga en `index.html` justo después de `tiendas-negocios.js`. `nomProp(t,id,icono,textoPorDefecto)` devuelve `icono + nombre`, o el texto de siempre («Local (123, 34)», «Terreno nº 2») si no hay nombre. `nomTipo(h)` da `'l'` o `'h'` para una entrada de `HOUSES`. `nomLimpia(s)` quita `< > & " ' \` y caracteres de control (así el nombre se puede meter en HTML sin escapar). `nomVer` sube cada vez que cambias un nombre y se mete en las claves (`foodKey`, `gesKey`, `key` de Empleados) para que las apps del móvil se repinten.
- **Dónde sale el nombre:** `movil-apps.js` (`foodPlaces` para comida y taxi de casas, pisos, locales y terrenos; `gesSucInfo` y `gesSites` para la sede y las sucursales; `gesMov` para los movimientos de la cuenta de la empresa) y `empleados.js` (`tiendas()`: «👷 Andrea ha repuesto **Mi pizzería**», la tarea y el estado de cada empleado). **Pendiente** (no se ha tocado `tiendas-negocios.js`, que está al límite de 45 KB): el título «Convertir en negocio · Terreno nº N» de la ventana del terreno y la ficha de las propiedades de otros jugadores siguen con el texto de siempre. Para cambiarlos, usa `nomProp` en esas líneas.
- **Teclas dentro del cuadro:** el `<input>` frena `keydown/keyup/keypress` con `event.stopPropagation()` (como `keysInvBind` de `multijugador.js`), así que escribir una «i» no cierra el inventario ni mueve al jugador. **Pendiente de comprobar en el juego.**
- **En el mapa grande:** al poner el cursor encima de una propiedad tuya sale su nombre (`mapHover(tf)` en `interaccion-mapa-clima.js`, lo último que dibuja `drawMap()`). Casas, pisos y locales: a menos de 12 px de su cuadradito; terrenos: en cualquier punto del terreno. Solo con ratón (`mhov`), no al arrastrar. **Pendiente de comprobar en el juego.**
- **Letrero del local:** en la ventana de gestionar local (L) hay un cuadro «Nombre del letrero» (`nomBizHtml(h)`/`nomBizGuardar(id)` en `nombres.js`, llamado desde `bizHtml` en `tiendas-negocios.js`). Es **distinto** del nombre del mapa e inventario: se guarda en `flags.letreros={id:texto}`. `localIn` (`muebles.js`) lo pinta en el letrero y apunta `h.signNom`; `nomLetreros()` (cada segundo) repinta los que no estén al día. Los negocios de terrenos no tienen letrero. **Pendiente de comprobar en el juego.**
- **Decorar el letrero:** en la misma ventana, «🎨 Decorar el letrero»: color, diseño, letra, dibujo y flechas para mover las letras, con vista previa. Se guarda en `flags.letEst={id:{c,s,f,i,x,y}}`. El dibujo lo hace `signCanvas` en `muebles.js` (letras en `LET_F`); las opciones están en `nombres.js` (`LET_C`, `LET_S`, `LET_L`, `LET_I`). `letCfg(id)` (en `muebles.js`) devuelve vacío mientras carga el mapa porque `flags` aún no existe: `muebles.js` se carga antes que `tiendas-negocios.js`. **Pendiente de comprobar en el juego.**
- Solo local: los demás jugadores no ven estos nombres. No usa `rnd()` ni `pick()`.

## Ejemplo real: muebles de negocio para construir (`js/muebles-catalogo.js`)

- Plan por negocios, uno por chat: ✅ **supermercado** · ✅ **bar** · ✅ **boutique** · ✅ **muebles** · ✅ **panadería** · ✅ **generales**. Con esto el catálogo de la lista original está completo (31 muebles en `muebles-catalogo.js`).
- **Más realistas (v2):** los 17 muebles se rehicieron con más piezas (de 15 a 94 cajas cada uno, todas con colores fijos): fruta apilada, botellas con etiqueta, botones en el banco, balas de billar, zapatos con puntera, barril con aros, etc. El fichero va envuelto en una función (`Object.assign(FURN,(()=>{…})())`) y trae tres ayudas **solo para él**: `sh(color,factor)` (oscurece o aclara un color), `disc(a,x,y,z,r,h,color,brilla,rodajas)` (cilindro hecho con rodajas; si `color` es una lista, alterna como las duelas de un barril) y `pile(a,x,y,z,nx,nz,lado,color)` (montón de fruta o cajitas). Los nombres, tamaños (`fp`) y precios **no cambian** (solo `h` de la Cinta de caja 1,45 y del Maniquí 1,75), así que lo ya colocado y comprado sigue valiendo. Más piezas pesan un poco más al construir: si un terreno va lento con muchos muebles, bajar el número de botellas del `Botellero de pared` o de zapatos del `Expositor de zapatos`.
- `construccion.js` pesa unos 73 KB, así que **no se toca**: los muebles nuevos van en `js/muebles-catalogo.js`, que se carga en `index.html` justo después de `construccion.js` y hace `Object.assign(FURN,{…})`. `FURN` es una `const` de `construccion.js`, pero los ficheros posteriores la ven igual.
- Cada mueble es `'Nombre':{ico,fp:[ancho,fondo],h,it,p:a=>{…}}`; opcionales `wl:1` (pegado a la pared de atrás), `nc:true` (se puede pisar), `tx` (texto, solo el cartel). `a(x,y,z,ancho,alto,fondo,color,brilla)` pone una caja: `x`/`z` desde el centro, `y` es la base de la pieza y el frente mira a `+z`. `it:'sit'` hace que se pueda sentar; `'bed'` y `'wardrobe'` también existen.
- Hecho (supermercado): `Cinta de caja` (2,4 × 0,9), `Expositor de fruta` (1,6 × 1, pegado a la pared), `Congelador de isla` (1,9 × 0,95), `Palé de cajas` (1,3 × 1,1) y `Expositor de ofertas` (1 × 0,9, 2,1 m de alto). Colores fijos; no usa `rnd()` ni `pick()`.
- Hecho (bar): `Mesa alta` (0,8 × 0,8), `Botellero de pared` (1,4 × 0,4, pegado a la pared, 2,1 m), `Gramola` (1 × 0,7, pegada a la pared), `Barril` (0,7 × 0,7), `Mesa de billar` (2,5 × 1,5) y `Banco corrido` (2,4 × 0,75, pegado a la pared y **se puede sentar**: `it:'sit'`, como el sofá). Colores fijos; no usa `rnd()` ni `pick()`.
- Hecho (boutique): `Espejo de pie` (0,8 × 0,45, pegado a la pared), `Probador` (1,3 × 1,3, cabina cerrada con cortina entreabierta; **no se puede entrar**, choca como una caja), `Maniquí` (0,6 × 0,6), `Mesa de ropa doblada` (1,4 × 0,9), `Expositor de zapatos` (1,4 × 0,5, pegado a la pared) y `Puf` (0,7 × 0,7, **se puede sentar**). Colores fijos; no usa `rnd()` ni `pick()`.
- Hecho (muebles): `Cómoda` (1,2 × 0,55, pegada a la pared, 3 cajones, florero y marco encima), `Mesita de noche` (0,5 × 0,45, pegada a la pared, cajón, lámpara y despertador), `Escritorio` (1,5 × 0,75, pegado a la pared, cajonera, monitor, teclado y flexo) y `Silla de oficina` (0,65 × 0,65, **se puede sentar**: `it:'sit'`, el respaldo queda en `-z`).
- Hecho (panadería): `Vitrina de pasteles` (1,6 × 0,75, mostrador de pasteles, tartas, magdalenas, cruasanes y donuts; **121 cajas, el mueble más pesado**), `Estante de panes` (1,4 × 0,45, pegado a la pared, 4 baldas con baguettes, hogazas, pan de molde y bollos), `Horno` (1,25 × 0,95, pegado a la pared, 2 hornos con luz naranja y chimenea de 2 m), `Mesa de amasar` (1,6 × 0,8, con masa, rodillo, bol y saco de harina debajo), `Máquina de café` (0,8 × 0,6, mueble bajo con cafetera y molinillo encima, 1,6 m) y `Cesta de pan` (0,6 × 0,6).
- Hecho (generales): `Papelera` (0,45 × 0,45), `Dispensador de agua` (0,5 × 0,5, pegado a la pared, garrafa), `Cuadro de pared` (1 × 0,12, pegado a la pared, **`nc:true`: no choca**, un paisaje a 0,9-1,7 m de altura) y `Columna` (0,7 × 0,7, de 2,95 m para llegar al techo).
- Ninguno de los 14 lleva lógica nueva: los de la panadería (horno, cafetera) son solo decorativos (no cocinan ni sirven café). Colores fijos; no usan `rnd()` ni `pick()`. Se comprobaron con un script fuera del juego: sin errores de sintaxis, todas las cajas con medidas y colores válidos y sin salirse de su `fp` más de 4 cm.
- **A la venta:** están al final de `items` de `SHOPS.furn` en `edificios.js` (`['Nombre',precio]`, con el **mismo nombre** que en `FURN`): Cinta de caja 450 €, Expositor de fruta 200 €, Congelador de isla 600 €, Palé de cajas 120 €, Expositor de ofertas 250 €; bar: Mesa alta 180 €, Botellero de pared 260 €, Gramola 900 €, Barril 120 €, Mesa de billar 1200 €, Banco corrido 350 €; boutique: Espejo de pie 150 €, Probador 420 €, Maniquí 180 €, Mesa de ropa doblada 200 €, Expositor de zapatos 280 €, Puf 60 €; muebles: Cómoda 280 €, Mesita de noche 110 €, Escritorio 320 €, Silla de oficina 150 €; panadería: Vitrina de pasteles 520 €, Estante de panes 240 €, Horno 1100 €, Mesa de amasar 260 €, Máquina de café 650 €, Cesta de pan 45 €; generales: Papelera 30 €, Dispensador de agua 180 €, Cuadro de pared 90 €, Columna 200 €. La tienda ya tiene 55 artículos: si la ventana de compra no deja ver todos (falta scroll), habrá que mirar `talk`/la ventana de la tienda en `tiendas-negocios.js`. Para un mueble nuevo hay que añadirlo en los dos sitios. Hay que sustituir `edificios.js` y `muebles-catalogo.js` a la vez.
- **Multijugador, pendiente de comprobar:** `cleanBuild` de `server.js` puede rechazar nombres de mueble que no conozca; si los demás jugadores no ven los muebles nuevos, habrá que mirarlo.
- **Pendiente de comprobar en el juego:** que se ven bien, que el frente (cinta, congelador, ofertas) mira hacia donde toca y que chocan con el tamaño correcto. De los nuevos, mirar sobre todo: que el `Cuadro de pared` queda pegado a la pared y a buena altura, que la `Silla de oficina` se puede usar con la E y que la `Columna` llega al techo sin pasarse.
- Tamaño: `muebles-catalogo.js` pesa ahora unos 27 KB (límite 45 KB) y `edificios.js` unos 39,5 KB. Si se añaden muchos más muebles, conviene partir el catálogo en `muebles-catalogo.js` (supermercado, bar, boutique) y otro fichero (resto).

## Ejemplo real: cajas de la fábrica (`js/cajas.js`)

- **Cómo funciona:** en las fábricas (ventana de `whHtml`) cada compra (pack de 10) cobra y se mete en la caja: `flags.caja={it:{'Harina':10,…},n:total,v:euros pagados}` (las claves de ingredientes llevan `i:`, como en `wh`). Máx. 40 uds (`CAJA_MAX`) mezcladas y **una sola caja**: con 40/40 avisa «La caja está llena». Se guarda sola con la partida (`flags`).
- **Descargar:** en la ventana L de tu negocio (arriba de la mercancía) sale «Descargar en el almacén» (`cajaVaciar`): la caja pasa a `wh` y desde ahí se repone como siempre (`bizPut`, `bake`). **Devolver:** en la fábrica, `cajaDevolver` te devuelve lo pagado.
- **Sin tocar `tiendas-negocios.js` ni `edificios.js`:** `cajas.js` redefine `whBuy`, `whBuyI`, `whHtml` y `bizStock` (los antiguos se guardan en `whHtml0`/`bizStock0`). Por eso **tiene que cargarse después de `tiendas-negocios.js`**.
- **Caja 3D:** `cajaSync()` (cada 0,5 s) pone una caja de cartón en `body` (delante del pecho, `(0,1,.42)`) y la quita al vaciarla; si `refreshLook()` rehace el modelo, la vuelve a poner.
- No usa `rnd()` ni `pick()`. Solo local (no toca `server.js`).
- **Pendiente de comprobar en el juego:** que la caja se ve delante del pecho (si queda detrás, cambia el `.42` por `-.42` en `cajaSync`), que al llenar 40/40 no deja comprar, y que «Descargar» sale en la ventana L de locales y de terrenos.

## Ejemplo real: cajas en las furgos (`js/cajas.js` + `js/guardado-sonido-movil.js`)

- **Qué furgos:** `CAJ_FURGO={transporte:8,van:3}` (cajas por tipo de coche: Furgo de transporte 8, Califurnia 3). Para otro coche o más cajas, toca esa lista. Hay que ser dueño (`c.owned`).
- **Cómo se usa:** detrás de la furgo hay un punto de carga (a `l/2+.7` m del centro, 2,3 m de radio). Con una caja en las manos, **E** la deja dentro; sin caja, **E** saca la última. El texto dice cuántas cajas hay (`n/cap`). Desde el lateral o la cabina, la E sigue siendo «conducir».
- **Cómo está hecho:** sin tocar `interaccion-mapa-clima.js`. `cajaFurgoIA(c)` crea con `IA` un objeto con E (`type:'cajaFurgo'`, `extra:{car:c}`) cuyas `x`, `z` e `y` son calculadas (siguen al coche). `cajaFurgoSync` (cada segundo) los crea para tus furgos y los quita si el coche ya no está en `cars` o no es tuyo (mientras un empleado la usa, la furgo sale de `cars`, así que no se puede tocar su carga). `IDEF.cajaFurgo={txt,act}`.
- **Datos y guardado:** `c.cj=[{it:{nombre:uds},n,v},…]` (la misma caja que `flags.caja`). `saveGame` añade `cj` a cada coche (solo si hay cajas) y `loadGame` llama a `cajaCarga(coche,o.cj)`, que valida los datos.
- **Pendiente de comprobar en el juego:** que el punto queda detrás, que la carga sigue en la furgo tras recargar y, **si se juega con el servidor**, que `server.js` no borra el campo `cj` del coche al guardar la partida.

## Ejemplo real: los empleados cargan la furgo caja a caja (`js/empleados.js`)

- **Solo cambia `empleados.js`** (usa `CAJA_MAX` y `cajaCap` de `cajas.js`; si no estuvieran, toma 40 uds y 8 cajas).
- **A pie** no cambia: llevan una caja (`EMP_CARGA`, 40 uds) en un viaje.
- **En furgo:** ya no hay `EMP_CARGA_FURGO`. El empleado compra tanto como quepa en la furgo: cajas libres × `CAJA_MAX` (Furgo de transporte: 8 × 40 = 320 uds; **tus propias cajas en la furgo ocupan sitio**, `hueco(c)`). Si tu furgo está llena de tus cajas, `furgoLibre` no la coge y el empleado va andando. La carga se parte en cajas con `enCajas` → `e.cj` (lista de cajas `{it,n}`) y `e.cjv` (cuántas van ya en la furgo); las dos se guardan con la partida dentro de `flags.empresa.emp`.
- **Fases nuevas** (`paso`): en la fábrica, `compra` → `carga` (lleva una caja hasta detrás de la furgo, `trasera(r)`) → `recoge` (vuelve al mostrador, espera 1 s y coge otra) … hasta meterlas todas → `sale`. En la tienda, `vuelta` → `saca` (coge una caja de detrás de la furgo) → `mete1` (la lleva dentro y la vacía con `sacaCaja`, que usa `meter` igual que `descargar`) … → `fin` (suelta la furgo y acaba como antes). El texto del estado dice cuántas cajas lleva («Carga cajas en la furgo (3/8)»).
- Las cajas del empleado **no** van a `c.cj` (no las puedes coger tú) para que no se dupliquen al guardar y cargar. Si se recarga la partida a mitad, se cuentan todas en la furgo (`e.cjv=e.cj.length`) y al llegar las saca.
- La caja de las manos ya la ven los demás jugadores (va en `empMine`). No toca `server.js` ni usa `rnd()`/`pick()`.
- **Pendiente de comprobar en el juego:** que el punto de detrás de la furgo (`trasera`, a `l/2+.8` m) queda bien detrás y no dentro de una pared (si queda delante, cambia el signo de `Math.sin`/`Math.cos` en `trasera`), y que no tardan demasiado en cargar 8 cajas (si tardan, baja el `r.t=1` de `recoge`).

## Ejemplo real: camiones de empresa (y los demás ven las furgos)

- **`coches.js`:** línea nueva en `CARX`: `camion` («Camión de empresa», 🚚, **45 000 €**, color azul `0x1f4e9c`; el color pinta la cabina y la franja de la caja, que es blanca). Justo después de rellenar `SPEC`, `SPEC.camion` se copia de `SPEC.truck` (mismas medidas, 9 × 2,5 m, misma velocidad y depósito), así que choca y frena como el camión. El `carMesh` de abajo lo dibuja con `carMeshTruck` (el mismo modelo que los camiones de la autopista, que no cambian). El concesionario lo vende solo (`dealerCars`). Como está en `CARX`, también vale de acompañante (`PAX_CARS`). Los ajustes que miran `c.t==='truck'` (giro más suave, choques con 3 puntos al conducir, en `servicios-trabajos-fisica.js`) **no** se aplican al `camion`: si gira demasiado brusco, habrá que añadir `||c.t==='camion'` allí.
- **`cajas.js`:** `CAJ_FURGO={transporte:8,van:3,camion:20}`: en el camión caben 20 cajas (800 uds). Tú también lo cargas con la E por detrás (a `l/2+.7` = 5,2 m del centro).
- **`empleados.js`:** `EMP_VEH=['transporte','camion']` son los vehículos de empresa (`misFurgos`, `furgoLibre`). `furgoLibre` coge el que tenga **más sitio libre** (`hueco`) y, si empatan, el más cercano. Todo lo que dependía del tamaño de la furgo usa ahora `med(r)` (ancho y largo del vehículo que lleva: `SPEC[r.c.t]`): choques (`sacar`, `choques`), la zona que esquivan a pie (`camino`), lo que tienen delante al conducir (`estorbo`) y la separación al aparcar (`trazar`: `3+r.i*(largo+1,6)`). `letreros('camion',nombre)` pone el nombre de la empresa en los dos lados de la caja y en las puertas de atrás (lista `R`, rama `camion`: `[x, z, giro, ancho, alto, y]`). `nomV(c)` da «camión» o «furgo» para los textos.
- **Los demás jugadores:** (1) tu furgo y tu camión cuando los conduces o los tienes aparcados: `server.js` tiene ya `'transporte'` y `'camion'` en `CARS4`. (2) Los vehículos de tus empleados: cada entrada de `v` lleva ahora `[id, x, y, z, giro, tipo, color]` (tipo 1 = camión, 0 = furgo). `cleanEmp` de `server.js` acepta los dos campos nuevos, y `modelo(tipo,nombre,col)` (en `empleados.js`) dibuja el camión o la furgo con su color y el nombre de la empresa. Antes siempre se veía una furgo blanca.
- **Fichero nuevo `js/empleados-ver.js`:** para que `empleados.js` no pase de 45 KB, `empMine`, `empRemote`, `empRemoteClear` y `remotos` se han movido ahí sin cambiar lo que hacen (`remotos` lleva su propio `requestAnimationFrame`). `empleados.js` lo carga con una etiqueta `<script>` en su última línea y le pasa lo que necesita en `window.EMPX={RT,emp,muneco,modelo,EMP_PIE,EMP_PASO}`. **`index.html` no cambia.**
- **Hay que subir a la vez:** `js/coches.js`, `js/cajas.js`, `js/empleados.js`, `js/empleados-ver.js` (nuevo) y `server.js`.
- No usa `rnd()` ni `pick()`. **Pendiente de comprobar en el juego:** que el nombre en la caja del camión queda pegado (si flota o se hunde, toca el `1.265` de la rama `camion` de `letreros`), que los empleados aparcan el camión sin meterse en la acera ni en otros coches, que el color del vehículo llega bien a los demás (`c.col`; si sale siempre blanco, es que el coche guarda su color con otro nombre) y, con dos jugadores, que se ven la furgo y el camión, tanto los tuyos como los de los empleados.
