---@meta
---Utmark Lua 1.0.0-rc.11 · editor only
---@alias UtScalar string|integer|boolean
---@alias UtScope integer|'world'|'global'|'profile'
---@alias UtEventName
---| 'mod.load'
---| 'mod.init'
---| 'mod.unload'
---| 'world.start'
---| 'session.end'
---| 'storage.migrate'
---| 'player.renamed'
---| 'core:player.joined'
---| 'world.load'
---| 'world.save'
---| 'player.leaving'
---| 'player.respawn'
---| 'player.day'
---| 'player.damage'
---| 'player.heal'
---| 'player.hunger'
---| 'player.thirst'
---| 'player.warmth'
---| 'world.day'
---| 'world.dawn'
---| 'world.night'
---| 'world.season'
---| 'gather.before_bonus'
---| 'gather.reward'
---| 'fish.before_bite'
---| 'food.before_consume'
---| 'food.modify_nutrition'
---| 'item.modify_durability_loss'
---| 'gather.modify_yield'
---| 'fishing.modify_reward'
---| 'effect.before_apply'
---| 'flora.modify_regrowth'
---| 'flora.regrown'
---| 'core:player.spawned'
---| 'core:player.left'
---| 'core:player.died'
---| 'core:region.entered'
---| 'core:item.consumed'
---| 'core:clothing.changed'
---| 'core:effect.applied'
---| 'core:effect.ended'
---| 'core:bed.claimed'
---| 'core:bed.slept'
---| 'core:bed.morning'
---| 'core:inventory.changed'
---| 'core:craft.started'
---| 'core:craft.completed'
---| 'core:craft.cancelled'
---| 'core:craft.blocked'
---| 'core:flora.gathered'
---| 'core:flora.struck'
---| 'core:pile.taken'
---| 'core:item.repaired'
---| 'core:item.dropped'
---| 'core:combat.equipped'
---| 'core:combat.struck'
---| 'core:combat.assisted'
---| 'core:build.placed'
---| 'core:build.removed'
---| 'core:build.repaired'
---| 'core:build.hinge_changed'
---| 'core:build.fueled'
---| 'core:fauna.spawned'
---| 'core:fauna.bit'
---| 'core:fauna.butchered'
---| 'core:livestock.tended'
---| 'core:settlement.traded'
---| 'core:settlement.errand_done'
---| 'core:favour.changed'
---| 'core:promise.changed'
---| 'core:achievement.changed'
---| 'core:fish.cast_out'
---| 'core:fish.reeled'
---| 'core:fish.bite'
---| 'core:fish.caught'
---| 'core:fish.lost'
---| 'core:fish.speared'
---| 'core:weather.changed'
---| 'core:weather.lightning'
---| 'core:time.jumped'
---| 'core:producer.taken'
---| 'core:cook.started'
---| 'core:cook.taken'
---| 'core:arrow.taken'
---| 'core:water.drunk'
---| 'core:flask.filled'
---| 'core:producer.put_in'
---| 'core:achievement.unlocked'
---| 'core:achievement.rewarded'
---| 'commands.run'
---| 'mods.message'
---| 'recipes.timing'
---| 'apparition.spawned'
---| 'apparition.visible'
---| 'apparition.approached'
---| 'apparition.fading'
---| 'apparition.expired'
---| 'apparition.rejected'
---| 'ui.choice'
---| 'localization.changed'
---| 'player.moved'
---| 'ui.theme_changed'
---| 'marine.discovered'
---| 'marine.surfaced'
---| 'marine.dived'
---| 'marine.breached'
---| 'marine.approached_boat'
---| 'marine.left_boat'
---| 'marine.group_seen'
---| 'marine.hunt_started'
---| 'marine.hunt_finished'
---| 'marine.migration_started'
---| 'marine.migration_finished'
---| 'ui.screen_opened'
---| 'ui.screen_closed'
---| 'radial.opened'
---| 'radial.selected'
---| 'radial.closed'
---| 'gesture.started'
---| 'gesture.finished'
---| 'gesture.cancelled'
---| 'sky.sunrise'
---| 'sky.sunset'
---| 'sky.moonrise'
---| 'sky.moonset'
---| 'sky.phase_changed'
---| 'sky.red_moon_started'
---| 'sky.red_moon_ended'
---| 'sky.aurora_started'
---| 'sky.aurora_ended'
---| 'sky.eclipse_started'
---| 'sky.eclipse_ended'
---| 'sky.meteor_shower'
---| 'sky.profile_changed'
---@class UtEvent
---@field player? integer
---@field issuer? integer
---@field species? string
---@field item? string
---@field count? integer
---@field fish? string
---@field grams? integer
---@field got? string
---@field recipe? string
---@field name? string
---@field region? string
---@field day? integer
---@field season? string
---@field before? integer
---@field after? integer
---@field scope? UtScope
---@field from? integer
---@field to? integer
---@field index? integer
---@field value? UtScalar
---@field achievement? string
---@field language? string
---@field channel? string
---@field version? string
---@field type? string
---@field id? integer
---@field distance? number
---@field reason? string
---@field x? number
---@field y? number
---@field z? number
---@field [string] any

utmark = {}
utmark.events = {}

---Subscribe at registration. Priority −10…10, default 0. Unknown or private event stops the script.
---Suscribe al registrar. Prioridad de −10 a 10, por defecto 0. Un evento desconocido o privado detiene el script.
---B · base · 0.1.0
---@param name UtEventName
---@param callback fun(event: UtEvent)
---@param priority? integer
---@return integer
function utmark.events.on(name, callback, priority) end

---Veto the optional gathering bonus during gather.before_bonus only. Base yield remains.
---Veta solo la bonificación durante gather.before_bonus. Mantiene el rendimiento original.
---S · inventory · 0.1.0
---@return boolean
function utmark.events.cancel() end
utmark.time = {}

---Schedule once in 1…2592000 ticks. Returns a timer ID.
---Ejecuta una vez en 1…2592000 ticks. Devuelve el ID.
---B · base · 0.1.0
---@param ticks integer
---@param callback fun(id: integer)
---@return integer
function utmark.time.after(ticks, callback) end

---Repeat after the same interval. Missed intervals coalesce.
---Repite con el mismo intervalo. Agrupa vencimientos atrasados.
---B · base · 0.1.0
---@param ticks integer
---@param callback fun(id: integer)
---@return integer
function utmark.time.every(ticks, callback) end

---Remove a timer. False if already gone.
---Elimina el temporizador. Falso si ya no existe.
---B · base · 0.1.0
---@param timer integer
---@return boolean
function utmark.time.cancel(timer) end

---Ticks since this instance started, including restored sessions.
---Ticks desde que arrancó esta instancia, también al restaurar.
---B · base · 0.1.0
---@return integer
function utmark.time.tick() end
utmark.localization = {}

---Selected language code for local text.
---Código del idioma elegido para el texto local.
---C · base · 0.1.0
---@return string
function utmark.localization.language() end
utmark.mods = {}

---Current side. A shared package runs separately on each side.
---Lado actual. Un paquete compartido se ejecuta por separado en cada lado.
---B · base · 0.1.0
---@return 'client'|'server'
function utmark.mods.context() end

---Read a declared setting. Unknown key is an error.
---Lee un ajuste declarado. Una clave desconocida produce un error.
---B · base · 0.1.0
---@param key string
---@return string|number|boolean
function utmark.mods.setting(key) end
utmark.log = {}

---Write a short tagged log line. False when throttled. Do not log secrets.
---Escribe una línea corta identificada. Falso al alcanzar el límite. Evita datos privados.
---B · base · 0.1.0
---@param text string
---@return boolean
function utmark.log.info(text) end
utmark.ui = {}

---Local notice or a tagged host announcement to all peers. Throttled. Host notices require a networked session.
---Aviso local o anuncio del anfitrión a todos. Frecuencia limitada. El anuncio requiere una sesión de red.
---B · ui · 0.1.0
---@param text string
---@return boolean
function utmark.ui.notify(text) end

---Replace one clipped HUD label. Empty text hides it.
---Reemplaza un indicador acotado del HUD. El texto vacío lo oculta.
---C · ui · 0.1.0
---@param text string
---@return boolean
function utmark.ui.indicator(text) end
utmark.storage = {}

---Read only your own scalar or plain table. Missing keys return nil.
---Lee solo un valor o una tabla simple propios. Devuelve nil si falta.
---B · storage · 0.1.0
---@param key string
---@param scope? UtScope
---@return UtScalar|table|nil
function utmark.storage.get(key, scope) end

