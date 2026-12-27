---@meta
---Utmark Lua 0.1.0. Editor metadata only. Never include this file in a package.
---@alias UtScalar string|integer|boolean
---@alias UtScope integer|'world'|'global'|'profile'
---@alias UtEventName
---| 'mod.load'
---| 'mod.init'
---| 'mod.unload'
---| 'world.start'
---| 'world.load'
---| 'world.save'
---| 'session.end'
---| 'storage.migrate'
---| 'player.leaving'
---| 'player.renamed'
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
---| 'core:player.joined'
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
---@class UtEvent
---@field player? integer
---@field issuer? integer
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
---@field [string] any

utmark = {}
utmark.events = {}

---Subscribe at registration. Priority −10…10, default 0. Unknown or private event stops the script.
---Suscribe al registrar. Prioridad de −10 a 10, por defecto 0. Un evento desconocido o privado detiene el script.
---Both · base · 0.1.0
---@param name UtEventName
---@param callback fun(event: UtEvent)
---@param priority? integer
function utmark.events.on(name, callback, priority) end

---Veto the optional gathering bonus during gather.before_bonus only. Base yield remains.
---Veta solo la bonificación durante gather.before_bonus. Mantiene el rendimiento original.
---Server · inventory · 0.1.0
---@return boolean
function utmark.events.cancel() end
utmark.time = {}

---Schedule once in 1…2592000 ticks. Returns a timer ID.
---Ejecuta una vez en 1…2592000 ticks. Devuelve el ID.
---Both · base · 0.1.0
---@param ticks integer
---@param callback fun(id: integer)
---@return integer
function utmark.time.after(ticks, callback) end

---Repeat after the same interval. Missed intervals coalesce.
---Repite con el mismo intervalo. Agrupa vencimientos atrasados.
---Both · base · 0.1.0
---@param ticks integer
---@param callback fun(id: integer)
---@return integer
function utmark.time.every(ticks, callback) end

---Remove a timer. False if already gone.
---Elimina el temporizador. Falso si ya no existe.
---Both · base · 0.1.0
---@param timer integer
---@return boolean
function utmark.time.cancel(timer) end

---Ticks since this instance started, including restored sessions.
---Ticks desde que arrancó esta instancia, también al restaurar.
---Both · base · 0.1.0
---@return integer
function utmark.time.tick() end
utmark.localization = {}

---Selected language code for local text.
---Código del idioma elegido para el texto local.
---Client · base · 0.1.0
---@return string
function utmark.localization.language() end
utmark.mods = {}

---Current side. A shared package runs separately on each side.
---Lado actual. Un paquete compartido se ejecuta por separado en cada lado.
---Both · base · 0.1.0
---@return 'client'|'server'
function utmark.mods.context() end

---Read a declared setting. Unknown key is an error.
---Lee un ajuste declarado. Una clave desconocida produce un error.
---Both · base · 0.1.0
---@param key string
---@return UtScalar
function utmark.mods.setting(key) end
utmark.log = {}

---Write a short tagged log line. False when throttled. Do not log secrets.
---Escribe una línea corta identificada. Falso al alcanzar el límite. Evita datos privados.
---Both · base · 0.1.0
---@param text string
---@return boolean
function utmark.log.info(text) end
utmark.ui = {}

---Local notice or a tagged host announcement to all peers. Throttled. Host notices require a networked session.
---Aviso local o anuncio del anfitrión a todos. Frecuencia limitada. El anuncio requiere una sesión de red.
---Both · ui · 0.1.0
---@param text string
---@return boolean
function utmark.ui.notify(text) end

---Replace one clipped HUD label. Empty text hides it.
---Reemplaza un indicador acotado del HUD. El texto vacío lo oculta.
---Client · ui · 0.1.0
---@param text string
---@return boolean
function utmark.ui.indicator(text) end
utmark.storage = {}

