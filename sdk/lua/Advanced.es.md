# Cómo crear un mod jugable

[SDK](README.md) · [Guía](Guide.es.md) · [Funciones y eventos](API.es.md) · [Ejemplos](Examples.md) · [English](Advanced.en.md)

## Un proyecto completo

Usa Python 3.10 o posterior y las herramientas compatibles del juego. En el directorio del SDK ejecuta
`python3 project.py complete mi_gremio --out TRABAJO`. Elige una carpeta vacía para TRABAJO.
Edita el autor y el título traducido en mod.json. Comprueba las licencias. Sigue los pasos de
[validación e instalación](Guide.es.md) con TRABAJO/mi_gremio. El id del mod identifica sus registros
y su almacenamiento. Cambiarlo separa los datos y rompe las referencias anteriores.
También puedes elegir basic, item, recipe, quest, npc, interface, economy, server, multiplayer,
graphics, audio, building, farm, dialogue o apparition. El generador rechaza carpetas ya existentes.

En Gremio de la ribera, recolecta una planta y fabrica el hacha con dos palos y una piedra.
Equípala en primera persona. Consulta el diario de sagas y tu plata. El motor distribuye a los
comerciantes entre los asentamientos aptos. Su presencia depende del lugar y la hora. El puesto
del gremio puede aparecer de 6 a 19. El motor elige quién lo ocupa. El panel permite elegir una
ruta. El servidor comprueba la respuesta y guarda la ruta del personaje. Al caminar sobre terreno
explorado aparece una marca temporal. En cooperativo prueba `/mod river_guild:standing`.

## Poblaciones marinas

Con el SDK en desarrollo, ejecuta `utmark-mod marine list --json` y
`utmark-mod marine habitats` con el juego instalado. Usa `--game DIR`
para elegir otra instalación. Para consultar un grupo modificado, usa
`utmark-mod marine inspect core:orca --mod mi_pack.utmod --json`.
Comprueba las medidas de cada cuerpo en milímetros, el hábitat y el
límite de grupo del servidor en `group_limit`. Si una especie registrada
no puede formar una población, `problem` explica el motivo. Ejecuta
`utmark-mod marine validate mi_pack.utmod` para comprobar las especies
afectadas, incluidos los cambios en cuerpos y hábitats compartidos.
Estas órdenes funcionan sin abrir un mundo y no conceden permisos Lua.
Comprueba el aspecto, la profundidad y el comportamiento en un mundo de prueba.

### Cómo revisar un animal marino

Con el próximo SDK puedes revisar un adulto o un cuerpo concreto.
Elige un archivo de salida nuevo para cada vista.

```sh
utmark-mod marine preview core:orca --game content --out cow.html
utmark-mod marine preview core:orca.calf --game content --out calf.html
```

Abre el archivo local en un navegador con WebGL 2. Arrastra o usa las
flechas para girar. Pausa la animación, recorre el ciclo de nado y cambia
de LOD sin mover la cámara. Revisa los flancos con luz de estudio, albedo
y normales. Varía la profundidad en el modo agua. Activa la persona y la
embarcación para comprobar la escala. Desactívalas para acercarte más.
El identificador indica el cuerpo base de Core. Para ver una piel propia,
pasa el identificador de cuerpo o especie del mod y su carpeta o archivo
con `--mod`. El visor no ejecuta scripts del mod.

Conserva el HTML en local. Contiene una copia de la geometría, las poses
y los mapas. Las texturas llegan hasta 1024 píxeles por lado. El nivel
del agua y la iluminación son orientativos. Antes de compartir el mod,
comprueba en el juego los giros, el espacio libre, los cambios de LOD
y la iluminación.

### Plantillas marinas

El próximo SDK ofrece tres plantillas marinas con cinco nombres. Elige un
nombre por plantilla. `marine-group` y `cetacean` comparten la ruta 1.
Revisa los posibles conflictos con otros mods, incluido Northern Seas.
`marine-species` y `sea-creature` comparten la ruta 2. En `data/deep.json`,
la nueva especie hereda el cuerpo y el nado solitario del tiburón de
Groenlandia. Necesita aguas frías de al menos 34 m de profundidad.
Ambas patrullas incluyen una entrada del diario en español e inglés.

`marine-event` genera el ejemplo de servidor Shore watch con tu identificador.
Cada observador puede recibir un relato sobre la foca gris y otro sobre
una migración estacional, una vez cada uno. Revisa los cuatro permisos de
`lua.json`. Esta plantilla usa `scripts/main.lua`. Genera otras plantillas
con scripts en carpetas distintas.

```sh
utmark-mod create cold_water --template sea-creature
utmark-mod create headland --template marine-event
utmark-mod test headland --game content
utmark-mod marine validate cold_water --game content
utmark-mod package cold_water cold_water.utmod
utmark-mod validate cold_water.utmod --game content --beside headland
```

Sustituye `content` por la carpeta de contenido del juego. Usa las carpetas
de origen con `test` y `--beside`. Antes de compartir los paquetes, indica
la licencia y pruébalos juntos en un mundo nuevo de prueba.

Ejecuta `utmark-mod create soundings --template cetacean` para añadir una
pareja residente. En una especie nueva, asigna a `patrol_like` un perfil
de alta mar de Core y a `patrol_slot` un número del 1 al 4 libre entre
todos los paquetes. Conserva los cuerpos y velocidades, respeta la profundidad
mínima y el límite del grupo y pon `solitary_worlds_milli` a cero. La plaza
reserva una oportunidad por sorteo regional. El grupo necesita un hábitat
adecuado y paso libre. Requiere la Alpha 54.

Antes de empaquetar el GLB, ejecuta
`utmark-mod marine validate-model core:dolphin.adult models/dolphin.glb --json`.
Usa el identificador de cuerpo y los nodos `dolphin_adult` y
`dolphin_adult_lod1`. Incrusta las texturas y conserva las UV del espiráculo
y la jerarquía de cuerpo, cabeza y cola. Exporta `swim`, `sprint` y `glide`
en minúsculas sin extensiones especulares. Esta comprobación muestrea ambos
niveles de detalle y estima los bytes descodificados. No concede permisos Lua.

Para personalizar la pareja, deriva `soundings:dolphin.adult` de
`core:dolphin.adult` en `core:marine_body`. Conserva las dimensiones.
Asigna `models/marine_pair.glb` a `model` y pon el nuevo identificador en
`adult_body` de `soundings:pair`. Solicita `models` con ámbito `shared`.
Sin aprobación local del hash del paquete se mantiene el modelo de Core.