---Persist a scalar or plain table. A player who has left is an error too: ask players.get first. Quota, version or scope errors stop the script.
---Guarda un valor o una tabla simple. Un jugador que ya se ha ido también es un error: consulta antes players.get. Los errores de cuota, versión o ámbito detienen el script.
---B · storage · 0.1.0
---@param key string
---@param value UtScalar|table
---@param scope? UtScope
---@return boolean
function utmark.storage.set(key, value, scope) end

---Remove a key. Idempotent. Persisted.
---Borra una clave. Es idempotente y persiste.
---B · storage · 0.1.0
---@param key string
---@param scope? UtScope
---@return boolean
function utmark.storage.remove(key, scope) end
utmark.world = {}

---Current game day starting at zero. Add one for display.
---Día del juego desde cero. Suma uno para mostrarlo.
---B · base · 0.1.0
---@return integer
function utmark.world.day() end

---Calendar season ID, for example core:season.vetr.
---ID de estación del calendario, por ejemplo core:season.vetr.
---S · base · 0.1.0
---@return string
function utmark.world.season() end
utmark.weather = {}

---Precipitation at the world origin, 0…1000.
---Precipitación en el origen del mundo, de 0 a 1000.
---S · base · 0.1.0
---@return integer
function utmark.weather.rain() end
utmark.players = {}

---Current display name. Client can query only itself. Never use as a key.
---Nombre visible actual. El cliente solo puede consultar el suyo. No lo uses como clave.
---B · base · 0.1.0
---@param player integer
---@return string
function utmark.players.name(player) end

---Health in native units, 100000 at full. Nil if vitals are unavailable.
---Salud en unidades del juego, 100000 al máximo. Nil si no hay constantes vitales.
---S · base · 0.1.0
---@param player integer
---@return integer|nil
function utmark.players.health(player) end
utmark.items = {}

---Check a namespaced item ID.
---Comprueba un ID de objeto con espacio de nombres.
---S · base · 0.1.0
---@param item string
---@return boolean
function utmark.items.exists(item) end
utmark.inventory = {}

---Units in the bag. Unknown item is an error.
---Unidades en la bolsa. Un objeto desconocido produce un error.
---S · base · 0.1.0
---@param player integer
---@param item string
---@return integer
function utmark.inventory.count(player, item) end

---Give 1…16 units through the inventory. False if full or throttled. Saved.
---Entrega de 1 a 16 unidades mediante el inventario. Falso si falta espacio o se alcanza el límite. Persiste.
---S · inventory · 0.1.0
---@param player integer
---@param item string
---@param count integer
---@return boolean
function utmark.inventory.give(player, item, count) end
utmark.status = {}

---Apply a declared timed effect. False if unknown, unavailable or throttled. Normal save rules.
---Aplica un efecto temporal declarado. Falso si es desconocido, no está disponible o se alcanza el límite. Guardado normal.
---S · survival · 0.1.0
---@param player integer
---@param effect string
---@return boolean
function utmark.status.apply(player, effect) end
utmark.economy = {}

---Exchange one unit for one in the trading player's bag during core:settlement.traded only. Atomic and saved. False on refusal.
---Intercambia una unidad por otra en la bolsa del comprador solo durante core:settlement.traded. Es atómico y persiste. Falso al rechazarse.
---S · trade · 0.1.0
---@param player integer
---@param paid string
---@param received string
---@return boolean
function utmark.economy.exchange(player, paid, received) end
utmark.fishing = {}

---Only during fish.before_bite for that player. Adds six ticks to this bite window, total bonus capped at 15.
---Solo durante fish.before_bite y para ese jugador. Añade seis ticks a esta picada, con un máximo conjunto de 15.
---S · fishing · 0.1.0
---@param player integer
---@return boolean
function utmark.fishing.bonus(player) end

---Run once on first matching event.
---Ejecuta una vez en el primer evento.
---B · base · 0.2.0
---@param name UtEventName
---@param callback fun(event: UtEvent)
---@param priority? integer
---@return integer
function utmark.events.once(name, callback, priority) end

---Deactivate a subscription in this VM.
---Desactiva una suscripción de esta VM.
---B · base · 0.2.0
---@param id integer
---@return boolean
function utmark.events.off(id) end

---Match one scalar payload field.
---Filtra por un campo escalar.
---B · base · 0.2.0
---@param name UtEventName
---@param key string
---@param value UtScalar
---@param callback fun(event: UtEvent)
---@param priority? integer
---@return integer
function utmark.events.filter(name, key, value, callback, priority) end

---Requested API version.
---Versión solicitada de la API.
---B · base · 0.2.0
---@return string
function utmark.mods.api() end

---Function available here with current permissions.
---Función accesible con los permisos actuales.
---B · base · 0.2.0
---@param name string
---@return boolean
function utmark.mods.supports(name) end
utmark.random = {}

---Inclusive range within ±1000000000.
---Intervalo inclusivo entre ±1000000000.
---S · base · 0.2.0
---@param key string
---@param low integer
---@param high integer
---@return integer
function utmark.random.integer(key, low, high) end

---Keyed draw in [0,1).
---Sorteo por clave en [0,1).
---S · base · 0.2.0
---@param key string
---@return number
function utmark.random.unit(key) end

---Probability per thousand.
---Probabilidad por mil.
---S · base · 0.2.0
---@param key string
---@param permille integer
---@return boolean
function utmark.random.chance(key, permille) end

---Select from a dense list of 1–32 values.
---Elige entre 1 y 32 valores consecutivos.
---S · base · 0.2.0
---@param key string
---@param list table
---@return any
function utmark.random.pick(key, list) end

---Index for nonnegative weights up to 1000000.
---Índice según pesos no negativos de hasta 1000000.
---S · base · 0.2.0
---@param key string
---@param weights table
---@return integer
function utmark.random.weighted(key, weights) end

---Return a shuffled copy.
---Devuelve una copia barajada.
---S · base · 0.2.0
---@param key string
---@param list table
---@return table
function utmark.random.shuffle(key, list) end

---Apply up to 32 key changes atomically.
---Aplica hasta 32 cambios de clave de forma atómica.
---B · storage · 0.2.0
---@param values table
---@param scope? UtScope
---@return boolean
function utmark.storage.patch(values, scope) end

---Up to 32 live session IDs in order.
---Hasta 32 identificadores de sesión en orden.
---S · players · 0.2.0
---@return table
function utmark.players.list() end

---Position in metres, movement, look, region, hand and rest.
---Posición en metros, movimiento, orientación, región, mano y descanso.
---S · players · 0.2.0
---@param player integer
---@return table|nil
function utmark.players.get(player) end
utmark.survival = {}

---Vital signs in native units and felt temperature in millidegrees.
---Constantes en unidades nativas y sensación térmica en milésimas de grado.
---S · players · 0.2.0
---@param player integer
---@return table|nil
function utmark.survival.get(player) end

---Active effects, stacks and remaining milliseconds at the usual pace (2400000: one world day).
---Efectos activos, acumulación y milisegundos restantes al ritmo habitual (2400000: un día del mundo).
---S · players · 0.2.0
---@param player integer
---@return table
function utmark.status.list(player) end
utmark.combat = {}

---Current attack, guard and reach from the native weapon.
---Ataque, defensa y alcance del arma actual.
---S · players · 0.2.0
---@param player integer
---@return table
function utmark.combat.weapon(player) end

---Weight, capacity and free slots.
---Peso, capacidad y espacios libres.
---S · bags · 0.2.0
---@param player integer
---@return table
function utmark.inventory.summary(player) end

---Stack and wear by one-based slot.
---Pila y desgaste desde la posición 1.
---S · bags · 0.2.0
---@param player integer
---@param slot integer
---@return table|nil
function utmark.inventory.slot(player, slot) end

---Exchange plain stack lists at a real trade with the issuer. Each entry has item and count.
---Intercambia pilas en una operación comercial real del emisor. Cada entrada lleva item y count.
---S · trade · 0.2.0
---@param player integer
---@param paid table
---@param received table
---@return boolean
function utmark.inventory.swap(player, paid, received) end

---Remove up to 16 ordinary units from the caller pack on its player's event.
---Retira hasta 16 unidades simples del propio paquete durante un evento del jugador.
---S · inventory · 0.2.0
---@param player integer
---@param item string
---@param count integer
---@return boolean
function utmark.inventory.remove(player, item, count) end

---Static item fields including weight, category, stack and durability.
---Definición de objeto con peso, categoría, pila y durabilidad.
---S · base · 0.2.0
---@param id string
---@return table|nil
function utmark.items.definition(id) end
utmark.recipes = {}

---Inputs, outputs, station and duration.
---Ingredientes, productos, estación y duración.
---S · base · 0.2.0
---@param id string
---@return table|nil
function utmark.recipes.definition(id) end

