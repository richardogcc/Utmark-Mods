# Referencia de Utmark Lua 0.1.0

B indica ambos lados, C el cliente y S el anfitrión o servidor. Todas las funciones aparecieron en 0.1.0. Salvo indicación expresa, no persisten. Las llamadas requieren un callback, salvo registro, temporizadores y consultas de mods. Un tipo, permiso, ámbito, argumento o ID de jugador inválido detiene solo esa instancia. Los IDs de jugador son enteros de sesión.

| Función | Resultado | Lado | Permiso | Efecto y errores |
|---|---|---|---|---|
| `utmark.events.on(name:UtEventName,callback:fun(event: UtEvent),priority?:integer)` | — | B | — | Suscribe al registrar. Prioridad de −10 a 10, por defecto 0. Un evento desconocido o privado detiene el script. |
| `utmark.events.cancel()` | `boolean` | S | inventory | Veta solo la bonificación durante gather.before_bonus. Mantiene el rendimiento original. |
| `utmark.time.after(ticks:integer,callback:fun(id: integer))` | `integer` | B | — | Ejecuta una vez en 1…2592000 ticks. Devuelve el ID. |
| `utmark.time.every(ticks:integer,callback:fun(id: integer))` | `integer` | B | — | Repite con el mismo intervalo. Agrupa vencimientos atrasados. |
| `utmark.time.cancel(timer:integer)` | `boolean` | B | — | Elimina el temporizador. Falso si ya no existe. |
| `utmark.time.tick()` | `integer` | B | — | Ticks desde que arrancó esta instancia, también al restaurar. |
| `utmark.localization.language()` | `string` | C | — | Código del idioma elegido para el texto local. |
| `utmark.mods.context()` | `'client'\|'server'` | B | — | Lado actual. Un paquete compartido se ejecuta por separado en cada lado. |
| `utmark.mods.setting(key:string)` | `UtScalar` | B | — | Lee un ajuste declarado. Una clave desconocida produce un error. |
| `utmark.log.info(text:string)` | `boolean` | B | — | Escribe una línea corta identificada. Falso al alcanzar el límite. Evita datos privados. |
| `utmark.ui.notify(text:string)` | `boolean` | B | ui | Aviso local o anuncio del anfitrión a todos. Frecuencia limitada. El anuncio requiere una sesión de red. |
| `utmark.ui.indicator(text:string)` | `boolean` | C | ui | Reemplaza un indicador acotado del HUD. El texto vacío lo oculta. |
| `utmark.storage.get(key:string,scope?:UtScope)` | `UtScalar\|nil` | B | storage | Lee solo un valor propio. Devuelve nil si falta. |
| `utmark.storage.set(key:string,value:UtScalar,scope?:UtScope)` | `boolean` | B | storage | Guarda un valor. Los errores de cuota, versión o ámbito detienen el script. |
| `utmark.storage.remove(key:string,scope?:UtScope)` | `boolean` | B | storage | Borra una clave. Es idempotente y persiste. |
| `utmark.world.day()` | `integer` | B | — | Día del juego desde cero. Suma uno para mostrarlo. |
| `utmark.world.season()` | `string` | S | — | ID de estación del calendario, por ejemplo core:season.vetr. |
| `utmark.weather.rain()` | `integer` | S | — | Precipitación en el origen del mundo, de 0 a 1000. |
| `utmark.players.name(player:integer)` | `string` | B | — | Nombre visible actual. El cliente solo puede consultar el suyo. No lo uses como clave. |
| `utmark.players.health(player:integer)` | `integer\|nil` | S | — | Salud en unidades del juego, 100000 al máximo. Nil si no hay constantes vitales. |
| `utmark.items.exists(item:string)` | `boolean` | S | — | Comprueba un ID de objeto con espacio de nombres. |
| `utmark.inventory.count(player:integer,item:string)` | `integer` | S | — | Unidades en la bolsa. Un objeto desconocido produce un error. |
| `utmark.inventory.give(player:integer,item:string,count:integer)` | `boolean` | S | inventory | Entrega de 1 a 16 unidades mediante el inventario. Falso si falta espacio o se alcanza el límite. Persiste. |
| `utmark.status.apply(player:integer,effect:string)` | `boolean` | S | survival | Aplica un efecto temporal declarado. Falso si es desconocido, no está disponible o se alcanza el límite. Guardado normal. |
| `utmark.economy.exchange(player:integer,paid:string,received:string)` | `boolean` | S | trade | Intercambia una unidad por otra en la bolsa del comprador solo durante core:settlement.traded. Es atómico y persiste. Falso al rechazarse. |
| `utmark.fishing.bonus(player:integer)` | `boolean` | S | fishing | Solo durante fish.before_bite y para ese jugador. Añade seis ticks a esta picada, con un máximo conjunto de 15. |

