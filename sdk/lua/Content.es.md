# Leer el contenido · utmark.content

[SDK](README.md) · [English](Content.en.md) · [API](API.es.md)

Desde la API de Lua 1.0.0-rc.6 un script puede preguntar por todo lo que la sesión ha cargado: las definiciones del juego y
las de cada paquete en uso. No necesita permiso. Las respuestas son las mismas para todos los jugadores y en todas las
máquinas de una sesión.

## Tipos, definiciones y campos

El contenido se compone de **tipos** (`core:item`, `core:food`, `core:recipe`...). Cada tipo tiene **definiciones** con un
id, y cada definición tiene los **campos** que su tipo declara.

```lua
local c = utmark.content

local carne = c.get("core:food", "core:food.raw_meat")
-- carne.item == "core:raw_meat", carne.satiety == 7000, carne.effect == "core:queasy"

local gramos = c.field("core:item", "core:raw_meat", "weight_g")
if c.exists("core:item", "otromod:queso") then ... end
```

`get` da nil si no existe la definición. Un campo que el tipo no tiene es un error del script y lo detiene, así que pregunta
a `c.schema(tipo)` cuando no conozcas los nombres:

```lua
local campos = c.schema("core:food")
for i = 1, #campos do
  local f = campos[i]   -- f.name, f.type, f.required, f.min, f.max, f.one_of, f.default, f.names, f.side
end
```

`c.types()` lista los tipos y `c.kind(id)` cuenta uno: cuántas definiciones, cuántos campos y qué se puede hacer con él.

## Una cosa, varias definiciones

Un objeto que se come son dos definiciones: el `core:item` y un `core:food` que lo nombra. `resolve` las reúne, se empiece
por la que se empiece:

```lua
local carne = c.resolve("core:item", "core:raw_meat")
-- carne.item.weight_g, carne.food.satiety, carne.bait.speed_milli
```

Las relaciones salen de lo que cada tipo declara, nunca de cómo se escribe un id:

```lua
local usos = c.referenced_by("core:item", "core:raw_meat", { kind = "core:recipe" })
for i = 1, #usos.rows do
  local fila = usos.rows[i]   -- fila.kind, fila.id, fila.field ("inputs")
end
local nombra = c.references("core:food", "core:food.raw_meat")   -- el objeto y el efecto
```

## Colonias vegetales

```lua
local c = utmark.content
local plant = c.get("core:flora", "core:chanterelle")
if plant then
  local look = c.get("core:plant_look", plant.look)
  local hosts = c.references("core:flora", plant.id, { kind = "core:flora" })
end
```

Con `density_milli` a 0 y `colony_per_cell_milli` a 500 se intenta crear una colonia por cada dos
celdas de 16 m de media con densidad normal. Elige `colony_size_min` y `colony_size_max` entre 1 y 24 y
`colony_spread_mm` entre 50 y 3500. `colony_near` admite identificadores de flora o categorías como `tree`.
Solo los identificadores aparecen como enlaces. Usa `colony_on_host` para que la colonia desaparezca con
su anfitrión. El servidor comprueba la recolección, la estación y el rebrote. La consulta describe la
especie y no expone las ubicaciones de las plantas.

## Colonias de humedal

La Alpha 58 incorpora `colony_marsh_damp_milli` (1–1000). Prueba 680 en
una planta de la capa pequeña con `moisture_min_milli` a 450 y
`colony_per_cell_milli` a 690. Si el centro de la colonia tiene poco
drenaje, aún puede crecer en suelo emergido de `wetland_valley` con al
menos un 68 % de humedad climática. Cada planta necesita la misma humedad
y debe cumplir los demás requisitos del lugar. Solo se usan plazas libres.
Los dos valores de partida deben ser positivos y `colony_on_host` debe ser
falso. Para una especie conocida puedes leer el umbral opcional con
`utmark.flora.habitat(id).colony_marsh_damp_milli`. Omite el campo para
conservar la regla de drenaje original.