---Use native crafting availability including nearby stores.
---Comprueba la receta con el inventario y los almacenes cercanos.
---S · bags · 0.2.0
---@param player integer
---@param id string
---@return boolean
function utmark.recipes.available(player, id) end
utmark.buildings = {}

---Piece cost, geometry and station.
---Coste, forma y estación de la pieza.
---S · base · 0.2.0
---@param id string
---@return table|nil
function utmark.buildings.definition(id) end
utmark.animals = {}

---Public species traits and yields.
---Rasgos y productos de la especie.
---S · base · 0.2.0
---@param id string
---@return table|nil
function utmark.animals.species(id) end

---Fish definition and habitat.
---Definición y hábitat del pez.
---S · base · 0.2.0
---@param id string
---@return table|nil
function utmark.fishing.species(id) end

---Catch count and best weight in grams.
---Capturas y récord en gramos.
---S · players · 0.2.0
---@param player integer
---@param item string
---@return table
function utmark.fishing.record(player, item) end
utmark.farming = {}

---Producer inputs, outputs, seasons and timing.
---Ingredientes, productos, estaciones y duración.
---S · base · 0.2.0
---@param id string
---@return table|nil
function utmark.farming.definition(id) end
utmark.quests = {}

---Visible achievement or Saga step, dependencies and rewards.
---Logro o paso visible de la saga, dependencias y recompensas.
---S · quests · 0.2.0
---@param id string
---@return table|nil
function utmark.quests.definition(id) end

---Native progress, opening, completion and pending reward.
---Progreso, disponibilidad, finalización y recompensa pendiente.
---S · quests · 0.2.0
---@param player integer
---@param id string
---@return table|nil
function utmark.quests.progress(player, id) end
utmark.npcs = {}

---Declared profession and goods.
---Profesión declarada y mercancías.
---S · npcs · 0.2.0
---@param id string
---@return table|nil
function utmark.npcs.profession(id) end

---People and seasonal offer masks at the nearest yard within 12 m.
---Habitantes y ofertas estacionales en el poblado más cercano a 12 m.
---S · npcs · 0.2.0
---@param player integer
---@return table
function utmark.npcs.nearby(player) end
utmark.settlements = {}

---Nearest yard within 12 m.
---Poblado más cercano a 12 m.
---S · npcs · 0.2.0
---@param player integer
---@return table|nil
function utmark.settlements.nearby(player) end

---Local staple, base price, stock and purse.
---Mercancía local, precio base, existencias y fondos.
---S · economy · 0.2.0
---@param player integer
---@return table|nil
function utmark.economy.market(player) end

---Trade unit, base cost and demand category.
---Unidad comercial, coste base y demanda.
---S · base · 0.2.0
---@param id string
---@return table|nil
function utmark.economy.ware(id) end

---Seed terrain at integer metres without streaming. Includes climate moisture and warmth (0 to 1) and surface material soil.
---Terreno de la semilla en metros enteros sin cargar regiones. Incluye humedad y calidez climáticas (moisture y warmth de 0 a 1) y material superficial (soil).
---S · terrain · 0.2.0
---@param x integer
---@param z integer
---@return table
function utmark.world.at(x, z) end

---Local weather at integer metres.
---Clima local en metros enteros.
---S · weather · 0.2.0
---@param x integer
---@param z integer
---@return table
function utmark.weather.at(x, z) end

---Current weather at player position.
---Clima en la posición del jugador.
---S · weather · 0.2.0
---@param player integer
---@return table|nil
function utmark.weather.player(player) end

---World milliseconds, day, minute, year and pace.
---Milisegundos del mundo, día, minuto, año y ritmo.
---S · base · 0.2.0
---@return table
function utmark.time.calendar() end

---Up to 32 approved authority scripts and their status.
---Hasta 32 scripts aprobados en el servidor y su estado.
---S · base · 0.2.0
---@return table
function utmark.mods.list() end

---Loaded content pack version.
---Versión del paquete de contenido cargado.
---S · base · 0.2.0
---@param id string
---@return string|nil
function utmark.mods.version(id) end

---Requirements of this pack.
---Requisitos del paquete actual.
---S · base · 0.2.0
---@return table
function utmark.mods.dependencies() end
utmark.entities = {}

---Up to 16 pieces or animals within 1–24 m. Categories building and animal.
---Hasta 16 piezas o animales a 1–24 m. Categorías building y animal.
---S · entities · 0.2.0
---@param player integer
---@param category string
---@param radius integer
---@return table
function utmark.entities.nearby(player, category, radius) end

---Look up a live nearby ID, nil if retired or out of range.
---Consulta un ID cercano activo. Devuelve nil si desaparece o queda lejos.
---S · entities · 0.2.0
---@param player integer
---@param category string
---@param id integer
---@return table|nil
function utmark.entities.get(player, category, id) end
utmark.commands = {}

---Reply privately to the current command once.
---Responde en privado una vez al comando actual.
---S · commands · 0.2.0
---@param text string
---@return boolean
function utmark.commands.reply(text) end

---Send a declared scalar to explicit subscribers on the next tick.
---Envía un escalar declarado a suscriptores explícitos en el siguiente tick.
---S · messaging · 0.2.0
---@param channel string
---@param value UtScalar
---@return boolean
function utmark.mods.publish(channel, value) end

---Get a compatible declared channel type by pack:name.
---Consulta el tipo de un canal compatible por pack:nombre.
---S · messaging · 0.2.0
---@param name string
---@return string|nil
function utmark.mods.channel(name) end

---Extend a bite by 0 to 15 ticks, capped across mods.
---Amplía la picada de 0 a 15 ticks con límite compartido.
---S · fishing · 0.2.0
---@param player integer
---@param ticks integer
---@return boolean
function utmark.fishing.window(player, ticks) end

---Set a named HUD card of text rows and progress bars.
---Muestra una tarjeta con texto y barras de progreso.
---C · ui · 0.3.0
---@param title string
---@param rows table
---@param anchor? string
---@return boolean
function utmark.ui.panel(title, rows, anchor) end

---Clear this script's HUD and dialogue.
---Retira el panel y el diálogo del mod.
---C · ui · 0.3.0
---@return boolean
function utmark.ui.clear() end
utmark.dialogue = {}

---Offer choices on the HUD without taking focus.
---Presenta opciones en el HUD sin capturar el foco.
---C · ui · 0.3.0
---@param title string
---@param options table
---@return boolean
function utmark.dialogue.show(title, options) end

---Resolve an own translation with named parameters.
---Traduce una clave propia con parámetros.
---C · base · 0.3.0
---@param key string
---@param values? table
---@return string
function utmark.localization.text(key, values) end

---Resolve key.one or key.other with count.
---Resuelve key.one o key.other con count.
---C · base · 0.3.0
---@param key string
---@param count integer
---@return string
function utmark.localization.plural(key, count) end
utmark.map = {}

---Mark explored ground in metres for a limited time.
---Marca terreno explorado en metros por tiempo limitado.
---C · map · 0.3.0
---@param name string
---@param label string
---@param x integer
---@param z integer
---@param ticks integer
---@return boolean
function utmark.map.mark(name, label, x, z, ticks) end

---Remove one of this script's map markers.
---Retira un marcador de este mod.
---C · map · 0.3.0
---@param name string
---@return boolean
function utmark.map.remove(name) end

---Read own position in metres and the local HUD vitals.
---Consulta posición en metros y estado local.
---C · players · 0.3.0
---@return table
function utmark.players.local_view() end
utmark.audio = {}

---Play a validated local mono effect at 1 to 100 percent.
---Reproduce un efecto mono validado al 1–100 por ciento.
---C · audio · 0.3.0
---@param name string
---@param volume integer
---@param spatial? boolean
---@return boolean
function utmark.audio.play(name, volume, spatial) end

---Stop this script's active voice.
---Detiene la voz activa del mod.
---C · audio · 0.3.0
---@return boolean
function utmark.audio.stop() end
utmark.models = {}

---Check a loaded own static tool model.
---Comprueba un modelo estático propio cargado.
---C · models · 0.3.0
---@param name string
---@return boolean
function utmark.models.has(name) end

---Read a world and pack scoped handle for a keyed character.
---Obtiene un alias por mundo y mod para el personaje.
---S · players · 0.4.0
---@param player integer
---@return string|nil
function utmark.players.handle(player) end

---Send a bounded notice to a single connected player.
---Envía un aviso limitado a un jugador conectado.
---S · ui · 0.4.0
---@param player integer
---@param text string
---@return boolean
function utmark.players.notify(player, text) end