## Eventos

Los callbacks reciben una tabla de datos o nil en señales sin campos. Los temporizadores reciben su ID. Los eventos core son posteriores e informativos. El motor entrega una copia acotada de los campos públicos. Los campos opcionales pueden faltar.

### Ambos

`mod.load`, `mod.init`, `world.start`, `session.end`, `mod.unload`, `storage.migrate`, `core:player.joined`, `player.renamed`.

### Señales del servidor

`world.load`, `world.save`, `player.leaving`, `player.respawn`, `player.day`, `player.damage`, `player.heal`, `player.hunger`, `player.thirst`, `player.warmth`, `world.day`, `world.dawn`, `world.night`, `world.season`, `gather.before_bonus`, `gather.reward`, `fish.before_bite`.

### Eventos nativos del servidor

`core:player.spawned`, `core:player.left`, `core:player.died`, `core:region.entered`, `core:item.consumed`, `core:clothing.changed`, `core:effect.applied`, `core:effect.ended`, `core:bed.claimed`, `core:bed.slept`, `core:bed.morning`, `core:inventory.changed`, `core:craft.started`, `core:craft.completed`, `core:craft.cancelled`, `core:craft.blocked`, `core:flora.gathered`, `core:flora.struck`, `core:pile.taken`, `core:item.repaired`, `core:item.dropped`, `core:combat.equipped`, `core:combat.struck`, `core:combat.assisted`, `core:build.placed`, `core:build.removed`, `core:build.repaired`, `core:build.hinge_changed`, `core:build.fueled`, `core:fauna.spawned`, `core:fauna.bit`, `core:fauna.butchered`, `core:livestock.tended`, `core:settlement.traded`, `core:settlement.errand_done`, `core:favour.changed`, `core:promise.changed`, `core:achievement.changed`, `core:fish.cast_out`, `core:fish.reeled`, `core:fish.bite`, `core:fish.caught`, `core:fish.lost`, `core:fish.speared`, `core:weather.changed`, `core:weather.lightning`, `core:time.jumped`, `core:producer.taken`, `core:cook.started`, `core:cook.taken`, `core:arrow.taken`.

El jugador se indica con player, o issuer en recolección nativa. player.day se entrega por jugador conectado al cambiar el día. Los cambios de salud y los cruces de deciles de hambre, sed y calor llevan before y after. Una captura lleva fish y grams, una receta recipe y un comercio got. gather.reward contiene player, item y count. El veto en gather.before_bonus solo elimina esa bonificación. fish.before_bite abre la ampliación limitada. storage.migrate incluye from, to y scope. El guardado y la descarga en el servidor solo permiten registro de diagnóstico y operaciones internas.

## Ejemplos

1. [Hola Utmark](examples/hello_utmark/scripts/main.lua) · client
2. [Bienvenida](examples/welcome_player/scripts/main.lua) · client
3. [Mejor pesca](examples/better_fishing/scripts/main.lua) · server
4. [Recursos dobles](examples/double_resources/scripts/main.lua) · server
5. [Recompensa diaria](examples/daily_reward/scripts/main.lua) · server
6. [Invierno](examples/winter_survival/scripts/main.lua) · server
7. [Receta de cordaje](examples/custom_recipe/scripts/main.lua) · server
8. [Misión de pesca](examples/custom_quest/scripts/main.lua) · server
9. [Comerciante](examples/merchant/scripts/main.lua) · server
10. [Indicador de día](examples/custom_hud/scripts/main.lua) · client
11. [Saludo del servidor](examples/server_welcome/scripts/main.lua) · server
12. [Pesca estacional](examples/seasonal_fishing/scripts/main.lua) · server
13. [Estadísticas](examples/player_statistics/scripts/main.lua) · server
14. [Eventos del mundo](examples/world_events/scripts/main.lua) · server
15. [Dificultad configurable](examples/hardcore_rules/scripts/main.lua) · server