## Riberas y plantas flotantes

Para una colonia de ribera, usa `shore_wetness_min` (0–15). Mide el contacto con aguas
interiores. Compara `core:common_reed` (`flower = "panicle"`) y `core:cattail` (`fruit = "spadix"`).

Para las hojas flotantes, declara un `core:plant_look` con `habit = "floating"` y usa su
identificador completo en el campo `look` de la especie. Toma como ejemplo `core:water_lily`.
Usa `kind = "ground"`, `layer = "small"`, `density_milli` y `colony_per_cell_milli` a cero,
sin recolección, extracción ni rebrote. El cliente coloca hasta seis grupos por celda de
16 m en lagos tranquilos y poco profundos. Admite grava entre los materiales. La altitud
se aplica a la superficie del agua. El grupo entero debe caber sobre agua al mismo nivel.
Mantén `radius_mm × scale_max_milli / 1000` por debajo de 3000 mm. El hielo, las
corrientes o una edición pueden ocultar las hojas. No se guardan ni se pueden recoger.

```lua
local c = utmark.content
local lily = c.get("core:flora", "core:water_lily")
if lily then
  local shape = c.get("core:plant_look", lily.look)
  if shape and shape.habit == "floating" then
    local seasons = shape.flower_in
  end
end
```

## Recolección después de la lluvia

Desde la Alpha 44 puedes añadir `bonus_rain_milli` (1–1000) a una definición
o un parche de `core:flora`. Indica la cosecha `yields`, el objeto adicional
`gather_bonus` y una probabilidad positiva en `gather_bonus_milli`.
Por ejemplo, `core:bolete` usa 500 para la probabilidad fija por ejemplar
y 250 para el umbral de lluvia. Para obtener el objeto extra hace falta
que la planta dé su cosecha normal y que la lluvia líquida local alcance
una media de 250 milésimas durante las dos últimas horas de juego.
La nieve queda excluida. El servidor toma muestras cada media hora,
empezando 15 minutos atrás. Omite el campo para que la bonificación
siga siendo independiente de la lluvia.

## Recolección por trabajadores

Desde la Alpha 45, una definición o un parche de `core:flora` puede fijar
`hand_priority` a un entero entre 0 y 4. Usa 0 para reservar una especie
a los jugadores. Si omites el campo, su prioridad es 1. Los valores más
altos tienen preferencia entre plantas con el mismo destino. Los cofres
especializados tienen prioridad sobre los generales. Un mismo tipo de
cofre debe admitir toda la cosecha. El servidor comprueba la estación,
la zona de recolección, las existencias y el espacio disponible.

Para reservar los boletos a los jugadores, añade esta entrada a `patches`
en un paquete que dependa de core.

```json
{
  "target_kind": "core:flora",
  "target_id": "core:bolete",
  "operations": [{"op": "set", "field": "hand_priority", "value": 0}]
}
```

## Las listas vienen por páginas

Nada entrega un tipo entero de una vez. Una página es `{ rows, total, next }`; pasa `next` como `cursor` para la siguiente.
Una página trae 32 filas salvo que `limit` diga otra cosa, 64 como mucho.

```lua
local cursor
repeat
  local pagina = c.list("core:item", { limit = 64, cursor = cursor })
  for i = 1, #pagina.rows do local id = pagina.rows[i] end
  cursor = pagina.next
until not cursor
```

## Encontrar sin una lista de ids

```lua
local ligeros = c.find("core:item", {
  where = { category = "food", weight_g = { max = 500 }, tags = { has = "meat" } },
  fields = { "weight_g", "fresh_hours" },
  sort = "weight_g",
  limit = 16,
})
```

Una condición es un valor (el campo es igual a él) o una tabla con `is`, `not`, `min`, `max`, `any` (uno de una lista),
`has` (una lista lo contiene) y `present`. `pack` y `namespace` se quedan con las definiciones de un paquete: así encuentra
un mod lo que otro mod ha añadido. `fields = "all"` da las definiciones enteras. Las filas van por id, o por `sort` con los
empates por id. `c.count(tipo, consulta)` solo cuenta.