---Restore 1 to 5000 health units for the current actor.
---Restaura de 1 a 5000 unidades de salud al actor actual.
---S · healing · 0.4.0
---@param player integer
---@param amount integer
---@return boolean
function utmark.players.heal(player, amount) end

---Request nonlethal native damage during gathering or crafting.
---Solicita daño no letal al recolectar o fabricar.
---S · damage · 0.4.0
---@param player integer
---@param amount integer
---@return boolean
function utmark.combat.damage(player, amount) end

---Spend up to 5000 stamina units for the current actor.
---Gasta hasta 5000 unidades de energía del actor.
---S · survival · 0.4.0
---@param player integer
---@param amount integer
---@return integer
function utmark.survival.exert(player, amount) end

---Remove an own effect from this event actor.
---Retira un efecto propio del actor del evento.
---S · survival · 0.4.0
---@param player integer
---@param effect string
---@return boolean
function utmark.status.remove(player, effect) end

---Apply up to 10 wear to a mod tool in a one-based slot.
---Desgasta hasta 10 puntos una herramienta propia en una casilla desde 1.
---S · inventory · 0.4.0
---@param player integer
---@param slot integer
---@param amount integer
---@return boolean
function utmark.inventory.wear(player, slot, amount) end

---Mend up to 10 points on an own tool.
---Repara hasta 10 puntos de una herramienta propia.
---S · inventory · 0.4.0
---@param player integer
---@param slot integer
---@param amount integer
---@return boolean
function utmark.inventory.mend(player, slot, amount) end

---Set own craft duration to 75–150 percent during recipes.timing.
---Ajusta el tiempo de una receta propia al 75–150 % en recipes.timing.
---S · crafting · 0.4.0
---@param percent integer
---@return boolean
function utmark.recipes.duration(percent) end

---List the first 32 keys of one scope.
---Lista las primeras 32 claves de un ámbito.
---B · storage · 0.4.0
---@param scope? UtScope
---@return table
function utmark.storage.keys(scope) end

---Submit the visible choice once to a declared player command. Send the index for dialogue.show or the selected value for dialogue.offer.
---Envía una sola vez la elección a un comando declarado de jugador. Usa el índice en dialogue.show o el valor elegido en dialogue.offer.
---C · commands · 0.4.0
---@param command string
---@return boolean
function utmark.dialogue.submit(command) end

---Read up to eight visible native journal rows with done, open, closed and pending flags. Start at 1 and follow next until 0.
---Lee hasta ocho entradas visibles del diario nativo con marcas done, open, closed y pending. Empieza en 1 y sigue next hasta 0.
---S · quests · 1.0.0-rc.2
---@param player integer
---@param start integer
---@return table|nil
function utmark.quests.journal(player, start) end

---Read declared item counts and the amounts still owed to this character for a visible step.
---Consulta las cantidades previstas y pendientes de entregar al personaje por un paso visible.
---S · quests · 1.0.0-rc.2
---@param player integer
---@param id string
---@return table|nil
function utmark.quests.rewards(player, id) end

---Worn items, slot indices, wear and wetness-adjusted insulation in thousandths of a degree.
---Prendas, índices de ranura, desgaste y aislamiento efectivo con humedad en milésimas de grado.
---S · survival · 1.0.0-rc.2
---@param player integer
---@return table|nil
function utmark.survival.clothing(player) end

---Preview armour percentage and damage after armour for a hit of 1 to 100000 units without dealing it.
---Consulta el porcentaje de armadura y el daño restante para golpes de 1 a 100000 unidades sin aplicarlos.
---S · players · 1.0.0-rc.2
---@param player integer
---@param damage integer
---@return table|nil
function utmark.combat.protection(player, damage) end

---Needs ui too and a shared script. Offers up to four labelled player command values. Only an explicit choice permits dialogue.submit for that command.
---Necesita también ui y un script compartido. Ofrece hasta cuatro valores etiquetados de un comando de jugador. Solo una elección explícita autoriza dialogue.submit para ese comando.
---C · commands · 1.0.0-rc.2
---@param title string
---@param command string
---@param options table
---@return boolean
function utmark.dialogue.offer(title, command, options) end

---Show up to five pairs of labels in a two-column overlay on the left or right.
---Muestra hasta cinco parejas de etiquetas en dos columnas a la izquierda o a la derecha.
---C · ui · 1.0.0-rc.2
---@param title string
---@param rows table
---@param side? string
---@return boolean
function utmark.ui.table(title, rows, side) end

---Read a visible step or an unlocked discovery. Returns title and description keys, icon, group, done, closed, fresh and at_ms in world time.
---Lee una etapa visible o un hallazgo desbloqueado. Devuelve claves de título y descripción, icono, grupo, done, closed, fresh y at_ms en tiempo del mundo.
---S · quests · 1.0.0-rc.3
---@param player integer
---@param id string
---@return table|nil
function utmark.quests.entry(player, id) end

---Visible prerequisites and alternatives for a step. Each of all, any, closes and closed_by holds at most 16 ids.
---Requisitos y alternativas visibles de una etapa. Cada lista all, any, closes y closed_by admite hasta 16 identificadores.
---S · quests · 1.0.0-rc.3
---@param player integer
---@param id string
---@return table|nil
function utmark.quests.links(player, id) end

---Page through unlocked field notes. Start at 1 and follow next even across empty pages. Zero ends the list. At most eight records per page.
---Consulta las notas de campo desbloqueadas. Empieza en 1 y sigue next incluso en páginas vacías. Cero indica el final. Hasta ocho registros por página.
---S · quests · 1.0.0-rc.3
---@param player integer
---@param start integer
---@return table|nil
function utmark.quests.discoveries(player, start) end

---Propose your pack's piece in /mod pack:place local_id. Use millimetres and yaw 0–23. The host checks normal placement after the callback.
---Propón una pieza de tu paquete en /mod pack:place id_local. Usa milímetros y giro 0–23. El anfitrión valida la construcción al terminar la función.
---S · construction · 1.0.0-rc.3
---@param player integer
---@param piece string
---@param x_mm integer
---@param y_mm integer
---@param z_mm integer
---@param yaw integer
---@return boolean
function utmark.entities.place(player, piece, x_mm, y_mm, z_mm, yaw) end

---Propose dismantling your pack's piece in /mod pack:remove id. Native support and refund rules apply.
---Propón desmontar una pieza de tu paquete en /mod pack:remove id. Se aplican las reglas de soporte y devolución.
---S · construction · 1.0.0-rc.3
---@param player integer
---@param id integer
---@return boolean
function utmark.entities.remove(player, id) end

---Propose opening or closing your pack's hinged piece in /mod pack:open id or /mod pack:close id.
---Propón abrir o cerrar una pieza de tu paquete en /mod pack:open id o /mod pack:close id.
---S · construction · 1.0.0-rc.3
---@param player integer
---@param id integer
---@param open boolean
---@return boolean
function utmark.entities.hinge(player, id, open) end

---That player's hired hands, read only: id, name key, job or nil, waits (reason id), jobs_left, owed, done, goods, share. The engine alone gives them orders.
---Los jornaleros de ese jugador, solo lectura: id, clave del nombre, job o nil, waits (motivo), jobs_left, owed, done, goods, share. Solo el motor les da órdenes.
---S · npcs · 1.0.0-rc.4
---@param player integer
---@return table
function utmark.npcs.hired(player) end

---The host's rules for hired hands: per_player, works_away, resting and the world's limit. A mod cannot change them.
---Las reglas del anfitrión para los jornaleros: per_player, works_away, resting y el tope del mundo. Un mod no puede cambiarlas.
---S · npcs · 1.0.0-rc.4
---@return table
function utmark.npcs.hire_rules() end
utmark.apparitions = {}

---Ask the world to show your pack's core:apparition record `name` 4…200 m from that player (default 30…60), in sight and on fit ground. Returns the instance id, or nil and raises apparition.rejected with a reason: unknown, player, cooldown, limit, no_place or busy.
---Pide al mundo que muestre el registro core:apparition `name` de tu paquete a 4…200 m de ese jugador (por defecto 30…60), a la vista y en suelo apto. Devuelve el id de la instancia, o nil y lanza apparition.rejected con el motivo: unknown, player, cooldown, limit, no_place o busy.
---S · apparitions · 1.0.0-rc.5
---@param player integer
---@param name string
---@param min_m? integer
---@param max_m? integer
---@return integer|nil
function utmark.apparitions.spawn_near(player, name, min_m, max_m) end