Para variar la silueta dorsal en un solo archivo de cetáceo, añade
`dolphin_adult_swept` y `dolphin_adult_swept_lod1` al mismo esqueleto.
Conserva el espiráculo y una malla lejana más ligera en cada variante.
El validador indica el número de variantes en `forms` y el máximo de
triángulos en cada nivel. Cada individuo conserva su pareja de mallas.

El cuerpo de un delfín o una orca con modelo propio en un grupo
adicional admite `"contact_sound": "sounds/bank_01.wav"`. Solicita
`audio` junto a `models`. Usa un WAV PCM mono de 16 bits a 8–48 kHz,
de un segundo como máximo. Cuenta para el límite de archivos del paquete.
Sustituye la primera llamada de ese cuerpo. El juego controla el tono,
el volumen, la distancia y el momento. Otro ejemplar responde con su voz
habitual.

Para cambiar el pelaje de algunos animales sin alterar la población,
deriva `soundings:grey_seal.adult` de `core:grey_seal.adult`. Asigna
`models/marine_grey.glb` a `model` y 600 a `coat_milli`. Deja la especie
intacta. Con permiso local, unos seis de cada diez adultos con ese
cuerpo de Core lucirán el nuevo pelaje. Cada ejemplar conserva sus
manchas al alejarse. Solo se admite un pelaje alternativo por cuerpo
de Core. Puedes usar cetáceos, focas grises adultas o crías y focas
comunes adultas. El modelo propio de un grupo tiene prioridad.

En un hábitat de delfines, asigna `core:fish.herring` a `school_prey`
y 16 a `school_min_fish`. El primer delfín se acerca por un lado y los
demás lo siguen por el contrario. Los grupos con rutas migratorias entre
plataformas se saltan esta maniobra. `school_families_milli` limita qué
grupos pueden intentarla. Los peces siguen disponibles para la pesca.

### Consulta la guía marina

En la Alpha 54 usa la API `1.0.0-rc.10`. Ambas partes pueden consultar
estas fichas públicas al cargar el script. Cada llamada consume una
consulta de contenido. Pasa `page.next` como `cursor` mientras exista.
Si falta una ficha, la función devuelve nil. La guía omite las posiciones
de los animales.

```lua
local sea = utmark.marine
local page = sea.species({limit=8})
local dolphin = sea.get_species("core:dolphin")
if dolphin then
    local body = sea.body(dolphin.adult_body)
    local home = dolphin.habitat and sea.habitat(dolphin.habitat)
    if body and home then
        utmark.events.on("mod.init", function()
            utmark.log.info(body.length_mm .. " mm / " .. home.id)
        end)
    end
end
```

### Una ballena solitaria

Desde la Alpha 54 puedes modificar el registro `core:humpback` de
`core:marine_species` con un paquete compartido sin crear otra población.
Conserva `solitary_body`, `solitary_worlds_milli` y la posibilidad de un
grupo de un adulto. Aplica una operación `set` por fila al mismo registro.

| Campo | Ejemplo | Efecto |
|---|---|---|
| `solitary_breach_milli` | 500 | Intentos por cada mil primeros ascensos del adulto marcado, de 0 a 1000 |
| `solitary_breach_season` | `core:season.sumar` | Limita los intentos a una estación |
| `solitary_max_rain_milli` | 100 | Permite precipitación de hasta 0,1 en la zona de origen, incluida la nieve |
| `solitary_note` | `legend:oar.note` | Primera anotación del diario |
| `solitary_return` | `legend:oar.return` | Texto adicional tras volver a verla otro día |
| `solitary_rumour` | `legend:oar.rumour` | Respuesta del pescador al informar de la vigilancia costera |

Ambas condiciones requieren una probabilidad de salto. Sin ella se
conserva la original de uno entre dieciséis. El tráfico, el horario de
actividad, la velocidad y el oleaje pueden impedir el salto. Define las
tres claves de texto opcionales en el espacio de nombres del mod y en
ambos idiomas. Se conserva el identificador de descubrimiento. Para
cambiar su aspecto local deriva `legend:humpback.white` de
`core:humpback.white` con `coat_milli` 1000 y un modelo validado.
Conserva las dos medias lunas para poder reconocer al mismo animal
aunque se rechace el permiso de modelos.

### Primer avistamiento marino

En un script de cliente con la API `1.0.0-rc.10`, pide `marine.observe`
para consultar el diario local actual. Llama a `utmark.marine.discovered("core:orca")`
desde un evento. También admite el identificador completo de la ficha.
La yubarta blanca tiene su propia ficha `core:marine.humpback.white`.
Un grupo oculto detrás de tierra no se descubre a través de esta API.

La plantilla de cetáceos da a `soundings:pair` su propia ficha. Usa
`soundings:marine.pair.name` como `name` de la especie y traduce esa clave
y `soundings:marine.pair.note` en los catálogos inglés y español del mod.
La nota opcional `soundings:marine.pair.return` aparece al volver a verla
otro día. Puedes consultar la especie o la ficha `soundings:marine.pair`.
La ilustración procede de la especie base. Si faltan el nombre propio
o la nota, el diario sigue registrando la especie original.

El evento del mismo nombre solo envía `entry` al descubrir la ficha.
No se repite al cargar ni en días posteriores. Vuelve a consultar el
diario si pierdes un evento. El [ejemplo Notas del mar](examples/sea_notes/README.md)
pide además `ui` para mostrar el aviso local.

```lua
utmark.events.on("marine.discovered", function(e)
    if not utmark.marine.discovered(e.entry) then return end
    local es = utmark.localization.language() == "es"
    local message = es and "Nueva ficha marina en tu diario." or "New marine entry in your journal."
    utmark.ui.notify(message)
end)
```

### Elige una maniobra de superficie

Un paquete de servidor con `marine.modify_own` puede elegir una maniobra
para una especie de su propia plaza de patrulla. Usa `natural` para
restaurar la selección habitual o `quiet` para omitir las exhibiciones
voluntarias de orcas, delfines y yubartas. Las variantes de orca también
admiten `spyhop`, `tail_slap` y `breach`. Cada intento cuesta una acción
del servidor, aunque se rechace.

```lua
utmark.events.on("world.start", function()
    utmark.marine.set_behavior("pod", "spyhop")
end)
```

El ejemplo necesita una variante de orca registrada con el nombre
`pod`. Consulta el paquete completo [Vigía del fiordo](examples/fjord_watch/README.md).
Un resultado verdadero acepta la preferencia para esta sesión. No revela
si hay animales cerca. Cada salida debe superar el sorteo y los controles
de hábitat, ruta, tráfico y oleaje. La alimentación y las maniobras en
curso se mantienen. Al detener el script se pierde la preferencia.
Vuelve a aplicarla al iniciar el mundo, también después de cargar.