---Read only your own scalar. Missing keys return nil.
---Lee solo un valor propio. Devuelve nil si falta.
---Both · storage · 0.1.0
---@param key string
---@param scope? UtScope
---@return UtScalar|nil
function utmark.storage.get(key, scope) end

---Persist a scalar. Quota, version or scope errors stop the script.
---Guarda un valor. Los errores de cuota, versión o ámbito detienen el script.
---Both · storage · 0.1.0
---@param key string
---@param value UtScalar
---@param scope? UtScope
---@return boolean
function utmark.storage.set(key, value, scope) end

---Remove a key. Idempotent. Persisted.
---Borra una clave. Es idempotente y persiste.
---Both · storage · 0.1.0
---@param key string
---@param scope? UtScope
---@return boolean
function utmark.storage.remove(key, scope) end
utmark.world = {}

---Current game day starting at zero. Add one for display.
---Día del juego desde cero. Suma uno para mostrarlo.
---Both · base · 0.1.0
---@return integer
function utmark.world.day() end

---Calendar season ID, for example core:season.vetr.
---ID de estación del calendario, por ejemplo core:season.vetr.
---Server · base · 0.1.0
---@return string
function utmark.world.season() end
utmark.weather = {}

---Precipitation at the world origin, 0…1000.
---Precipitación en el origen del mundo, de 0 a 1000.
---Server · base · 0.1.0
---@return integer
function utmark.weather.rain() end
utmark.players = {}

---Current display name. Client can query only itself. Never use as a key.
---Nombre visible actual. El cliente solo puede consultar el suyo. No lo uses como clave.
---Both · base · 0.1.0
---@param player integer
---@return string
function utmark.players.name(player) end

---Health in native units, 100000 at full. Nil if vitals are unavailable.
---Salud en unidades del juego, 100000 al máximo. Nil si no hay constantes vitales.
---Server · base · 0.1.0
---@param player integer
---@return integer|nil
function utmark.players.health(player) end
utmark.items = {}

---Check a namespaced item ID.
---Comprueba un ID de objeto con espacio de nombres.
---Server · base · 0.1.0
---@param item string
---@return boolean
function utmark.items.exists(item) end
utmark.inventory = {}

---Units in the bag. Unknown item is an error.
---Unidades en la bolsa. Un objeto desconocido produce un error.
---Server · base · 0.1.0
---@param player integer
---@param item string
---@return integer
function utmark.inventory.count(player, item) end

---Give 1…16 units through the inventory. False if full or throttled. Saved.
---Entrega de 1 a 16 unidades mediante el inventario. Falso si falta espacio o se alcanza el límite. Persiste.
---Server · inventory · 0.1.0
---@param player integer
---@param item string
---@param count integer
---@return boolean
function utmark.inventory.give(player, item, count) end
utmark.status = {}

---Apply a declared timed effect. False if unknown, unavailable or throttled. Normal save rules.
---Aplica un efecto temporal declarado. Falso si es desconocido, no está disponible o se alcanza el límite. Guardado normal.
---Server · survival · 0.1.0
---@param player integer
---@param effect string
---@return boolean
function utmark.status.apply(player, effect) end
utmark.economy = {}

---Exchange one unit for one in the trading player's bag during core:settlement.traded only. Atomic and saved. False on refusal.
---Intercambia una unidad por otra en la bolsa del comprador solo durante core:settlement.traded. Es atómico y persiste. Falso al rechazarse.
---Server · trade · 0.1.0
---@param player integer
---@param paid string
---@param received string
---@return boolean
function utmark.economy.exchange(player, paid, received) end
utmark.fishing = {}

---Only during fish.before_bite for that player. Adds six ticks to this bite window, total bonus capped at 15.
---Solo durante fish.before_bite y para ese jugador. Añade seis ticks a esta picada, con un máximo conjunto de 15.
---Server · fishing · 0.1.0
---@param player integer
---@return boolean
function utmark.fishing.bonus(player) end