---Ask for the record at whole metres x, z for that player, if the ground there fits. Returns the instance id, or nil and raises apparition.rejected.
---Pide el registro en los metros enteros x, z para ese jugador, si el suelo es apto. Devuelve el id de la instancia, o nil y lanza apparition.rejected.
---S · apparitions · 1.0.0-rc.5
---@param name string
---@param x integer
---@param z integer
---@param player integer
---@return integer|nil
function utmark.apparitions.spawn(name, x, z, player) end

---One of your pack's instances: id, name, state (pending, appearing, active, fading), x, y, z, yaw, player, age_s. Nil once it is gone.
---Una instancia de tu paquete: id, name, state (pending, appearing, active, fading), x, y, z, yaw, player, age_s. Nil cuando ya no está.
---S · apparitions · 1.0.0-rc.5
---@param id integer
---@return table|nil
function utmark.apparitions.get(id) end

---Your pack's instances that are there now, as apparitions.get gives them, by ascending id.
---Las instancias de tu paquete que están ahora, como las da apparitions.get, por id ascendente.
---S · apparitions · 1.0.0-rc.5
---@return table
function utmark.apparitions.list() end

---Send one of your instances away with its fade. False if it is not yours or already gone.
---Despide una de tus instancias con su desvanecimiento. False si no es tuya o ya no está.
---S · apparitions · 1.0.0-rc.5
---@param id integer
---@return boolean
function utmark.apparitions.fade(id) end

---Remove one of your instances at once, without a fade.
---Retira una de tus instancias al instante, sin desvanecimiento.
---S · apparitions · 1.0.0-rc.5
---@param id integer
---@return boolean
function utmark.apparitions.dismiss(id) end

---World seconds before your record may appear again (0: now). The wait starts when it appears and is saved with the world. Nil for an unknown record.
---Segundos del mundo hasta que tu registro pueda volver a aparecer (0: ya). La espera empieza al aparecer y se guarda con el mundo. Nil si el registro no existe.
---S · apparitions · 1.0.0-rc.5
---@param name string
---@return integer|nil
function utmark.apparitions.cooldown(name) end

---The air at whole metres as the simulation measures it: fog (extinction per metre), fog_top (height), visibility_m (20…20000, how far a figure is made out), light (0 night…1000 day), night (boolean).
---El aire en metros enteros tal como lo mide la simulación: fog (extinción por metro), fog_top (altura), visibility_m (20…20000, hasta dónde se distingue una figura), light (0 noche…1000 día), night (booleano).
---S · weather · 1.0.0-rc.5
---@param x integer
---@param z integer
---@return table
function utmark.world.air(x, z) end

---Tell one player a core:story record of your pack, by its name with or without the pack's before it, as a HUD card, in the player's language. False when the player is away or was told a story too recently (3 s for a player, 10 s for your pack to the same player).
---Cuenta a un jugador un registro core:story de tu paquete, por su nombre con o sin el del paquete delante, como tarjeta del HUD, en su idioma. False si el jugador no está o se le contó una historia hace muy poco (3 s por jugador, 10 s de tu paquete al mismo jugador).
---S · ui · 1.0.0-rc.5
---@param player integer
---@param name string
---@return boolean
function utmark.ui.story(player, name) end

---What your script may spend in a tick beside the scripts of this session: instructions, calls, queries (reads of the world around a place), events, actions, writes (to saved data), timers and memory in bytes, with calls_left, queries_left and events_left. It shrinks when many scripts share a session.
---Lo que tu script puede gastar en un tick junto a los demás de la sesión: instructions, calls, queries (lecturas del mundo en torno a un lugar), events, actions, writes (en datos guardados), timers y memory en bytes, con calls_left, queries_left y events_left. Se reduce cuando muchos scripts comparten la sesión.
---B · base · 1.0.0-rc.5
---@return table
function utmark.mods.budget() end
utmark.ocean = {}

---Water at a player's horizontal position. Returns body, marine, aboard (on a boat), depth_m (still), bed_m, still_m, surface_m, signed wave_m and flow_x, flow_z in m/s. Nil on dry land or for an absent player.
---Agua en la posición horizontal del jugador. Devuelve body, marine, aboard (en una embarcación), depth_m (en calma), bed_m, still_m, surface_m, wave_m con signo y flow_x, flow_z en m/s. Nil en seco o si el jugador no está.
---S · terrain · 1.0.0-rc.10
---@param player integer
---@return table|nil
function utmark.ocean.at(player) end

---Can this species' adult fit at some depth for one metre ahead under this player? Uses still sea depth and hulls. One check per host tick. Nil if busy, over budget, unknown species, or no active grounded or swimming observer with a heading. Does not prove a route to open sea.
---¿Cabe un adulto de esta especie a alguna profundidad bajo el jugador durante un metro hacia delante? Comprueba mar en calma, profundidad y cascos. Una consulta por tick del servidor. Nil si está ocupado, excede el presupuesto, falta la especie o el observador está ausente, en vuelo o sin orientación. No garantiza una salida a mar abierto.
---S · terrain · 1.0.0-rc.10
---@param player integer
---@param species string
---@return boolean|nil
function utmark.ocean.is_navigable(player, species) end
utmark.marine = {}

---Ask for an on-request patrol of this pack in an active player's current sea region. One request per slot until dismissed. At least 30 simulation seconds between grants. Costs one action. Acceptance reveals nothing about the site or animals.
---Solicita una patrulla bajo demanda de este paquete en la región marina actual de un jugador activo. Una petición por plaza hasta retirarla, con al menos 30 segundos de simulación entre concesiones. Consume una acción. La aceptación no revela datos del lugar ni de los animales.
---S · marine.spawn · 1.0.0-rc.10
---@param species string
---@param player integer
---@return boolean
function utmark.marine.spawn_group(species, player) end

---Withdraw your own patrol request. Costs one action. A family already admitted stays until all observers leave its range. False if there is no request.
---Retira tu propia solicitud de patrulla. Consume una acción. Una familia ya admitida permanece hasta que todos los observadores salgan de su radio. Devuelve falso si no hay petición.
---S · marine.spawn · 1.0.0-rc.10
---@param species string
---@return boolean
function utmark.marine.dismiss(species) end

---At world.start, request south_shelf for all eligible visiting groups of your dolphin or humpback patrol. One accepted request per slot. Costs one action. A true result neither locates a family nor guarantees a clear route.
---En world.start, solicita south_shelf para los grupos visitantes aptos de una patrulla propia de delfines o yubartas. Se admite una petición por ruta de patrulla. Consume una acción. Aceptarla no localiza familias ni garantiza el paso.
---S · marine.modify_own · 1.0.0-rc.10
---@param species string
---@param route string
---@return boolean
function utmark.marine.start_migration(species, route) end

---Select natural or quiet for this pack's orca, dolphin or humpback patrol. Orca patrols also accept spyhop, tail_slap or breach. A preference for future opportunities only. Costs one action.
---Elige natural o quiet para una población propia de orcas, delfines o yubartas. Las orcas también admiten spyhop, tail_slap o breach. Solo afecta a oportunidades posteriores. Consume una acción.
---S · marine.modify_own · 1.0.0-rc.10
---@param species string
---@param mode string
---@return boolean
function utmark.marine.set_behavior(species, mode) end

---Check up to four marine centres in front of this player within 1–12 m. Each visible row has body, behavior and group (first matching row in this result). Nil for a missing player. Uses one spatial query.
---Comprueba hasta cuatro centros de animales marinos delante del jugador a 1–12 m de radio. Cada fila visible incluye body, behavior y group (primera fila de ese grupo en la respuesta). Nil si falta el jugador. Consume una consulta espacial.
---S · entities · 1.0.0-rc.10
---@param player integer
---@param radius integer
---@return table|nil
function utmark.marine.nearby(player, radius) end

---Public marine species IDs in content.list order. Pass limit and cursor. A record does not imply a sighting.
---Identificadores públicos de especies marinas en el orden de content.list. Admite limit y cursor. Un registro no garantiza un avistamiento.
---B · base · 1.0.0-rc.10
---@param page? table
---@return table
function utmark.marine.species(page) end

---Public species definition with body and habitat references. Unknown IDs return nil. No live animal positions.
---Definición pública de la especie con referencias a cuerpos y hábitat. Un ID desconocido devuelve nil. No indica posiciones de animales.
---B · base · 1.0.0-rc.10
---@param id string
---@return table|nil
function utmark.marine.get_species(id) end

---Public habitat by habitat ID. Returns nil if unknown. The rules describe potential visits, never active homes.
---Hábitat público por identificador de hábitat. Devuelve nil si se desconoce. Las reglas describen visitas posibles y omiten los grupos activos.
---B · base · 1.0.0-rc.10
---@param id string
---@return table|nil
function utmark.marine.habitat(id) end