### Admitir patrullas bajo demanda

Activa `patrol_on_request` en una especie con sus propios `patrol_like`
y `patrol_slot`. Esto cambia la huella de simulación del paquete.
Si omites el campo las patrullas siguen como antes. Usa el permiso
de servidor `marine.spawn`. [Llamada de la marea](examples/tide_call/README.md)
incluye los manifiestos y las órdenes de administrador.

```lua
utmark.events.on("commands.run", function(e)
    if e.name == "visit" then
        utmark.marine.spawn_group("guests", e.player)
    elseif e.name == "end" then
        utmark.marine.dismiss("guests")
    end
end)
```

Cada intento consume una acción. Un resultado verdadero registra la
región de 500 m del jugador activo. Una orden solo puede usar la región
de quien la ejecuta. La petición permanece allí aunque el jugador se mueva.
No revela coordenadas ni presencia de animales. Siguen vigentes el sorteo
de una región de cada 64 por plaza y las reglas de estación, alimento,
tráfico y agua. La misma función admite especies solitarias con su límite
de grupo habitual. Retira la solicitud antes de repetirla y deja 30 segundos
de simulación entre concesiones. La retirada o un fallo del script cancelan
las visitas aún sin verificar. Una vez admitida la familia, sigue su ciclo
normal hasta que todos los observadores se alejen. La petición solo dura
una sesión. Vuelve a solicitarla al cargar.

### Solicitar una travesía de invierno

Usa `marine.modify_own` en el servidor durante `world.start`, también al
cargar la partida. [Vigía de la plataforma](examples/shelf_watch/README.md)
registra `escort` en la plaza 3. Si omites la petición, se conserva la
proporción habitual de migrantes.

```lua
utmark.events.on("world.start", function()
    utmark.marine.start_migration("escort", "south_shelf")
end)
```

Cada llamada consume una acción. Se acepta una petición por plaza.
La variante de delfín o yubarta debe ser tuya y admitir visitas y
migraciones. Si deriva de la yubarta del juego, fija `solitary_worlds_milli`
en 0 para preservar la singularidad de la ballena blanca. El servidor lee
las solicitudes aprobadas antes del primer sondeo. Un resultado verdadero
extiende la ruta de invierno a todos los visitantes aptos sin revelar si
hay animales cerca. La celda del sur debe estar libre y el paso debe ser
seguro. Los residentes permanecen en su zona. Una vez sondeadas, las
rutas se mantienen durante la sesión aunque el script se detenga.

### Señales en la superficie

Los scripts de cliente con `marine.observe` pueden escuchar otros diez
eventos. `marine.surfaced` indica una respiración visible, `marine.dived`
que el espiráculo se ha vuelto a sumergir mientras aún se ve parte del
animal y `marine.breached` que el centro del cuerpo ha salido del agua
a gran velocidad. Desde un asiento, `marine.approached_boat` requiere
que el mismo animal se acerque al menos 35 cm y quede a 15 m o menos
del centro del casco. Si pasa de 15 m o menos a 18 m sin perderlo
de vista, llega `marine.left_boat`, incluso si ya estaba cerca cuando
lo viste por primera vez. Se mide en horizontal y puede moverse
tanto el barco como el animal. Si el diario pierde una observación o
cambia de animal, se corta el seguimiento sin aviso de alejamiento.
Para recibir `marine.group_seen`, centra la vista en dos miembros distintos
de una misma familia en observaciones consecutivas del diario, con un
máximo de tres segundos entre ambas. Prueba a seguir dos aletas o a mirar
sus cuerpos bajo el agua. Si sigues viendo esa familia, el aviso solo se
repite tras perderla de vista más de doce segundos. Al observar otra
familia empieza una secuencia nueva. El aviso indica que has visto un
grupo, sin precisar cuándo se formó.
Cuando ves a una orca en plena maniobra de caza, recibes
`marine.hunt_started`. Un coletazo social por sí solo no activa el aviso.
`marine.migration_started` señala el paso de una familia entre sus zonas
estacionales. Ambos avisos pueden llegar al mirar con la maniobra ya
empezada. Si mantienes la vista en la misma cazadora o la misma familia
hasta el final, recibirás `marine.hunt_finished` o
`marine.migration_finished`. Perderlas de vista no indica que hayan
terminado. Tras más de tres segundos sin verlas, puedes recibir otro
aviso de inicio.

Solo reciben `body`, el perfil del modelo visible.
El diario tiene sus propios identificadores. Una población personalizada
puede compartir modelo con otra especie.

Centra la vista en la aleta o el espiráculo. Puedes perderte el movimiento
entre observaciones, a distancia o en los menús. Los eventos son locales y
no se repiten al cargar. Úsalos para avisos y evita contar objetivos de
misiones compartidas con ellos. El ejemplo [Señales en la superficie](examples/surface_signs/README.md)
sustituye el aviso anterior y cancela su temporizador en cada movimiento.

### Consulta lo que ve un tripulante

En el servidor con `entities` y la API `1.0.0-rc.10`, llama a
`utmark.marine.nearby(player, 12)`. El radio admite enteros de 1 a 12 m.
Si falta el jugador devuelve nil. Si está inactivo, en vuelo libre o
sin dirección de mirada, devuelve una lista vacía. Una consulta espacial
comprueba como máximo los cuatro centros más próximos en un cono de
30° a cada lado de la mirada. Deben estar al mismo lado de la superficie
que los ojos. El terreno, las construcciones, la falta de datos de
colisión o una zona muy edificada pueden ocultarlos. Es una estimación
geométrica. No comprueba las crestas intermedias, la oscuridad, el
follaje ni los píxeles dibujados por otro equipo.

Las filas se ordenan por distancia. `body` indica el perfil de nado.
Varias especies pueden compartirlo. `behavior` describe el estado
observable (`surface`, `submerged`, `ashore`, `spyhop`, `tail_slap`).
`group` es el índice del primer miembro visible del grupo, empezando
por uno. Compáralo solo dentro de la misma respuesta. Puedes leer el
estado de cada animal sin repetir la consulta. No se exponen coordenadas,
identificadores persistentes ni el tamaño real del grupo.

Una fila visible puede incluir `activity`. Solo el animal que ataca puede
tener el valor `"hunt"`. Cada miembro en tránsito entre los extremos de
la ruta migratoria puede tener el valor `"migration"`. En los demás
casos se omite el campo. Un animal puede salir a respirar mientras migra.
Un coletazo por sí solo no indica una cacería. Ningún valor confirma
una captura ni revela animales ocultos.