## De dónde viene una definición

`c.origin(tipo, id)` da `{ pack, version, namespace, replaced }`. `c.packs()` lista los paquetes de la sesión y `c.pack(id)`
dice cuántas definiciones de cada tipo aporta uno.

## Límites

- 32 preguntas por tic para un script y 800 para todos los scripts de una sesión juntos; `utmark.mods.budget().lookups_left`
  dice cuántas quedan. Al pasarse, el script se detiene, como con cualquier otro límite. Pregunta una vez al cargar el script
  o en `world.start` y guarda lo que necesites.
- Como mucho 8 condiciones y 16 campos elegidos en una consulta.
- Una definición que el juego oculta hasta que un jugador la descubre (algunas hazañas) no se cuenta, ni se lista, ni se da.
- Un script lee; no cambia ninguna definición. Un mod las cambia como datos: [Contenido nuevo, variantes y cambios](Changing.es.md).

## Desde una terminal

`utmark-mod content` hace las mismas preguntas sin un script, sobre el juego solo o con tu mod (`--mod CARPETA`):

    utmark-mod content types
    utmark-mod content get core:food core:food.raw_meat
    utmark-mod content resolve core:item core:raw_meat --json
    utmark-mod content referenced_by core:item core:raw_meat
    utmark-mod content find core:item --query '{"where":{"tags":{"has":"meat"}},"fields":["weight_g"],"sort":"weight_g"}'
    utmark-mod content coverage

## Siembra y polinización

Para obtener semillas en verano, indica el objeto en
`core:flora.gather_bonus` y pon `gather_bonus_milli` en 350 para que
el 35 % de las plantas dé semillas. Activa `keeps_plant` y usa
`season_times` para anular la cosecha principal fuera del verano.
Sin cosecha, la planta que sigue en pie tampoco da el objeto adicional.
Crea una receta de huerto que consuma una semilla. En `outputs` pon
primero el alimento y después una semilla de repuesto. Por ejemplo,
la receta de fresas consume un `core:strawberry_runner` y devuelve
cinco `core:wild_strawberries` y un estolón.

Añade `pollinator_crop` a las etiquetas del primer producto para obtener
una unidad más al cosechar a 12 metros o menos de una colmena en
horizontal. El cultivo debe estar maduro y el ritmo de crecimiento
del día debe ser positivo. Tener varias colmenas da la misma bonificación
que tener una. Los productos secundarios conservan su cantidad.

## Animales domésticos y frutos silvestres

La lista opcional `browse` de `core:livestock` admite hasta ocho
identificadores de flora por orden de preferencia. Por ejemplo, en
`core:livestock.hen` puedes poner
`["core:wild_strawberry", "core:lingonberry"]`. Elige plantas de tipo
`ground` con `density_milli` positiva y `keeps_plant` activo. Una lista
vacía desactiva la búsqueda. Cada amanecer, hasta cuatro animales que
siguen hambrientos tras la alimentación habitual se turnan para buscar
frutos maduros a 1,2 m o menos. La planta tarda en volver a dar fruto.
Nadie recibe objetos ni progreso de recolección. Todos los jugadores
necesitan el mismo paquete.

## Huertos de los asentamientos

En una receta de huerto de `core:producer`, asigna a `yard_crop` el valor
`food` o `cloth` para incluirla en la rotación de los asentamientos.
Por ejemplo, el lino abastece la reserva de tejidos. Usa `none` para
excluir una receta derivada. Elige un bancal con ingredientes de siembra
que no requiera agua, festividades ni tiradas de azar. La rotación sigue
el identificador de receta, el bancal y el día. Se omiten los cultivos
que dejarían de crecer antes de la cosecha. Sembrar cuesta una unidad
de alimento.