---Check an entry in this local journal, e.g. core:marine.orca or core:orca. False for unknown entries. No locations or current presence.
---Consulta una ficha del diario local, por ejemplo core:marine.orca o core:orca. Devuelve false para fichas desconocidas. Omite las posiciones y la presencia actual.
---C · marine.observe · 1.0.0-rc.10
---@param id string
---@return boolean
function utmark.marine.discovered(id) end
utmark.sky = {}

---World milliseconds, season ID, daylight and lunar phase from the last local frame.
---Milisegundos del mundo, estación, luz diurna y fase lunar del último fotograma local.
---C · sky.read · 1.0.0-rc.11
---@return table|nil
function utmark.sky.current() end

---Effective theme IDs for the Sun, Moon and red Moon, and optional session variant ID. Omits personal names.
---Temas efectivos del Sol, la Luna y la Luna roja, y variante de sesión opcional. Omite los nombres personales.
---C · sky.read · 1.0.0-rc.11
---@return table|nil
function utmark.sky.profile() end

---Sun direction, elevation and apparent diameter in degrees.
---Dirección del Sol, elevación y diámetro aparente en grados.
---C · sky.read · 1.0.0-rc.11
---@return table|nil
function utmark.sky.sun() end

---Moon direction, elevation and apparent diameter in degrees, phase and lit fraction.
---Dirección de la Luna, elevación y diámetro aparente en grados, fase y fracción iluminada.
---C · sky.read · 1.0.0-rc.11
---@return table|nil
function utmark.sky.moon() end

---Fraction of one orbit from new Moon, 0.5 at full Moon.
---Fracción de la órbita desde la luna nueva, 0,5 en luna llena.
---C · sky.read · 1.0.0-rc.11
---@return number|nil
function utmark.sky.moon_phase() end

---Unit vector towards the Sun in world axes, Y up.
---Vector unitario hacia el Sol en ejes del mundo, Y hacia arriba.
---C · sky.read · 1.0.0-rc.11
---@return table|nil
function utmark.sky.sun_direction() end

---Unit vector towards the Moon in world axes, Y up.
---Vector unitario hacia la Luna en ejes del mundo, Y hacia arriba.
---C · sky.read · 1.0.0-rc.11
---@return table|nil
function utmark.sky.moon_direction() end

---Up to four themed bodies, each with ID, kind, current direction and seasonal availability.
---Hasta cuatro astros del tema con identificador, tipo, dirección actual y disponibilidad estacional.
---C · sky.read · 1.0.0-rc.11
---@return table|nil
function utmark.sky.celestial_bodies() end

---Up to sixteen figures with ID, local name and seasonal availability.
---Hasta dieciséis constelaciones con identificador, nombre local y disponibilidad estacional.
---C · sky.read · 1.0.0-rc.11
---@return table|nil
function utmark.sky.constellations() end

---Activity, twilight visibility and current intensity of the northern lights.
---Actividad, visibilidad crepuscular e intensidad actual de la aurora boreal.
---C · sky.read · 1.0.0-rc.11
---@return table|nil
function utmark.sky.aurora() end

---Local event flags including transits, comet and meteor shower. Clouds and terrain can obscure them.
---Indicadores locales de eclipses, cometa y lluvia de meteoros. Las nubes y el terreno pueden ocultarlos.
---C · sky.read · 1.0.0-rc.11
---@return table|nil
function utmark.sky.active_events() end

---Enabled automatic theme ID followed by its public session profiles. Never lists the player’s saved profiles.
---Identificador del tema automático activo seguido de sus perfiles públicos de sesión. Omite los perfiles guardados por el jugador.
---C · sky.read · 1.0.0-rc.11
---@return table|nil
function utmark.sky.profiles() end

---Select a session profile of this automatic theme immediately. Pass the theme ID to return to its defaults.
---Selecciona inmediatamente un perfil de sesión de este tema automático. Su identificador de tema restaura la apariencia predeterminada.
---C · sky.appearance · 1.0.0-rc.11
---@param id string
---@return boolean
function utmark.sky.set_profile(id) end

---Ease into a session profile of this automatic theme over 1–1800 presentation ticks.
---Cambia gradualmente a un perfil de sesión de este tema automático durante 1 a 1800 ticks de presentación.
---C · sky.appearance · 1.0.0-rc.11
---@param id string
---@param ticks integer
---@return boolean
function utmark.sky.transition(id, ticks) end

---Replace the active automatic theme’s Sun, Moon or red Moon patch for this session. Values are thousandths. Omit properties to clear.
---Sustituye los ajustes del Sol, la Luna o la Luna roja del tema automático activo durante la sesión. Usa milésimas. Omite las propiedades para restaurar el componente.
---C · sky.appearance · 1.0.0-rc.11
---@param id string
---@param properties? table
---@return boolean
function utmark.sky.set_component(id, properties) end

---Hide one of this theme’s extra bodies for this session.
---Oculta un astro adicional de este tema durante la sesión.
---C · sky.bodies · 1.0.0-rc.11
---@param id string
---@return boolean
function utmark.sky.hide_body(id) end

---Restore a hidden body of this theme. Visibility still depends on season and position.
---Restablece un astro oculto de este tema. La visibilidad sigue dependiendo de la estación y la posición.
---C · sky.bodies · 1.0.0-rc.11
---@param id string
---@return boolean
function utmark.sky.show_body(id) end

---Play one unscheduled eclipse or comet declared by this theme for 30–1800 presentation ticks (default 900).
---Reproduce un eclipse o cometa sin fecha de este tema durante 30–1800 ticks de presentación (900 por defecto).
---C · sky.events.visual · 1.0.0-rc.11
---@param id string
---@param ticks? integer
---@return boolean
function utmark.sky.play_event(id, ticks) end

---Stop this theme’s matching local playback. Scheduled events are unaffected.
---Detiene la reproducción local de ese fenómeno de este tema. El calendario se mantiene intacto.
---C · sky.events.visual · 1.0.0-rc.11
---@param id string
---@return boolean
function utmark.sky.stop_event(id) end

---Start one declared visual transit on the host tick for clients using this theme. 30–1800 ticks, default 900.
---Inicia un fenómeno visual declarado en el tick del servidor para los clientes que usan este tema. De 30 a 1800 ticks, 900 por defecto.
---S · sky.events.shared · 1.0.0-rc.11
---@param id string
---@param ticks? integer
---@return boolean
function utmark.sky.play_shared_event(id, ticks) end

---Stop this pack’s matching shared transit. Local calendars are unaffected.
---Detiene el fenómeno compartido de este paquete sin cambiar el calendario.
---S · sky.events.shared · 1.0.0-rc.11
---@param id string
---@return boolean
function utmark.sky.stop_shared_event(id) end

---Public body by body ID, including its swimming envelope in millimetres. Returns nil if unknown.
---Cuerpo público por identificador de cuerpo, incluido el espacio de nado en milímetros. Devuelve nil si se desconoce.
---B · base · 1.0.0-rc.10
---@param id string
---@return table|nil
function utmark.marine.body(id) end
utmark.flora = {}

---Public species ids by page. Uses the same limit and cursor as content.list and shares its lookup budget.
---Identificadores públicos de especies por páginas. Comparte límite, cursor y presupuesto de consultas con content.list.
---B · base · 1.0.0-rc.8
---@param page? table
---@return table
function utmark.flora.list(page) end

---Public core:flora record, including its look and yields. Nil if unknown. No locations or harvested state.
---Registro público core:flora con su aspecto y sus recursos. Devuelve nil si se desconoce. No incluye ubicaciones ni estado de recolección.
---B · base · 1.0.0-rc.8
---@param id string
---@return table|nil
function utmark.flora.get(id) end

---Placement rules including materials, climate, canopy and colony requirements. Nil if unknown.
---Reglas de distribución con materiales, clima, cobertura de copas y requisitos de las colonias. Devuelve nil si se desconoce.
---B · base · 1.0.0-rc.8
---@param id string
---@return table|nil
function utmark.flora.habitat(id) end

---Seasonal rules including stands_in, yields, season_times and regrow_days. The optional appearance table describes visual seasons. Nil if unknown.
---Reglas estacionales con stands_in, yields, season_times y regrow_days. La tabla opcional appearance describe el aspecto por estación. Devuelve nil si se desconoce.
---B · base · 1.0.0-rc.8
---@param id string
---@return table|nil
function utmark.flora.seasons(id) end