[Vigía de la costa](examples/shore_watch/README.md) reparte los turnos
entre jugadores con un temporizador de servidor. El diario local sigue
requiriendo que el jugador haga su propio avistamiento.

### Agua bajo el jugador

En el servidor con `terrain` y la API `1.0.0-rc.10`, llama a `utmark.ocean.at(player)`
desde un evento. Consume una consulta espacial. La columna bajo el jugador
puede ser mar, lago o río. Con `w.marine and w.aboard` se distingue a un
tripulante en el mar de un nadador. En seco o si el jugador está
ausente devuelve nil. Suma el desplazamiento con signo de la ola al nivel
en calma para obtener la altura actual. La corriente se mide en metros por
segundo con valores positivos hacia el este y el sur. Una sola columna
no garantiza el paso de una embarcación.

Con el mismo permiso, `utmark.ocean.is_navigable(e.player, "core:humpback")`
comprueba si cabe un adulto a alguna profundidad bajo el observador
durante un metro en la dirección de la mirada. Comprueba en cada columna
la profundidad mínima de la especie, el agua en calma, el fondo y los
cascos. Un resultado positivo no garantiza avistamientos, conexión a
mar abierto ni paso con oleaje.

Cada llamada consume una consulta espacial. El servidor permite una
comprobación por tick entre todos los paquetes. Si recibes `nil`, espera
a otro evento. También puede indicar una especie desconocida, falta de
orientación, vuelo, un observador inactivo o una comprobación incompleta.
Solo `false` significa que el paso está bloqueado.

```lua
utmark.events.on("player.day", function(e)
    local w = utmark.ocean.at(e.player)
    if w and w.marine then
        utmark.log.info(w.body .. " " .. w.depth_m .. " m")
    end
end)
```

## Herramientas botánicas

Asigna a GAME la ruta al directorio de contenido del juego. Elige flora, flower, berry-bush,
fungus o aquatic-plant. Cada plantilla genera registros editables, traducciones y una ficha
del diario. Revisa la cosecha, el hábitat, el orden de aparición, la versión y la licencia.
Estos paquetes cambian el contenido del mundo.

```sh
utmark-mod create field_notes --template flower --game "$GAME"
utmark-mod flora validate field_notes --game "$GAME"
utmark-mod flora inspect field_notes:sky_bell --mod field_notes --game "$GAME"
utmark-mod flora habitats field_notes:sky_bell --mod field_notes --game "$GAME"
utmark-mod flora preview field_notes:sky_bell core:season.sumar --mod field_notes --game "$GAME" --out bell.glb
utmark-mod flora sample field_notes:sky_bell 1 -42 -107 --mod field_notes --game "$GAME" --json
```

Compara los tres niveles de detalle en un archivo GLB nuevo. Revisa la primera variante
en varias estaciones antes de probarla en una partida temporal. La búsqueda usa la semilla
y una celda de 16 m en una isla sin editar. Explora hasta cuatro celdas alrededor y devuelve
milímetros. No indica si la planta está visible en ese momento o si ya se ha recogido.

Usa `utmark-mod flora survey 1 93 81 --game "$GAME" --json` para examinar las plantas
vecinas en una sola consulta. Añade `--mod field_notes` para comparar la misma celda
con tu paquete. Cada entrada de `plants` indica la especie, la posición en milímetros,
la variante y el origen. El sotobosque de un árbol puede sobrepasar el borde de su
celda. Los árboles jóvenes marcados como `sapling` son decorativos. Estas herramientas
funcionan sin conexión. Lua no tiene acceso a esta consulta.

En una planta que permanece tras la cosecha (`keeps_plant`), el fruto maduro tapa la flor.
Si heredas un aspecto con frutos para recoger flores, usa `"fruit": "none"` y `"fruits": 0`
en el aspecto. `flora validate` avisa si el fruto tapa todas las floraciones antes de recogerlo.

La herramienta añade `preferred_biomes` y `habitat_traits` a `flora habitats --json`.
Son pistas del herbario. Consulta las reglas de distribución con `utmark.flora.habitat(id)`.
En una tabla con pesos explícitos, cada bioma omitido tiene peso neutro.

En `flora inspect --json`, `colony_budget` indica el máximo de candidatos con densidad
normal y máxima antes de comprobar el hábitat. Todas las especies comparten las
96 plazas de la celda. Solo las plantas y objetos de la distribución inicial
pueden cumplir `colony_near`.

### Una flor con modelo propio

Disponible desde la Alpha 50. Empieza en una carpeta vacía con el SDK correspondiente.

```sh
utmark-mod create wild_bells --template model-flower --game "$GAME"
utmark-mod flora validate wild_bells --game "$GAME"
utmark-mod flora preview wild_bells:sky_bell core:season.sumar --mod wild_bells --game "$GAME" --out summer.glb --json
utmark-mod flora preview wild_bells:sky_bell core:season.var --mod wild_bells --game "$GAME" --out spring.glb --json
utmark-mod package wild_bells wild_bells.utmod
```

Busca `"authored":true`. Los tres niveles muestran 184, 146 y 86 triángulos
en verano y 94, 74 y 56 en primavera. Sustituye `models/plant_sky_bell.glb`
y los archivos con sufijos `_mid.glb` y `_far.glb` en la carpeta de origen.
El cuarto archivo, `plant_sky_bell_v1.glb`, da a algunas plantas dos flores
con los tallos más juntos. Para verla, usa
`utmark-mod flora preview wild_bells:sky_bell core:season.sumar 1 --mod wild_bells --game "$GAME" --out young.glb`.
La validación cuenta las formas y los niveles antes de ocultar partes por
estación. El ejemplo usa 57.216 bytes de geometría y una imagen base de
16.384 bytes. Quedan fuera el empaquetado del atlas, los niveles de textura,
las listas de instancias y los búferes de dibujo.
El índice 0 corresponde a la forma principal. Las variantes compactas usan
`_v1`, `_v2` y `_v3`, en orden y sin saltos. Cada una conserva una malla de
hasta 96 triángulos a cualquier distancia. Con los dos niveles adicionales
cabe una variante. Mantén la misma imagen y los mismos tipos de material.
Si solo quieres la forma principal, retira la variante. Solo cambia el aspecto.
El nombre sin extensión debe coincidir con la parte local del aspecto
`wild_bells:plant_sky_bell`. Usa el prefijo `plant_`, letras ASCII minúsculas,
dígitos y guiones bajos. La especie de suelo o arbusto de la capa pequeña
y su aspecto procedural deben pertenecer a tu espacio de nombres.

Usa una malla estática y un nodo, en metros, con +Y hacia arriba, la base
centrada en el origen, altura de 0,005 a 5 m y hasta cuatro primitivas.
El juego escala la planta de forma uniforme hasta `height_mm`. El radio
resultante debe caber en `radius_mm`. Las dos caras de un material de doble
cara cuentan para el máximo de 192 triángulos y 576 vértices. Puedes usar una
malla para los tres niveles o incluir las dos mallas adicionales. Conserva los
mismos tipos de material y un radio que difiera como máximo un 20 % del cercano
tras ajustar la altura. Los triángulos no pueden aumentar con la distancia.
Los máximos intermedio y lejano son 160 y 96. Cada archivo ocupa una de las
cuatro plazas para modelos. Usa colores opacos de vértice y de base en
espacio lineal. Para las partes pintadas, incrusta un PNG sRGB opaco en cada GLB.
Mantén los mismos píxeles y partes pintadas en todos los niveles. Usa un cuadrado
de 4 a 256 píxeles de lado en potencias de dos. Limita UV0 a [0,1] y usa el modo
de ajuste al borde en ambos ejes. La textura multiplica el pigmento estacional.
Los mapas de normales, ORM y recorte quedan fuera de este formato. El ejemplo
pinta solo las campanillas, por lo que en primavera no se ven los pétalos.
Nombra los materiales según la parte de la planta.

- `utmark_stem` permanece visible. `utmark_leaf` sigue el calendario de las hojas.
- `utmark_flower` y `utmark_fruit` siguen la floración y la cosecha.
- `utmark_stalk` aparece cuando hay flores o frutos.

La vista previa exporta los tres niveles con el aspecto de la estación.
Conserva la malla original. Para ver el modelo al cargar la isla, aprueba
localmente el paquete exacto de cliente o compartido con permiso `models`.
Sin autorización verás el aspecto procedural de la misma planta. Prueba
ambos casos y revisa la autorización después de cada cambio.
Un modelo exclusivo de planta no ocupa una plaza de herramienta.
`utmark.models.has` consulta las herramientas. Para comprobar la planta
sin iniciar el juego, mira el campo `authored` de la vista previa.

### Consultar la guía de campo

Con Lua 1.0.0-rc.8, tanto el cliente como el servidor pueden leer las definiciones
públicas de `utmark.content` incluso durante el registro. Si el script las consulta,
pruébalo con `utmark-mod test CARPETA --game "$GAME"`. Cada llamada consume una
consulta del presupuesto compartido. `flora.list({limit=32})` devuelve una página de
identificadores en rows. Pasa next como cursor hasta que desaparezca.

```lua
local f = utmark.flora
local id = "core:oxeye_daisy"
local plant = f.get(id)
local habitat = f.habitat(id)
local calendar = f.seasons(id)
if plant and habitat and calendar then
    utmark.events.on("world.start", function()
        utmark.log.info(plant.id .. " " .. habitat.layer)
    end)
end
```

Si stands_in está vacío, la planta está presente todo el año. El multiplicador de
una estación omitida vale uno. Puede faltar la tabla appearance. Cuando la planta
permanece tras la cosecha, consulta yields y season_times para conocer las épocas
de fruto maduro. Su presencia también depende de la última recolección.
Solo el servidor con el permiso quests puede consultar `f.discovered(player,id)`.
Basta con desbloquear la ficha, aunque no se haya pulsado Estudiar. Durante la
partida puedes escuchar core:flora.gathered (issuer, species) y core:achievement.unlocked
(player, achievement). La prueba sin partida no da acceso a jugadores, posiciones,
almacenamiento ni escrituras.

### Recoger a petición del jugador

En la plantilla de flor anterior añade `lua.json` junto a pack.json y crea scripts/main.lua.
Usa un mundo nuevo y autoriza el hash del script antes de jugar. El ejemplo requiere la Alpha 48.

```json
{
  "api": "1.0.0-rc.8", "scope": "server", "revision": 1,
  "entries": ["scripts/main.lua"], "permissions": ["commands", "foraging"],
  "commands": {
    "plants": {"role": "player", "type": "none", "help": "plants"},
    "harvest": {"role": "player", "type": "text", "help": "sky_bell"}
  }
}
```

`scripts/main.lua`

```lua
local u = utmark
u.events.on("commands.run", function(e)
    if e.name == "plants" then
        local rows = u.flora.nearby(e.player, 2)
        u.commands.reply(rows[1] and rows[1].stage or "-")
    elseif e.name == "harvest" then
        if not u.flora.harvest(e.player, "field_notes:" .. e.value) then
            u.commands.reply("-")
        end
    end
end)
```

Pulsa / en una partida individual con mods o en cooperativo. Escribe `/mod` para ver la ayuda
y prueba `/mod field_notes:plants` junto a una campanilla celeste. La consulta devuelve
hasta ocho plantas del propio paquete a 1 o 2 metros, empezando por la más cercana.
Cada fila contiene species, distance_mm, stage (ready, picked o resting) y harvestable.
Un guion indica que no hay coincidencias. `/mod field_notes:harvest sky_bell` solicita la
campanilla disponible más cercana a 2 m como máximo. Tras los dos puntos usa el identificador
local exacto que escribió el jugador. True pone la solicitud en cola. Cuando el script termina
con éxito, el servidor comprueba permisos, alcance, cosecha e inventario. El evento
core:flora.gathered confirma la recogida. Ambas llamadas consumen presupuesto de consultas
espaciales y de acciones. No se pueden usar desde un temporizador ni para otro jugador.

### Regeneración natural

En el ejemplo field_notes, pon `1.0.0-rc.9` como API del manifiesto del servidor y
añade este manejador. Cuando vuelve a crecer una planta o un fruto de tu mod,
recibes el identificador de especie, sin coordenadas ni datos del jugador.
Un jugador cercano puede retrasar la regeneración. Excavar puede impedirla.
La restauración administrativa no envía avisos. Se aplica el límite habitual de
ejecución. Usa el aviso como orientación y vuelve a comprobar la planta antes de recogerla.

```lua
utmark.events.filter("flora.regrown", "species", "field_notes:sky_bell", function(e)
    utmark.log.info(e.species)
end)
```

## Reglas del juego