---Only during the player's plants command. Up to eight of this pack's standing crops within 1 or 2 metres, nearest first. Rows give species, distance_mm, stage and harvestable. No coordinates. Empty outside the request.
---Solo durante la orden plants del jugador. Hasta ocho plantas del paquete a 1 o 2 metros, las más cercanas primero. Filas con species, distance_mm, stage y harvestable. Sin coordenadas. Lista vacía fuera de la petición.
---S · foraging · 1.0.0-rc.8
---@param player integer
---@param radius integer
---@return table
function utmark.flora.nearby(player, radius) end

---Only during harvest LOCAL_ID by this player. Propose gathering the nearest ready plant of that exact pack species within 2 m. Supply the full species id. True means queued. The server checks gathering after a successful callback.
---Solo durante harvest ID_LOCAL de este jugador. Propone recoger la planta madura más cercana de esa especie del paquete a 2 m. Usa el identificador completo. True indica una propuesta. El servidor comprueba la recolección al terminar la llamada sin errores.
---S · foraging · 1.0.0-rc.8
---@param player integer
---@param id string
---@return boolean
function utmark.flora.harvest(player, id) end

---Whether this player has unlocked the species in the herbarium. False for an unknown plant, nil for an absent player. Requires quests.
---Indica si el jugador ha desbloqueado la especie en el herbario. Devuelve false para una planta desconocida y nil si falta el jugador. Requiere quests.
---S · quests · 1.0.0-rc.8
---@param player integer
---@param id string
---@return boolean|nil
function utmark.flora.discovered(player, id) end
utmark.content = {}

---The ids of every kind of content of the session, in order.
---Los ids de todos los tipos de contenido de la sesión, en orden.
---B · base · 1.0.0-rc.6
---@return string[]
function utmark.content.types() end

---One kind: id, class, count of records, number of fields, closed, and levels (read, list, define, replace, patch, dynamic). Nil when there is no such kind.
---Un tipo: id, class, count de definiciones, número de campos, closed y levels (read, list, define, replace, patch, dynamic). Nil si no existe.
---B · base · 1.0.0-rc.6
---@param kind string
---@return table|nil
function utmark.content.kind(kind) end

---The fields of a kind: name, type, required, min, max, one_of, default, names (the kind a field refers to), names_by and side.
---Los campos de un tipo: name, type, required, min, max, one_of, default, names (el tipo al que se refiere un campo), names_by y side.
---B · base · 1.0.0-rc.6
---@param kind string
---@return table
function utmark.content.schema(kind) end

---What may be done with a kind and with each of its fields: the row of content.kind with fields as {name, read, patch}.
---Lo que se puede hacer con un tipo y con cada campo: la fila de content.kind con fields como {name, read, patch}.
---B · base · 1.0.0-rc.6
---@param kind string
---@return table
function utmark.content.capabilities(kind) end

---Whether the session has that record. False for a kind that does not exist, so content of another mod can be probed.
---Si la sesión tiene esa definición. False si el tipo no existe, para poder tantear contenido de otro mod.
---B · base · 1.0.0-rc.6
---@param kind string
---@param id string
---@return boolean
function utmark.content.exists(kind, id) end

---A record with all its public fields and its id, as the session has it. Nil when there is none or the game keeps it hidden until a player finds it.
---Una definición con todos sus campos públicos y su id, como la tiene la sesión. Nil si no existe o el juego la oculta hasta que un jugador la descubre.
---B · base · 1.0.0-rc.6
---@param kind string
---@param id string
---@return table|nil
function utmark.content.get(kind, id) end

---One field of a record; nil when the record has no value for it. A name the kind does not have is an error.
---Un campo de una definición; nil si no tiene valor. Un nombre que el tipo no tiene es un error.
---B · base · 1.0.0-rc.6
---@param kind string
---@param id string
---@param name string
---@return any
function utmark.content.field(kind, id, name) end

---Where a record is from: pack, version, namespace, and replaced when another pack redefined it.
---De dónde viene una definición: pack, version, namespace y replaced si otro paquete la redefinió.
---B · base · 1.0.0-rc.6
---@param kind string
---@param id string
---@return table|nil
function utmark.content.origin(kind, id) end

---How many records a kind has, or how many a query of content.find keeps.
---Cuántas definiciones tiene un tipo, o cuántas conserva una consulta de content.find.
---B · base · 1.0.0-rc.6
---@param kind string
---@param query? table
---@return integer
function utmark.content.count(kind, query) end

---The ids of a kind in order, a page at a time: page is {limit (1 to 64, 32 by default), cursor}. A page is {rows, total, next}: pass next as cursor for the following one.
---Los ids de un tipo en orden, por páginas: page es {limit (de 1 a 64, 32 por defecto), cursor}. Una página es {rows, total, next}: pasa next como cursor para la siguiente.
---B · base · 1.0.0-rc.6
---@param kind string
---@param page? table
---@return table
function utmark.content.list(kind, page) end

---Records kept by typed filters. query: where = {field = value or {is, not, min, max, any, has, present}} with up to 8 fields, pack, namespace, fields (up to 16 names, or "all"), sort, descending, limit, cursor. Each row has id and the fields asked for. A page is {rows, total, next}: pass next as cursor for the following one.
---Definiciones filtradas con condiciones tipadas. query: where = {campo = valor o {is, not, min, max, any, has, present}} con hasta 8 campos, pack, namespace, fields (hasta 16 nombres, o "all"), sort, descending, limit, cursor. Cada fila trae id y los campos pedidos. Una página es {rows, total, next}: pasa next como cursor para la siguiente.
---B · base · 1.0.0-rc.6
---@param kind string
---@param query table
---@return table
function utmark.content.find(kind, query) end

---The records a record names, as rows {kind, id, field}; page may keep one kind. A page is {rows, total, next}: pass next as cursor for the following one.
---Las definiciones que una definición nombra, como filas {kind, id, field}; page puede quedarse con un kind. Una página es {rows, total, next}: pasa next como cursor para la siguiente.
---B · base · 1.0.0-rc.6
---@param kind string
---@param id string
---@param page? table
---@return table|nil
function utmark.content.references(kind, id, page) end

---The records that name a record, as rows {kind, id, field}: the recipes that use an item, the food it is. page may keep one kind. A page is {rows, total, next}: pass next as cursor for the following one.
---Las definiciones que nombran a una definición, como filas {kind, id, field}: las recetas que usan un objeto, el alimento que es. page puede quedarse con un kind. Una página es {rows, total, next}: pasa next como cursor para la siguiente.
---B · base · 1.0.0-rc.6
---@param kind string
---@param id string
---@param page? table
---@return table|nil
function utmark.content.referenced_by(kind, id, page) end

---Both of the above in one page, each row with direction "out" or "in".
---Las dos anteriores en una página, cada fila con direction "out" o "in".
---B · base · 1.0.0-rc.6
---@param kind string
---@param id string
---@param page? table
---@return table|nil
function utmark.content.related(kind, id, page) end

---A record with the records that tell its other sides, by kind: {item = {...}, food = {...}, weapon = {...}}. Given a side it finds the item first.
---Una definición con las que cuentan sus otras caras, por tipo: {item = {...}, food = {...}, weapon = {...}}. Si se le da una cara, encuentra primero el objeto.
---B · base · 1.0.0-rc.6
---@param kind string
---@param id string
---@return table|nil
function utmark.content.resolve(kind, id) end

---The packs of the session in load order, as {id, version}.
---Los paquetes de la sesión en orden de carga, como {id, version}.
---B · base · 1.0.0-rc.6
---@return table
function utmark.content.packs() end

---One pack of the session: id, version, dependencies, kinds (how many records of each it gives), records, overrides and alters_world.
---Un paquete de la sesión: id, version, dependencies, kinds (cuántas definiciones aporta de cada tipo), records, overrides y alters_world.
---B · base · 1.0.0-rc.6
---@param id string
---@return table|nil
function utmark.content.pack(id) end

---A record as it was before any pack patched it; the same as content.get when none did.
---Una definición como era antes de que ningún paquete la parcheara; igual que content.get si ninguno lo hizo.
---B · base · 1.0.0-rc.6
---@param kind string
---@param id string
---@return table|nil
function utmark.content.original(kind, id) end

---What the patches of the packs did to a record, in order, as rows {pack, field, op, value, before, after}. A page is {rows, total, next}: pass next as cursor for the following one.
---Lo que los parches de los paquetes hicieron a una definición, en orden, como filas {pack, field, op, value, before, after}. Una página es {rows, total, next}: pasa next como cursor para la siguiente.
---B · base · 1.0.0-rc.6
---@param kind string
---@param id string
---@param page? table
---@return table|nil
function utmark.content.changes(kind, id, page) end

---The patches of different packs that change one field in ways whose order matters, as rows {kind, id, field, first, second, result, text}. A page is {rows, total, next}: pass next as cursor for the following one.
---Los parches de paquetes distintos que cambian un mismo campo de formas cuyo orden importa, como filas {kind, id, field, first, second, result, text}. Una página es {rows, total, next}: pasa next como cursor para la siguiente.
---B · base · 1.0.0-rc.6
---@param page? table
---@return table
function utmark.content.conflicts(page) end
utmark.modify = {}

---Only during one of the events modify.points lists. Multiplies the number the game is about to use by percent/100, within that event's limits. Once per event for a mod; the scales of all mods multiply, whatever their order.
---Solo durante uno de los eventos que lista modify.points. Multiplica el número que el juego va a usar por percent/100, dentro de los límites de ese evento. Una vez por evento y mod; las escalas de todos los mods se multiplican, sea cual sea su orden.
---S · balance · 1.0.0-rc.6
---@param percent integer
---@return boolean
function utmark.modify.scale(percent) end

---Only during one of the events modify.points lists. Adds to the number before any scale, within that event's limits. Once per event for a mod.
---Solo durante uno de los eventos que lista modify.points. Suma al número antes de cualquier escala, dentro de los límites de ese evento. Una vez por evento y mod.
---S · balance · 1.0.0-rc.6
---@param amount integer
---@return boolean
function utmark.modify.add(amount) end

---Only during food.before_consume or effect.before_apply. Refuses what is about to happen: the food is not eaten, the effect is not given.
---Solo durante food.before_consume o effect.before_apply. Rechaza lo que va a ocurrir: la comida no se come, el efecto no se da.
---S · balance · 1.0.0-rc.6
---@return boolean
function utmark.modify.cancel() end

---The events during which the game lets scripts adjust a number, as rows {event, kind, value, scale_min, scale_max, add_min, add_max, min, max, cancel}.
---Los eventos durante los que el juego deja a los scripts ajustar un número, como filas {event, kind, value, scale_min, scale_max, add_min, add_max, min, max, cancel}.
---S · base · 1.0.0-rc.6
---@return table
function utmark.modify.points() end

---The last answer at one of those events: {base, value, cancelled, mods}, base as the content gives it, value as the game used it, mods those that spoke.
---La última respuesta en uno de esos eventos: {base, value, cancelled, mods}; base como lo da el contenido, value como lo usó el juego, mods los que hablaron.
---S · base · 1.0.0-rc.6
---@param event string
---@return table|nil
function utmark.modify.last(event) end

---Ids of the parts of the interface as they stand now: the game's and those a theme brought.
---Ids de las partes de la interfaz tal como están ahora: las del juego y las que trajo un tema.
---C · ui.read · 1.0.0-rc.7
---@return string[]
function utmark.ui.components() end

---One part as the layers leave it: {id, own, visible, anchor, x, y, scale, width, height, opacity, gauge, binding}, in dp. Nil if there is none.
---Una parte tal como la dejan las capas: {id, own, visible, anchor, x, y, scale, width, height, opacity, gauge, binding}, en dp. Nil si no existe.
---C · ui.read · 1.0.0-rc.7
---@param id string
---@return table|nil
function utmark.ui.component(id) end

---The values a theme may show, by name, as the player's own HUD has them now.
---Los valores que un tema puede mostrar, por nombre, tal como los tiene ahora el HUD del jugador.
---C · ui.read · 1.0.0-rc.7
---@return table
function utmark.ui.bindings() end

---The look in use: {id, plain}; plain when it is the game's own.
---El aspecto en uso: {id, plain}; plain cuando es el propio del juego.
---C · ui.read · 1.0.0-rc.7
---@return table|nil
function utmark.ui.theme() end

---The screen that is open, by the id themes name it with, or nil.
---La pantalla abierta, por el id con que la nombran los temas, o nil.
---C · ui.read · 1.0.0-rc.7
---@return string|nil
function utmark.ui.screen() end
utmark.gestures = {}

---Ids of the gestures the player has: the game's and those of the mods in use. 128 at most.
---Ids de los gestos que tiene el jugador: los del juego y los de los mods en uso. 128 como mucho.
---C · gestures.read · 1.0.0-rc.7
---@return string[]
function utmark.gestures.list() end

---One gesture: {id, name, pack, part, loop, seconds, together, playing} and, while it cannot be made, reason as a text key.
---Un gesto: {id, name, pack, part, loop, seconds, together, playing} y, mientras no pueda hacerse, reason como clave de texto.
---C · gestures.read · 1.0.0-rc.7
---@param id string
---@return table|nil
function utmark.gestures.get(id) end

---The gesture the player's own body makes now, or nil.
---El gesto que hace ahora el cuerpo del propio jugador, o nil.
---C · gestures.read · 1.0.0-rc.7
---@return string|nil
function utmark.gestures.current() end

---Whether the player could make it at this moment.
---Si el jugador podría hacerlo en este momento.
---C · gestures.read · 1.0.0-rc.7
---@param id string
---@return boolean
function utmark.gestures.available(id) end

---Whether the player makes that gesture, or any when none is named.
---Si el jugador hace ese gesto, o alguno cuando no se nombra ninguno.
---C · gestures.read · 1.0.0-rc.7
---@param id? string
---@return boolean
function utmark.gestures.is_playing(id) end

---Ask for a gesture of the player's own body, as its wheel does: the rules and the server decide. One made together needs gestures.cooperative too, and the other player still chooses. Throttled.
---Pide un gesto del cuerpo del propio jugador, como lo hace su rueda: deciden las reglas y el servidor. Uno compartido necesita además gestures.cooperative, y el otro jugador sigue eligiendo. Frecuencia limitada.
---C · gestures.play · 1.0.0-rc.7
---@param id string
---@return boolean
function utmark.gestures.play(id) end

---End the gesture the player makes. Throttled.
---Termina el gesto que hace el jugador. Frecuencia limitada.
---C · gestures.play · 1.0.0-rc.7
---@return boolean
function utmark.gestures.stop() end

---Whether the player has a gesture offered to, or made with, another player now.
---Si el jugador tiene ahora un gesto ofrecido a otro jugador o hecho con él.
---C · gestures.cooperative · 1.0.0-rc.7
---@return boolean
function utmark.gestures.together() end
utmark.radial = {}

---Ids of the wheels within reach: the game's, the mods' and the player's.
---Ids de las ruedas disponibles: las del juego, las de los mods y las del jugador.
---C · ui.radial · 1.0.0-rc.7
---@return string[]
function utmark.radial.list() end

---One wheel: {id, name, pack, icon, off, pages}, each page {name, sectors} and each sector {action}, {wheel} or {from}.
---Una rueda: {id, name, pack, icon, off, pages}; cada página {name, sectors} y cada sector {action}, {wheel} o {from}.
---C · ui.radial · 1.0.0-rc.7
---@param id string
---@return table|nil
function utmark.radial.get(id) end

---The wheel that is up, or nil.
---La rueda abierta, o nil.
---C · ui.radial · 1.0.0-rc.7
---@return string|nil
function utmark.radial.current() end

---Open a wheel as its key does: only in play, with no other screen up. Throttled.
---Abre una rueda como lo hace su tecla: solo jugando y sin otra pantalla abierta. Frecuencia limitada.
---C · ui.radial · 1.0.0-rc.7
---@param id string
---@return boolean
function utmark.radial.open(id) end

---Close the wheel that is up.
---Cierra la rueda abierta.
---C · ui.radial · 1.0.0-rc.7
---@return boolean
function utmark.radial.close() end

---Make or replace a wheel of this mod, written as in ui/wheels.json, without a key. Four at most; it lasts while the script runs.
---Crea o sustituye una rueda de este mod, escrita como en ui/wheels.json y sin tecla. Cuatro como mucho; dura mientras el script funciona.
---C · ui.radial · 1.0.0-rc.7
---@param wheel table
---@return boolean
function utmark.radial.register(wheel) end

---Take away a wheel this script made.
---Retira una rueda creada por este script.
---C · ui.radial · 1.0.0-rc.7
---@param id string
---@return boolean
function utmark.radial.remove(id) end

---Add a sector for an action to the last page of a wheel this script made.
---Añade un sector para una acción a la última página de una rueda creada por este script.
---C · ui.radial · 1.0.0-rc.7
---@param id string
---@param action string
---@return boolean
function utmark.radial.add_entry(id, action) end

---Take the sectors of that action out of a wheel this script made.
---Quita los sectores de esa acción de una rueda creada por este script.
---C · ui.radial · 1.0.0-rc.7
---@param id string
---@param action string
---@return boolean
function utmark.radial.remove_entry(id, action) end