- Registra datos estáticos en data/*.json antes de crear el mundo. Consulta tipos, campos y límites
  con `utmark-mod fields TIPO`. Hay ejemplos de core:item, core:tool, core:recipe, core:piece,
  core:fauna, core:profession, core:producer y core:achievement. El cargador valida las referencias.
  El motor gestiona rutas, colisiones, construcción, impactos y compraventa. settlements.nearby
  devuelve a 12 m standing, guest cuando procede y store_food, store_fuel, store_materials,
  store_cloth y store_tools.
- Los jornaleros son de solo lectura (1.0.0-rc.4, permiso npcs). npcs.hired(player) lista los de ese jugador
  con id, clave del nombre, job o nil, waits, jobs_left, owed, done, goods y share; no da lugar ni objetivo.
  npcs.hire_rules() cuenta las reglas del anfitrión: per_player, works_away, resting y world_limit. Un script
  no puede contratar, mandar, mover ni despedir a un jornalero, llevar al personaje del jugador ni cambiar esas reglas.
- En el mar (Alpha 54), añade `"needs_dry":false,"ocean_depth_m":12,"clear_m":8`
  a una figura. El anfitrión exige 12 m de profundidad marina en el centro,
  las esquinas y los puntos medios de un cuadrado de 8 m a cada lado del
  centro. Con distancia cero se comprueba solo el centro. La profundidad
  admite enteros de 1 a 100. Se aplica `lift_mm` desde el nivel en calma y
  se ignora la pendiente del fondo. Sin el campo de profundidad, las figuras
  en zonas sumergidas siguen apoyadas en el fondo.
- Apariciones (1.0.0-rc.5, permiso apparitions, servidor). Declara un registro core:apparition en data/*.json
  (`utmark-mod fields core:apparition`): su modelo, cuánto permanece, sus fundidos, hacia dónde mira, dónde
  puede estar y su espera en horas del mundo. apparitions.spawn_near(player, name, min_m, max_m) pide al
  anfitrión un sitio (tus registros se nombran con o sin el nombre de tu paquete delante) que el mundo permita, en seco por defecto, sin edificios y a la vista; devuelve un id opaco, o
  nil y un evento apparition.rejected con reason unknown, player, cooldown, limit, no_place o busy. El estado es
  del anfitrión: apparition.spawned, visible, approached, fading y expired avisan al pack dueño. fade y dismiss
  la terminan antes; cooldown(name) da los segundos que faltan. Dos a la vez por pack, seis por mundo. De una
  aparición viva no se guarda nada, solo su espera. world.air(x, z) (permiso weather) da fog, fog_top,
  visibility_m, light y night del anfitrión. Las dibuja y hace sonar cada cliente que haya aprobado los bytes
  exactos del pack; quien no lo haya hecho juega igual, sin verlas ni oírlas.
- El modelo de una aparición es un .glb autocontenido en metros: pies a la altura 0, frente hacia +Z (en Blender,
  la vista frontal le mira a la cara), un esqueleto o ninguno, sin cámaras ni shape keys y sin más extensión
  que KHR_materials_emissive_strength (de 0 a 50: la Emission Strength de Blender), para lo que deba brillar de noche. En un
  archivo con esqueleto todas las mallas dependen de él; los clips necesitan esqueleto y toman el nombre de las
  acciones de Blender. Los sonidos se ligan en el registro: sound_loop mientras está, sound_appear y
  sound_vanish una vez, companion_sound de cuando en cuando.
  companion_other da a uno de cada dos acompañantes otro modelo con el mismo clip. Son .ogg mono o .wav de 16 bits, de
  60 s y 4 MiB como mucho; un pack trae 16 archivos de estos, 32 MiB entre todos. Límites de un modelo: 8 MiB,
  60000 vértices y 180000 índices tal como se dibujan (una malla usada por dos nodos cuenta dos veces, y una de doble
  cara sin esqueleto también), 64 nodos, 64 huesos, 8 mallas, materiales, clips e imágenes de hasta 1024 px, 20000
  claves, 1024 buffer views y accessors, clips de 30 s. Un solo mapa UV y un color como mucho. El panel de
  administración del anfitrión invoca un registro para probarlo.
  light_range_m, light_color (#rrggbb), light_milli, light_height_dm y light_flicker_milli hacen que la figura ilumine lo
  que la rodea; solo se ve, y se desvanece con ella.
- Desde Alpha 54 una aparición con esqueleto puede tener dos niveles de
  detalle. Exporta exactamente dos nodos de malla, cada uno con una sola
  primitiva, llamados `utmark_lod0` y `utmark_lod1`. Usa el mismo
  esqueleto, silueta, origen, distribución de pesos y material. Simplifica
  la segunda malla. Ambas cuentan para los límites anteriores. Solo se
  dibuja una a la vez, también en las sombras. La lejana se usa al superar
  64 m más un cuarto de la diagonal de la caja en reposo, todo multiplicado
  por la escala. Las figuras normales de varias piezas muestran todas sus
  piezas. Consulta El Kraken y Jörmungandr.
- Historias (1.0.0-rc.5, permiso ui, servidor). Declara un registro core:story: claves de título y texto, tono (tale,
  omen o blessing), una runa en `rune` o el id de un objeto en `icon` y de 3 a 20 segundos. ui.story(player, name) lo muestra a ese
  jugador entre los avisos del juego, en su idioma y firmado con el id de tu pack. Devuelve false si el jugador no
  está, o si no han pasado 3 s desde cualquier tarjeta y 10 s desde otra tuya: guárdalas para un momento que importe.
  No bloquea nada y no se repite al recargar. Para una entrada de diario añade un core:achievement oculto en un grupo
  journal_TUPACK cuya condición cuente core:story.told con match {"story": "tupack:nombre"}, y nombra el grupo con la
  clave tupack:achievement.group.journal_TUPACK. Para un presagio o bendición que dure usa core:effect y status.apply.
- Para el herbario usa un core:achievement oculto de journal_plants. Cuenta core:flora.gathered
  (core:flora.chopped para un árbol) con issuer en player y una sola especie en match, por ejemplo
  `{"species":"tupack:calendula"}`. Añade tupack:calendula.latin en ambos idiomas para el nombre científico.
  El diario usa el aspecto de la planta, las estaciones y los ingredientes de las recetas. Las observaciones
  y el estudio son locales. Solo el servidor confirma la recolección para las misiones.
- Define misiones como core:achievement del grupo saga, con title, description, icon, condition y reward.
  Cuenta eventos por nombre y filtra sus campos. Para recolectar usa issuer en player y para un objetivo
  colectivo usa *. Combina after, after_any, fresh y closes. El diario conserva progreso y pagos pendientes.
  Observa core:achievement.unlocked. core:achievement.rewarded cubre cobros posteriores. Evita duplicar el pago.
  Consulta have, need, open, done y pending mediante quests.progress.
- events.on, once y filter devuelven un id local para events.off. La prioridad más alta se ejecuta primero
  dentro del mod. El filtro compara un escalar. Solo gather.before_bonus acepta events.cancel para suprimir
  la recompensa opcional gather.reward. fish.before_bite admite fishing.window hasta 15 ticks en total.
  recipes.timing admite recipes.duration para recetas propias después del ajuste de habilidad.
- inventory.swap recibe dos listas de una a ocho filas {item,count}, entre 1 y 16 unidades por fila.
  Admite bienes apilables de core o propios para el actor de un intercambio aceptado en el asentamiento.
  inventory.remove retira artículos propios apilables. El desgaste y la reparación afectan a herramientas
  propias sin préstamo. Las ranuras empiezan en 1. En la candidata, las entregas, los efectos y el
  intercambio se limitan a core y al mod. Un intercambio rechazado conserva intacta la mochila.
  Las operaciones de salud, esfuerzo, desgaste y retirada de efectos propios requieren al actor de un
  evento de recolección, fabricación, consumo, pesca o comercio. El daño se restringe a los dos primeros.
  Salud y esfuerzo comparten una espera de 30 ticks y se miden en milésimas. Los comandos respetan estos
  límites. survival.get admite health, stamina, satiety, hydration, warmth y wetness.
- Las posiciones se miden en metros. Las consultas de building o animal aceptan un radio de 1 a 24 y
  devuelven hasta 16 resultados. Vuelve a validar cada id. Los números de jugador caducan. players.handle
  identifica al personaje dentro del mod y la semilla. Nunca lo uses como credencial. La temperatura se
  expresa en grados Celsius y la lluvia y nieve como fracción. Consulta wind_x y wind_z para el viento.
  weather.rain mide en el origen en milésimas. time.calendar devuelve amanecer y ocaso en minutos.
  Usa un contador persistente como clave para sorteos reproducibles.

## Canales, comandos y diálogos

En lua.json del anfitrión declara los emisores y receptores. El prefijo identifica al emisor.
Ambos necesitan messaging. El receptor indica el servicio en listen. Comprueba el tipo mediante
mods.channel. Usa enteros, booleanos o texto de hasta 96 bytes. Cambia la versión del canal si
cambian las reglas de interpretación.

```json
{
  "channels": {"score_v1": "integer"},
  "listen": {"neighbour:score_v1": "integer"},
  "commands": {"score": {"role":"player","type":"none","help":"Ver puntos"}}
}
```

Solicita commands para los comandos. Publica con mods.publish en el canal local. mods.message recibe
channel, type, value y version al tick siguiente. Hay 16 mensajes por tick en la sesión. Son efímeros,
permanecen en el anfitrión y el receptor no puede volver a publicar durante el evento.
Usa `/mod` o `/mod prefijo` para buscar y `/mod paquete:nombre ?` para pedir ayuda.
Un solo argumento none, text, integer o boolean. El servidor comprueba los roles player,
moderator (admin.players) y admin (admin.world). commands.run recibe player, name y value.
commands.reply envía una respuesta privada. En un mod shared, dialogue.submit puede enviar una vez
el índice elegido desde ui.choice a un comando entero de tipo player del propio mod. Valídalo siempre
en el anfitrión. La API carece de acceso al resto del chat y de evaluación de código por texto.

## Presentación y recursos

- ui.panel recibe un título, hasta cinco textos o filas {label,percent} y left o right. Retíralo con
  ui.clear. Usa texto plano de hasta 80 bytes. dialogue.show admite de una a cuatro etiquetas. Alt+1
  a Alt+4 eligen y Alt+5 descarta. map.mark recibe id, etiqueta, metros enteros y duración en ticks.
  Hay ocho marcas por mod y 32 por sesión. El mapa respeta la exploración y conserva aparte los pines.
- Usa prefijos propios en i18n/en.json e i18n/es.json. localization.text sustituye {name} por texto o
  entero. plural elige .one para 1 y .other en los demás casos con {count}. Actualiza al recibir
  localization.changed. Si falta un texto se busca en inglés y después se muestra la clave.
- Para un hacha, maza minera, pala o arma cuerpo a cuerpo en la mano usa models/NOMBRE.glb
  con el objeto paquete:NOMBRE, permiso models y ámbito client o shared. El registro de herramienta
  o arma define el agarre, el trabajo o el ataque. Un arma sin herramienta usa el agarre del garrote.
  Hay tres recetas en custom_object. Se ve en primera persona y en la mano de cualquier jugador que
  lleve el objeto, hasta 16 a la vez. Un cliente sin el modelo muestra geometría del juego.
  Trabaja en metros alrededor de la mano con +Y a lo largo del mango. Una escena, un nodo, una malla y
  un búfer. Hasta cuatro primitivas, materiales e imágenes PNG incrustadas de 512×512, 2 MiB por archivo,
  8192 vértices, 4096 triángulos y límites de ±1 m. Incluye posiciones y normales. El renderizador
  estático admite color, textura, metalicidad y rugosidad. Se excluyen archivos externos, sombreadores
  personalizados, esqueletos y clips nuevos. El agarre y el movimiento nativos animan la herramienta.
  Si falla la carga, se usa geometría del juego.
- Guarda PCM16 mono little-endian en sounds/NOMBRE.wav, con permiso audio, de 8 a 48 kHz, máximo
  cinco segundos y cabecera simple de 44 bytes. audio.play acepta ganancia de 1 a 100 y posición opcional
  a los pies del personaje. El mezclador respeta el volumen de efectos. Una voz por mod y cuatro en total
  con al menos 15 ticks de separación. Usa audio.stop. Los bucles indefinidos quedan excluidos.
  Hasta la candidata 9 los modelos y sonidos comparten cuatro plazas. Desde la candidata 10
  se admiten cuatro GLB y cuatro WAV, hasta 2 MiB por archivo y 8 MiB entre todos.
  Comprueba las cifras con `utmark-mod inspect`. Los paquetes de apariciones mantienen su límite de 16 archivos.
  Un hilo verifica los bytes autorizados y decodifica una vez por
  sesión con un presupuesto de admisión de 48 MiB. El servidor dedicado valida sin recursos gráficos.
  media.py reconstruye los dos recursos originales CC0. Evita redistribuir recursos privados del juego.

## Datos y compatibilidad

En settings indica valores escalares u objetos con default, min, max, choices, group, description
y kind opcional color (#RRGGBB) o key (solo un valor de configuración). Los ajustes se aplican al
reiniciar la sesión y son locales a la huella del paquete. En la candidata, group y description admiten
traducciones con respaldo en en. requires nombra un interruptor booleano independiente. Mientras esté
apagado se aplica el valor predeterminado. Consulta custom_hud. Los ámbitos de mundo y personaje
pertenecen a storage. Falta un editor de ajustes por mundo.

storage.patch aplica un mapa de forma atómica. Hasta 32 campos o posiciones consecutivas desde 1,
cuatro niveles y 128 nodos. Usa claves en minúsculas, enteros, booleanos y texto. Una migración recibe
from, to y scope. Aplica en orden cada paso intermedio dentro de una misma función. Un fallo conserva
el registro anterior. Haz copias antes de cambiar paquetes. La versión guardada y la huella de simulación
siguen determinando el acceso al mundo.

Ejecuta `utmark-mod compare ANTERIOR NUEVO` con dos carpetas para revisar cambios de contenido y permisos
sin ejecutar scripts. Las versiones 0.1.0 a 0.4.0 conservan sus funciones. Fija 1.0.0-rc.5 para la
candidata. Se rechaza 1.0.0 estable. Conserva los paquetes antiguos para recuperar partidas. Tras la
estabilización, un cambio incompatible requerirá versión mayor, nota de migración y, cuando sea seguro,
un alias obsoleto durante al menos una versión menor. Actualmente no hay retiradas previstas.

### Lo que dura y lo que pasa

Las figuras, las tarjetas, las variables de Lua y los temporizadores acaban con la sesión. La espera de una aparición,
storage, los objetos, los efectos y el diario se guardan juntos. Un mundo guardado con una figura presente se carga sin
ella y con su espera empezada. apparition.visible llega una vez por jugador y figura, y otra vez para quien se fue y
volvió. Anota lo que diste en los datos de ese jugador y dentro de la misma función:

```lua
utmark.events.on("apparition.visible", function(e)
  if utmark.storage.get("gift", e.player) then return end
  if utmark.inventory.give(e.player, "core:mead", 1) then utmark.storage.set("gift", true, e.player) end
end)
```

apparition.approached nombra a un solo jugador, el más cercano. Para dar algo a todos los presentes, anótalos en visible.
Un mundo guardado puede incorporar, actualizar o dejar un mod cuyos datos solo tengan apariciones, historias, logros,
efectos y presentación: Partidas, Mods de la partida. El cambio se hace en una copia y con copia de seguridad. Tus datos
de storage esperan en el mundo mientras el mod falta. Un mod con objetos, piezas o criaturas necesita un mundo nuevo.

## Revisión y dudas frecuentes

Revisa procedencia, licencias, huellas y capacidades. Valida contra la versión de juego correcta, prueba
en aislamiento y abre el [ejemplo](Examples.md) en un perfil temporal. Después guarda, carga y vuelve a mirar: ninguna
herramienta dice si se ve bien o si divierte. En Control Center consulta memoria, duración
media y máxima y las últimas 128 muestras. Lo que un script puede gastar se cuenta, no se
cronometra. Por tick: 40000 instrucciones, 64 llamadas, 64 lecturas del mundo en torno a un lugar, 64
ejecuciones, 8 acciones y 32 MiB tomados; además, 16 temporizadores y 1 MiB retenidos. Muchos scripts comparten
los totales de la sesión (640000 instrucciones, 1600 llamadas, 400 lecturas, 3200 ejecuciones, 200 acciones, 800
temporizadores): consulta `mods.budget()` (1.0.0-rc.5) en vez de suponerlo. Gastada la mitad del presupuesto de un
tick, un evento corriente se omite y un temporizador vencido espera al siguiente; cargar, guardar y terminar nunca
se omiten. Una sola ejecución que supere el presupuesto entero detiene el script. El informe cuenta `missed` y
`slow`, y nombra lo rechazado en `incidents`. El límite de memoria excluye reservas del motor. Activa solo fuentes revisadas.

¿Por qué no hay descargas? El catálogo de producción carece de clave de confianza.
¿Por qué falta el panel? Revisa consentimiento local, ámbito, perfil, visibilidad del HUD y diagnóstico.
¿Por qué se rechaza una partida? Recupera sus versiones y usa el editor con copia para cambios compatibles.
Si retiras un paquete, revoca el consentimiento, marca la entrada como retirada, firma un índice posterior, conserva
huella y copia de recuperación para los propietarios y publica instrucciones. La distribución del SDK
y del juego requiere una decisión manual independiente.

## Segunda candidata

Fija rc.2 para las novedades. Los manifiestos de rc.1 conservan sus funciones anteriores.
En cliente, ui.table(title, rows, side) recibe entre uno y cinco pares de textos breves.
Elige left o right. Cada celda ocupa hasta tres líneas. Usa textos cortos para pantallas estrechas.

En un paquete shared con ui y commands, dialogue.offer recibe título, comando declarado de
tipo player y de uno a cuatro registros como `{label="Río",value=2}`. El argumento debe coincidir
con el tipo del comando. Se aceptan enteros y booleanos. El texto se limita a un identificador
de paquete de hasta 32 bytes. En ui.choice llama una sola vez a dialogue.submit con el nombre
del comando. El servidor valida el valor enviado. Comprueba el resultado en la respuesta.
Alt+1 a Alt+4 eligen y Alt+5 descarta. Con mando, pulsa arriba o abajo en la cruceta y
confirma con el botón inferior. El derecho descarta. Consulta Gremio de la ribera.

En servidor con quests, llama a quests.journal(player,1) y sigue next hasta cero. Cada
paso examina ocho definiciones nativas y omite las ocultas. Puede haber páginas vacías
antes de la última. quests.rewards(player,id) devuelve hasta 32 registros de item, count
y owed. Con survival, survival.clothing(player) muestra hueco, objeto y desgaste de cada
prenda y el aislamiento efectivo insulation_mc. Con players, combat.protection(player,damage)
devuelve percent y remaining para daños de 1 a 100000 antes de la armadura. No aplica el golpe.

## Tercera candidata

Consulta quests.entry y quests.links para el personaje actual. Usa quests.discoveries
para las notas desbloqueadas. Sigue next hasta cero, incluso si una página viene vacía.
El Gremio de la ribera incluye una nota oculta y una saga que concede una recompensa.

Para gestionar construcciones consulta [Cobertizo de abedul](examples/custom_building/README.md).
Declara el ámbito server, los permisos commands y construction y las órdenes tipadas.
Usa entities.place desde place con el identificador local como texto. Para entities.remove
y entities.hinge usa remove, open o close con el número exacto de la pieza. El jugador
debe escribir la orden. El valor true reserva una operación. Al terminar la función el
servidor aplica sus reglas y comunica el resultado. Comprueba la respuesta o el evento.
Solo se admiten las piezas de tu paquete. Cada jugador conserva sus permisos habituales.
