# Referencia de Utmark Lua 1.0.0-rc.10

Red indica dónde se ejecuta en cooperativo. B indica ambos lados, C el cliente y S el anfitrión o servidor dedicado. En cooperativo decide el servidor. Un argumento, lado o permiso inválido detiene esa instancia. Los identificadores numéricos de jugadores duran una sesión.

| Función | Resultado | Cliente | Anfitrión | Dedicado | Red | Permiso | Desde | Guarda | Uso |
|---|---|---|---|---|---|---|---|---|---|
| `utmark.events.on(name:UtEventName,callback:fun(event: UtEvent),priority?:integer)` | `integer` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Suscribe al registrar. Prioridad de −10 a 10, por defecto 0. Un evento desconocido o privado detiene el script. |
| `utmark.events.cancel()` | `boolean` | — | ✓ | ✓ | S | inventory | 0.1.0 | — | Veta solo la bonificación durante gather.before_bonus. Mantiene el rendimiento original. |
| `utmark.time.after(ticks:integer,callback:fun(id: integer))` | `integer` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Ejecuta una vez en 1…2592000 ticks. Devuelve el ID. |
| `utmark.time.every(ticks:integer,callback:fun(id: integer))` | `integer` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Repite con el mismo intervalo. Agrupa vencimientos atrasados. |
| `utmark.time.cancel(timer:integer)` | `boolean` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Elimina el temporizador. Falso si ya no existe. |
| `utmark.time.tick()` | `integer` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Ticks desde que arrancó esta instancia, también al restaurar. |
| `utmark.localization.language()` | `string` | ✓ | — | — | C | — | 0.1.0 | — | Código del idioma elegido para el texto local. |
| `utmark.mods.context()` | `'client'\|'server'` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Lado actual. Un paquete compartido se ejecuta por separado en cada lado. |
| `utmark.mods.setting(key:string)` | `string\|number\|boolean` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Lee un ajuste declarado. Una clave desconocida produce un error. |
| `utmark.log.info(text:string)` | `boolean` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Escribe una línea corta identificada. Falso al alcanzar el límite. Evita datos privados. |
| `utmark.ui.notify(text:string)` | `boolean` | ✓ | ✓ | ✓ | B | ui | 0.1.0 | — | Aviso local o anuncio del anfitrión a todos. Frecuencia limitada. El anuncio requiere una sesión de red. |
| `utmark.ui.indicator(text:string)` | `boolean` | ✓ | — | — | C | ui | 0.1.0 | — | Reemplaza un indicador acotado del HUD. El texto vacío lo oculta. |
| `utmark.storage.get(key:string,scope?:UtScope)` | `UtScalar\|table\|nil` | ✓ | ✓ | ✓ | B | storage | 0.1.0 | — | Lee solo un valor o una tabla simple propios. Devuelve nil si falta. |
| `utmark.storage.set(key:string,value:UtScalar\|table,scope?:UtScope)` | `boolean` | ✓ | ✓ | ✓ | B | storage | 0.1.0 | ✓ | Guarda un valor o una tabla simple. Un jugador que ya se ha ido también es un error: consulta antes players.get. Los errores de cuota, versión o ámbito detienen el script. |
| `utmark.storage.remove(key:string,scope?:UtScope)` | `boolean` | ✓ | ✓ | ✓ | B | storage | 0.1.0 | ✓ | Borra una clave. Es idempotente y persiste. |
| `utmark.world.day()` | `integer` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Día del juego desde cero. Suma uno para mostrarlo. |
| `utmark.world.season()` | `string` | — | ✓ | ✓ | S | — | 0.1.0 | — | ID de estación del calendario, por ejemplo core:season.vetr. |
| `utmark.weather.rain()` | `integer` | — | ✓ | ✓ | S | — | 0.1.0 | — | Precipitación en el origen del mundo, de 0 a 1000. |
| `utmark.players.name(player:integer)` | `string` | ✓ | ✓ | ✓ | B | — | 0.1.0 | — | Nombre visible actual. El cliente solo puede consultar el suyo. No lo uses como clave. |
| `utmark.players.health(player:integer)` | `integer\|nil` | — | ✓ | ✓ | S | — | 0.1.0 | — | Salud en unidades del juego, 100000 al máximo. Nil si no hay constantes vitales. |
| `utmark.items.exists(item:string)` | `boolean` | — | ✓ | ✓ | S | — | 0.1.0 | — | Comprueba un ID de objeto con espacio de nombres. |
| `utmark.inventory.count(player:integer,item:string)` | `integer` | — | ✓ | ✓ | S | — | 0.1.0 | — | Unidades en la bolsa. Un objeto desconocido produce un error. |
| `utmark.inventory.give(player:integer,item:string,count:integer)` | `boolean` | — | ✓ | ✓ | S | inventory | 0.1.0 | ✓ | Entrega de 1 a 16 unidades mediante el inventario. Falso si falta espacio o se alcanza el límite. Persiste. |
| `utmark.status.apply(player:integer,effect:string)` | `boolean` | — | ✓ | ✓ | S | survival | 0.1.0 | ✓ | Aplica un efecto temporal declarado. Falso si es desconocido, no está disponible o se alcanza el límite. Guardado normal. |
| `utmark.economy.exchange(player:integer,paid:string,received:string)` | `boolean` | — | ✓ | ✓ | S | trade | 0.1.0 | ✓ | Intercambia una unidad por otra en la bolsa del comprador solo durante core:settlement.traded. Es atómico y persiste. Falso al rechazarse. |
| `utmark.fishing.bonus(player:integer)` | `boolean` | — | ✓ | ✓ | S | fishing | 0.1.0 | — | Solo durante fish.before_bite y para ese jugador. Añade seis ticks a esta picada, con un máximo conjunto de 15. |
| `utmark.events.once(name:UtEventName,callback:fun(event: UtEvent),priority?:integer)` | `integer` | ✓ | ✓ | ✓ | B | — | 0.2.0 | — | Ejecuta una vez en el primer evento. |
| `utmark.events.off(id:integer)` | `boolean` | ✓ | ✓ | ✓ | B | — | 0.2.0 | — | Desactiva una suscripción de esta VM. |
| `utmark.events.filter(name:UtEventName,key:string,value:UtScalar,callback:fun(event: UtEvent),priority?:integer)` | `integer` | ✓ | ✓ | ✓ | B | — | 0.2.0 | — | Filtra por un campo escalar. |
| `utmark.mods.api()` | `string` | ✓ | ✓ | ✓ | B | — | 0.2.0 | — | Versión solicitada de la API. |
| `utmark.mods.supports(name:string)` | `boolean` | ✓ | ✓ | ✓ | B | — | 0.2.0 | — | Función accesible con los permisos actuales. |
| `utmark.random.integer(key:string,low:integer,high:integer)` | `integer` | — | ✓ | ✓ | S | — | 0.2.0 | — | Intervalo inclusivo entre ±1000000000. |
| `utmark.random.unit(key:string)` | `number` | — | ✓ | ✓ | S | — | 0.2.0 | — | Sorteo por clave en [0,1). |
| `utmark.random.chance(key:string,permille:integer)` | `boolean` | — | ✓ | ✓ | S | — | 0.2.0 | — | Probabilidad por mil. |
| `utmark.random.pick(key:string,list:table)` | `any` | — | ✓ | ✓ | S | — | 0.2.0 | — | Elige entre 1 y 32 valores consecutivos. |
| `utmark.random.weighted(key:string,weights:table)` | `integer` | — | ✓ | ✓ | S | — | 0.2.0 | — | Índice según pesos no negativos de hasta 1000000. |
| `utmark.random.shuffle(key:string,list:table)` | `table` | — | ✓ | ✓ | S | — | 0.2.0 | — | Devuelve una copia barajada. |
| `utmark.storage.patch(values:table,scope?:UtScope)` | `boolean` | ✓ | ✓ | ✓ | B | storage | 0.2.0 | ✓ | Aplica hasta 32 cambios de clave de forma atómica. |
| `utmark.players.list()` | `table` | — | ✓ | ✓ | S | players | 0.2.0 | — | Hasta 32 identificadores de sesión en orden. |
| `utmark.players.get(player:integer)` | `table\|nil` | — | ✓ | ✓ | S | players | 0.2.0 | — | Posición en metros, movimiento, orientación, región, mano y descanso. |
| `utmark.survival.get(player:integer)` | `table\|nil` | — | ✓ | ✓ | S | players | 0.2.0 | — | Constantes en unidades nativas y sensación térmica en milésimas de grado. |
| `utmark.status.list(player:integer)` | `table` | — | ✓ | ✓ | S | players | 0.2.0 | — | Efectos activos, acumulación y milisegundos restantes al ritmo habitual (2400000: un día del mundo). |
| `utmark.combat.weapon(player:integer)` | `table` | — | ✓ | ✓ | S | players | 0.2.0 | — | Ataque, defensa y alcance del arma actual. |
| `utmark.inventory.summary(player:integer)` | `table` | — | ✓ | ✓ | S | bags | 0.2.0 | — | Peso, capacidad y espacios libres. |
| `utmark.inventory.slot(player:integer,slot:integer)` | `table\|nil` | — | ✓ | ✓ | S | bags | 0.2.0 | — | Pila y desgaste desde la posición 1. |
| `utmark.inventory.swap(player:integer,paid:table,received:table)` | `boolean` | — | ✓ | ✓ | S | trade | 0.2.0 | ✓ | Intercambia pilas en una operación comercial real del emisor. Cada entrada lleva item y count. |
| `utmark.inventory.remove(player:integer,item:string,count:integer)` | `boolean` | — | ✓ | ✓ | S | inventory | 0.2.0 | ✓ | Retira hasta 16 unidades simples del propio paquete durante un evento del jugador. |
| `utmark.items.definition(id:string)` | `table\|nil` | — | ✓ | ✓ | S | — | 0.2.0 | — | Definición de objeto con peso, categoría, pila y durabilidad. |
| `utmark.recipes.definition(id:string)` | `table\|nil` | — | ✓ | ✓ | S | — | 0.2.0 | — | Ingredientes, productos, estación y duración. |
| `utmark.recipes.available(player:integer,id:string)` | `boolean` | — | ✓ | ✓ | S | bags | 0.2.0 | — | Comprueba la receta con el inventario y los almacenes cercanos. |
| `utmark.buildings.definition(id:string)` | `table\|nil` | — | ✓ | ✓ | S | — | 0.2.0 | — | Coste, forma y estación de la pieza. |
| `utmark.animals.species(id:string)` | `table\|nil` | — | ✓ | ✓ | S | — | 0.2.0 | — | Rasgos y productos de la especie. |
| `utmark.fishing.species(id:string)` | `table\|nil` | — | ✓ | ✓ | S | — | 0.2.0 | — | Definición y hábitat del pez. |
| `utmark.fishing.record(player:integer,item:string)` | `table` | — | ✓ | ✓ | S | players | 0.2.0 | — | Capturas y récord en gramos. |
| `utmark.farming.definition(id:string)` | `table\|nil` | — | ✓ | ✓ | S | — | 0.2.0 | — | Ingredientes, productos, estaciones y duración. |
| `utmark.quests.definition(id:string)` | `table\|nil` | — | ✓ | ✓ | S | quests | 0.2.0 | — | Logro o paso visible de la saga, dependencias y recompensas. |
| `utmark.quests.progress(player:integer,id:string)` | `table\|nil` | — | ✓ | ✓ | S | quests | 0.2.0 | — | Progreso, disponibilidad, finalización y recompensa pendiente. |
| `utmark.npcs.profession(id:string)` | `table\|nil` | — | ✓ | ✓ | S | npcs | 0.2.0 | — | Profesión declarada y mercancías. |
| `utmark.npcs.nearby(player:integer)` | `table` | — | ✓ | ✓ | S | npcs | 0.2.0 | — | Habitantes y ofertas estacionales en el poblado más cercano a 12 m. |
| `utmark.settlements.nearby(player:integer)` | `table\|nil` | — | ✓ | ✓ | S | npcs | 0.2.0 | — | Poblado más cercano a 12 m. |
| `utmark.economy.market(player:integer)` | `table\|nil` | — | ✓ | ✓ | S | economy | 0.2.0 | — | Mercancía local, precio base, existencias y fondos. |
| `utmark.economy.ware(id:string)` | `table\|nil` | — | ✓ | ✓ | S | — | 0.2.0 | — | Unidad comercial, coste base y demanda. |
| `utmark.world.at(x:integer,z:integer)` | `table` | — | ✓ | ✓ | S | terrain | 0.2.0 | — | Terreno de la semilla en metros enteros sin cargar regiones. Incluye humedad y calidez climáticas (moisture y warmth de 0 a 1) y material superficial (soil). |
| `utmark.weather.at(x:integer,z:integer)` | `table` | — | ✓ | ✓ | S | weather | 0.2.0 | — | Clima local en metros enteros. |
| `utmark.weather.player(player:integer)` | `table\|nil` | — | ✓ | ✓ | S | weather | 0.2.0 | — | Clima en la posición del jugador. |
| `utmark.time.calendar()` | `table` | — | ✓ | ✓ | S | — | 0.2.0 | — | Milisegundos del mundo, día, minuto, año y ritmo. |
| `utmark.mods.list()` | `table` | — | ✓ | ✓ | S | — | 0.2.0 | — | Hasta 32 scripts aprobados en el servidor y su estado. |
| `utmark.mods.version(id:string)` | `string\|nil` | — | ✓ | ✓ | S | — | 0.2.0 | — | Versión del paquete de contenido cargado. |
| `utmark.mods.dependencies()` | `table` | — | ✓ | ✓ | S | — | 0.2.0 | — | Requisitos del paquete actual. |
| `utmark.entities.nearby(player:integer,category:string,radius:integer)` | `table` | — | ✓ | ✓ | S | entities | 0.2.0 | — | Hasta 16 piezas o animales a 1–24 m. Categorías building y animal. |
| `utmark.entities.get(player:integer,category:string,id:integer)` | `table\|nil` | — | ✓ | ✓ | S | entities | 0.2.0 | — | Consulta un ID cercano activo. Devuelve nil si desaparece o queda lejos. |
| `utmark.commands.reply(text:string)` | `boolean` | — | ✓ | ✓ | S | commands | 0.2.0 | — | Responde en privado una vez al comando actual. |
| `utmark.mods.publish(channel:string,value:UtScalar)` | `boolean` | — | ✓ | ✓ | S | messaging | 0.2.0 | — | Envía un escalar declarado a suscriptores explícitos en el siguiente tick. |
| `utmark.mods.channel(name:string)` | `string\|nil` | — | ✓ | ✓ | S | messaging | 0.2.0 | — | Consulta el tipo de un canal compatible por pack:nombre. |
| `utmark.fishing.window(player:integer,ticks:integer)` | `boolean` | — | ✓ | ✓ | S | fishing | 0.2.0 | — | Amplía la picada de 0 a 15 ticks con límite compartido. |
| `utmark.ui.panel(title:string,rows:table,anchor?:string)` | `boolean` | ✓ | — | — | C | ui | 0.3.0 | — | Muestra una tarjeta con texto y barras de progreso. |
| `utmark.ui.clear()` | `boolean` | ✓ | — | — | C | ui | 0.3.0 | — | Retira el panel y el diálogo del mod. |
| `utmark.dialogue.show(title:string,options:table)` | `boolean` | ✓ | — | — | C | ui | 0.3.0 | — | Presenta opciones en el HUD sin capturar el foco. |
| `utmark.localization.text(key:string,values?:table)` | `string` | ✓ | — | — | C | — | 0.3.0 | — | Traduce una clave propia con parámetros. |
| `utmark.localization.plural(key:string,count:integer)` | `string` | ✓ | — | — | C | — | 0.3.0 | — | Resuelve key.one o key.other con count. |
| `utmark.map.mark(name:string,label:string,x:integer,z:integer,ticks:integer)` | `boolean` | ✓ | — | — | C | map | 0.3.0 | — | Marca terreno explorado en metros por tiempo limitado. |
| `utmark.map.remove(name:string)` | `boolean` | ✓ | — | — | C | map | 0.3.0 | — | Retira un marcador de este mod. |
| `utmark.players.local_view()` | `table` | ✓ | — | — | C | players | 0.3.0 | — | Consulta posición en metros y estado local. |
| `utmark.audio.play(name:string,volume:integer,spatial?:boolean)` | `boolean` | ✓ | — | — | C | audio | 0.3.0 | — | Reproduce un efecto mono validado al 1–100 por ciento. |
| `utmark.audio.stop()` | `boolean` | ✓ | — | — | C | audio | 0.3.0 | — | Detiene la voz activa del mod. |
| `utmark.models.has(name:string)` | `boolean` | ✓ | — | — | C | models | 0.3.0 | — | Comprueba un modelo estático propio cargado. |
| `utmark.players.handle(player:integer)` | `string\|nil` | — | ✓ | ✓ | S | players | 0.4.0 | — | Obtiene un alias por mundo y mod para el personaje. |
| `utmark.players.notify(player:integer,text:string)` | `boolean` | — | ✓ | ✓ | S | ui | 0.4.0 | — | Envía un aviso limitado a un jugador conectado. |
| `utmark.players.heal(player:integer,amount:integer)` | `boolean` | — | ✓ | ✓ | S | healing | 0.4.0 | — | Restaura de 1 a 5000 unidades de salud al actor actual. |
| `utmark.combat.damage(player:integer,amount:integer)` | `boolean` | — | ✓ | ✓ | S | damage | 0.4.0 | — | Solicita daño no letal al recolectar o fabricar. |
| `utmark.survival.exert(player:integer,amount:integer)` | `integer` | — | ✓ | ✓ | S | survival | 0.4.0 | — | Gasta hasta 5000 unidades de energía del actor. |
| `utmark.status.remove(player:integer,effect:string)` | `boolean` | — | ✓ | ✓ | S | survival | 0.4.0 | — | Retira un efecto propio del actor del evento. |
| `utmark.inventory.wear(player:integer,slot:integer,amount:integer)` | `boolean` | — | ✓ | ✓ | S | inventory | 0.4.0 | — | Desgasta hasta 10 puntos una herramienta propia en una casilla desde 1. |
| `utmark.inventory.mend(player:integer,slot:integer,amount:integer)` | `boolean` | — | ✓ | ✓ | S | inventory | 0.4.0 | — | Repara hasta 10 puntos de una herramienta propia. |
| `utmark.recipes.duration(percent:integer)` | `boolean` | — | ✓ | ✓ | S | crafting | 0.4.0 | — | Ajusta el tiempo de una receta propia al 75–150 % en recipes.timing. |
| `utmark.storage.keys(scope?:UtScope)` | `table` | ✓ | ✓ | ✓ | B | storage | 0.4.0 | — | Lista las primeras 32 claves de un ámbito. |
| `utmark.dialogue.submit(command:string)` | `boolean` | ✓ | — | — | C | commands | 0.4.0 | — | Envía una sola vez la elección a un comando declarado de jugador. Usa el índice en dialogue.show o el valor elegido en dialogue.offer. |
| `utmark.quests.journal(player:integer,start:integer)` | `table\|nil` | — | ✓ | ✓ | S | quests | 1.0.0-rc.2 | — | Lee hasta ocho entradas visibles del diario nativo con marcas done, open, closed y pending. Empieza en 1 y sigue next hasta 0. |
| `utmark.quests.rewards(player:integer,id:string)` | `table\|nil` | — | ✓ | ✓ | S | quests | 1.0.0-rc.2 | — | Consulta las cantidades previstas y pendientes de entregar al personaje por un paso visible. |
| `utmark.survival.clothing(player:integer)` | `table\|nil` | — | ✓ | ✓ | S | survival | 1.0.0-rc.2 | — | Prendas, índices de ranura, desgaste y aislamiento efectivo con humedad en milésimas de grado. |
| `utmark.combat.protection(player:integer,damage:integer)` | `table\|nil` | — | ✓ | ✓ | S | players | 1.0.0-rc.2 | — | Consulta el porcentaje de armadura y el daño restante para golpes de 1 a 100000 unidades sin aplicarlos. |
| `utmark.dialogue.offer(title:string,command:string,options:table)` | `boolean` | ✓ | — | — | C | commands | 1.0.0-rc.2 | — | Necesita también ui y un script compartido. Ofrece hasta cuatro valores etiquetados de un comando de jugador. Solo una elección explícita autoriza dialogue.submit para ese comando. |
| `utmark.ui.table(title:string,rows:table,side?:string)` | `boolean` | ✓ | — | — | C | ui | 1.0.0-rc.2 | — | Muestra hasta cinco parejas de etiquetas en dos columnas a la izquierda o a la derecha. |
| `utmark.quests.entry(player:integer,id:string)` | `table\|nil` | — | ✓ | ✓ | S | quests | 1.0.0-rc.3 | — | Lee una etapa visible o un hallazgo desbloqueado. Devuelve claves de título y descripción, icono, grupo, done, closed, fresh y at_ms en tiempo del mundo. |
| `utmark.quests.links(player:integer,id:string)` | `table\|nil` | — | ✓ | ✓ | S | quests | 1.0.0-rc.3 | — | Requisitos y alternativas visibles de una etapa. Cada lista all, any, closes y closed_by admite hasta 16 identificadores. |
| `utmark.quests.discoveries(player:integer,start:integer)` | `table\|nil` | — | ✓ | ✓ | S | quests | 1.0.0-rc.3 | — | Consulta las notas de campo desbloqueadas. Empieza en 1 y sigue next incluso en páginas vacías. Cero indica el final. Hasta ocho registros por página. |
| `utmark.entities.place(player:integer,piece:string,x_mm:integer,y_mm:integer,z_mm:integer,yaw:integer)` | `boolean` | — | ✓ | ✓ | S | construction | 1.0.0-rc.3 | — | Propón una pieza de tu paquete en /mod pack:place id_local. Usa milímetros y giro 0–23. El anfitrión valida la construcción al terminar la función. |
| `utmark.entities.remove(player:integer,id:integer)` | `boolean` | — | ✓ | ✓ | S | construction | 1.0.0-rc.3 | — | Propón desmontar una pieza de tu paquete en /mod pack:remove id. Se aplican las reglas de soporte y devolución. |
| `utmark.entities.hinge(player:integer,id:integer,open:boolean)` | `boolean` | — | ✓ | ✓ | S | construction | 1.0.0-rc.3 | — | Propón abrir o cerrar una pieza de tu paquete en /mod pack:open id o /mod pack:close id. |
| `utmark.npcs.hired(player:integer)` | `table` | — | ✓ | ✓ | S | npcs | 1.0.0-rc.4 | — | Los jornaleros de ese jugador, solo lectura: id, clave del nombre, job o nil, waits (motivo), jobs_left, owed, done, goods, share. Solo el motor les da órdenes. |
| `utmark.npcs.hire_rules()` | `table` | — | ✓ | ✓ | S | npcs | 1.0.0-rc.4 | — | Las reglas del anfitrión para los jornaleros: per_player, works_away, resting y el tope del mundo. Un mod no puede cambiarlas. |
| `utmark.apparitions.spawn_near(player:integer,name:string,min_m?:integer,max_m?:integer)` | `integer\|nil` | — | ✓ | ✓ | S | apparitions | 1.0.0-rc.5 | ✓ | Pide al mundo que muestre el registro core:apparition `name` de tu paquete a 4…200 m de ese jugador (por defecto 30…60), a la vista y en suelo apto. Devuelve el id de la instancia, o nil y lanza apparition.rejected con el motivo: unknown, player, cooldown, limit, no_place o busy. |
| `utmark.apparitions.spawn(name:string,x:integer,z:integer,player:integer)` | `integer\|nil` | — | ✓ | ✓ | S | apparitions | 1.0.0-rc.5 | ✓ | Pide el registro en los metros enteros x, z para ese jugador, si el suelo es apto. Devuelve el id de la instancia, o nil y lanza apparition.rejected. |
| `utmark.apparitions.get(id:integer)` | `table\|nil` | — | ✓ | ✓ | S | apparitions | 1.0.0-rc.5 | — | Una instancia de tu paquete: id, name, state (pending, appearing, active, fading), x, y, z, yaw, player, age_s. Nil cuando ya no está. |
| `utmark.apparitions.list()` | `table` | — | ✓ | ✓ | S | apparitions | 1.0.0-rc.5 | — | Las instancias de tu paquete que están ahora, como las da apparitions.get, por id ascendente. |
| `utmark.apparitions.fade(id:integer)` | `boolean` | — | ✓ | ✓ | S | apparitions | 1.0.0-rc.5 | — | Despide una de tus instancias con su desvanecimiento. False si no es tuya o ya no está. |
| `utmark.apparitions.dismiss(id:integer)` | `boolean` | — | ✓ | ✓ | S | apparitions | 1.0.0-rc.5 | — | Retira una de tus instancias al instante, sin desvanecimiento. |
| `utmark.apparitions.cooldown(name:string)` | `integer\|nil` | — | ✓ | ✓ | S | apparitions | 1.0.0-rc.5 | — | Segundos del mundo hasta que tu registro pueda volver a aparecer (0: ya). La espera empieza al aparecer y se guarda con el mundo. Nil si el registro no existe. |
| `utmark.world.air(x:integer,z:integer)` | `table` | — | ✓ | ✓ | S | weather | 1.0.0-rc.5 | — | El aire en metros enteros tal como lo mide la simulación: fog (extinción por metro), fog_top (altura), visibility_m (20…20000, hasta dónde se distingue una figura), light (0 noche…1000 día), night (booleano). |
| `utmark.ui.story(player:integer,name:string)` | `boolean` | — | ✓ | ✓ | S | ui | 1.0.0-rc.5 | — | Cuenta a un jugador un registro core:story de tu paquete, por su nombre con o sin el del paquete delante, como tarjeta del HUD, en su idioma. False si el jugador no está o se le contó una historia hace muy poco (3 s por jugador, 10 s de tu paquete al mismo jugador). |
| `utmark.mods.budget()` | `table` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.5 | — | Lo que tu script puede gastar en un tick junto a los demás de la sesión: instructions, calls, queries (lecturas del mundo en torno a un lugar), events, actions, writes (en datos guardados), timers y memory en bytes, con calls_left, queries_left y events_left. Se reduce cuando muchos scripts comparten la sesión. |
| `utmark.ocean.at(player:integer)` | `table\|nil` | — | ✓ | ✓ | S | terrain | 1.0.0-rc.10 | — | Agua en la posición horizontal del jugador. Devuelve body, marine, aboard (en una embarcación), depth_m (en calma), bed_m, still_m, surface_m, wave_m con signo y flow_x, flow_z en m/s. Nil en seco o si el jugador no está. |
| `utmark.ocean.is_navigable(player:integer,species:string)` | `boolean\|nil` | — | ✓ | ✓ | S | terrain | 1.0.0-rc.10 | — | ¿Cabe un adulto de esta especie a alguna profundidad bajo el jugador durante un metro hacia delante? Comprueba mar en calma, profundidad y cascos. Una consulta por tick del servidor. Nil si está ocupado, excede el presupuesto, falta la especie o el observador está ausente, en vuelo o sin orientación. No garantiza una salida a mar abierto. |
| `utmark.marine.spawn_group(species:string,player:integer)` | `boolean` | — | ✓ | ✓ | S | marine.spawn | 1.0.0-rc.10 | — | Solicita una patrulla bajo demanda de este paquete en la región marina actual de un jugador activo. Una petición por plaza hasta retirarla, con al menos 30 segundos de simulación entre concesiones. Consume una acción. La aceptación no revela datos del lugar ni de los animales. |
| `utmark.marine.dismiss(species:string)` | `boolean` | — | ✓ | ✓ | S | marine.spawn | 1.0.0-rc.10 | — | Retira tu propia solicitud de patrulla. Consume una acción. Una familia ya admitida permanece hasta que todos los observadores salgan de su radio. Devuelve falso si no hay petición. |
| `utmark.marine.start_migration(species:string,route:string)` | `boolean` | — | ✓ | ✓ | S | marine.modify_own | 1.0.0-rc.10 | — | En world.start, solicita south_shelf para los grupos visitantes aptos de una patrulla propia de delfines o yubartas. Se admite una petición por ruta de patrulla. Consume una acción. Aceptarla no localiza familias ni garantiza el paso. |
| `utmark.marine.set_behavior(species:string,mode:string)` | `boolean` | — | ✓ | ✓ | S | marine.modify_own | 1.0.0-rc.10 | — | Elige natural o quiet para una población propia de orcas, delfines o yubartas. Las orcas también admiten spyhop, tail_slap o breach. Solo afecta a oportunidades posteriores. Consume una acción. |
| `utmark.marine.nearby(player:integer,radius:integer)` | `table\|nil` | — | ✓ | ✓ | S | entities | 1.0.0-rc.10 | — | Comprueba hasta cuatro centros de animales marinos delante del jugador a 1–12 m de radio. Cada fila visible incluye body, behavior y group (primera fila de ese grupo en la respuesta). Nil si falta el jugador. Consume una consulta espacial. |
| `utmark.marine.species(page?:table)` | `table` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.10 | — | Identificadores públicos de especies marinas en el orden de content.list. Admite limit y cursor. Un registro no garantiza un avistamiento. |
| `utmark.marine.get_species(id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.10 | — | Definición pública de la especie con referencias a cuerpos y hábitat. Un ID desconocido devuelve nil. No indica posiciones de animales. |
| `utmark.marine.habitat(id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.10 | — | Hábitat público por identificador de hábitat. Devuelve nil si se desconoce. Las reglas describen visitas posibles y omiten los grupos activos. |
| `utmark.marine.discovered(id:string)` | `boolean` | ✓ | — | — | C | marine.observe | 1.0.0-rc.10 | — | Consulta una ficha del diario local, por ejemplo core:marine.orca o core:orca. Devuelve false para fichas desconocidas. Omite las posiciones y la presencia actual. |
| `utmark.marine.body(id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.10 | — | Cuerpo público por identificador de cuerpo, incluido el espacio de nado en milímetros. Devuelve nil si se desconoce. |
| `utmark.flora.list(page?:table)` | `table` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.8 | — | Identificadores públicos de especies por páginas. Comparte límite, cursor y presupuesto de consultas con content.list. |
| `utmark.flora.get(id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.8 | — | Registro público core:flora con su aspecto y sus recursos. Devuelve nil si se desconoce. No incluye ubicaciones ni estado de recolección. |
| `utmark.flora.habitat(id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.8 | — | Reglas de distribución con materiales, clima, cobertura de copas y requisitos de las colonias. Devuelve nil si se desconoce. |
| `utmark.flora.seasons(id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.8 | — | Reglas estacionales con stands_in, yields, season_times y regrow_days. La tabla opcional appearance describe el aspecto por estación. Devuelve nil si se desconoce. |
| `utmark.flora.nearby(player:integer,radius:integer)` | `table` | — | ✓ | ✓ | S | foraging | 1.0.0-rc.8 | — | Solo durante la orden plants del jugador. Hasta ocho plantas del paquete a 1 o 2 metros, las más cercanas primero. Filas con species, distance_mm, stage y harvestable. Sin coordenadas. Lista vacía fuera de la petición. |
| `utmark.flora.harvest(player:integer,id:string)` | `boolean` | — | ✓ | ✓ | S | foraging | 1.0.0-rc.8 | — | Solo durante harvest ID_LOCAL de este jugador. Propone recoger la planta madura más cercana de esa especie del paquete a 2 m. Usa el identificador completo. True indica una propuesta. El servidor comprueba la recolección al terminar la llamada sin errores. |
| `utmark.flora.discovered(player:integer,id:string)` | `boolean\|nil` | — | ✓ | ✓ | S | quests | 1.0.0-rc.8 | — | Indica si el jugador ha desbloqueado la especie en el herbario. Devuelve false para una planta desconocida y nil si falta el jugador. Requiere quests. |
| `utmark.content.types()` | `string[]` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Los ids de todos los tipos de contenido de la sesión, en orden. |
| `utmark.content.kind(kind:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Un tipo: id, class, count de definiciones, número de campos, closed y levels (read, list, define, replace, patch, dynamic). Nil si no existe. |
| `utmark.content.schema(kind:string)` | `table` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Los campos de un tipo: name, type, required, min, max, one_of, default, names (el tipo al que se refiere un campo), names_by y side. |
| `utmark.content.capabilities(kind:string)` | `table` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Lo que se puede hacer con un tipo y con cada campo: la fila de content.kind con fields como {name, read, patch}. |
| `utmark.content.exists(kind:string,id:string)` | `boolean` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Si la sesión tiene esa definición. False si el tipo no existe, para poder tantear contenido de otro mod. |
| `utmark.content.get(kind:string,id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Una definición con todos sus campos públicos y su id, como la tiene la sesión. Nil si no existe o el juego la oculta hasta que un jugador la descubre. |
| `utmark.content.field(kind:string,id:string,name:string)` | `any` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Un campo de una definición; nil si no tiene valor. Un nombre que el tipo no tiene es un error. |
| `utmark.content.origin(kind:string,id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | De dónde viene una definición: pack, version, namespace y replaced si otro paquete la redefinió. |
| `utmark.content.count(kind:string,query?:table)` | `integer` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Cuántas definiciones tiene un tipo, o cuántas conserva una consulta de content.find. |
| `utmark.content.list(kind:string,page?:table)` | `table` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Los ids de un tipo en orden, por páginas: page es {limit (de 1 a 64, 32 por defecto), cursor}. Una página es {rows, total, next}: pasa next como cursor para la siguiente. |
| `utmark.content.find(kind:string,query:table)` | `table` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Definiciones filtradas con condiciones tipadas. query: where = {campo = valor o {is, not, min, max, any, has, present}} con hasta 8 campos, pack, namespace, fields (hasta 16 nombres, o "all"), sort, descending, limit, cursor. Cada fila trae id y los campos pedidos. Una página es {rows, total, next}: pasa next como cursor para la siguiente. |
| `utmark.content.references(kind:string,id:string,page?:table)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Las definiciones que una definición nombra, como filas {kind, id, field}; page puede quedarse con un kind. Una página es {rows, total, next}: pasa next como cursor para la siguiente. |
| `utmark.content.referenced_by(kind:string,id:string,page?:table)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Las definiciones que nombran a una definición, como filas {kind, id, field}: las recetas que usan un objeto, el alimento que es. page puede quedarse con un kind. Una página es {rows, total, next}: pasa next como cursor para la siguiente. |
| `utmark.content.related(kind:string,id:string,page?:table)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Las dos anteriores en una página, cada fila con direction "out" o "in". |
| `utmark.content.resolve(kind:string,id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Una definición con las que cuentan sus otras caras, por tipo: {item = {...}, food = {...}, weapon = {...}}. Si se le da una cara, encuentra primero el objeto. |
| `utmark.content.packs()` | `table` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Los paquetes de la sesión en orden de carga, como {id, version}. |
| `utmark.content.pack(id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Un paquete de la sesión: id, version, dependencies, kinds (cuántas definiciones aporta de cada tipo), records, overrides y alters_world. |
| `utmark.content.original(kind:string,id:string)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Una definición como era antes de que ningún paquete la parcheara; igual que content.get si ninguno lo hizo. |
| `utmark.content.changes(kind:string,id:string,page?:table)` | `table\|nil` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Lo que los parches de los paquetes hicieron a una definición, en orden, como filas {pack, field, op, value, before, after}. Una página es {rows, total, next}: pasa next como cursor para la siguiente. |
| `utmark.content.conflicts(page?:table)` | `table` | ✓ | ✓ | ✓ | B | — | 1.0.0-rc.6 | — | Los parches de paquetes distintos que cambian un mismo campo de formas cuyo orden importa, como filas {kind, id, field, first, second, result, text}. Una página es {rows, total, next}: pasa next como cursor para la siguiente. |
| `utmark.modify.scale(percent:integer)` | `boolean` | — | ✓ | ✓ | S | balance | 1.0.0-rc.6 | — | Solo durante uno de los eventos que lista modify.points. Multiplica el número que el juego va a usar por percent/100, dentro de los límites de ese evento. Una vez por evento y mod; las escalas de todos los mods se multiplican, sea cual sea su orden. |
| `utmark.modify.add(amount:integer)` | `boolean` | — | ✓ | ✓ | S | balance | 1.0.0-rc.6 | — | Solo durante uno de los eventos que lista modify.points. Suma al número antes de cualquier escala, dentro de los límites de ese evento. Una vez por evento y mod. |
| `utmark.modify.cancel()` | `boolean` | — | ✓ | ✓ | S | balance | 1.0.0-rc.6 | — | Solo durante food.before_consume o effect.before_apply. Rechaza lo que va a ocurrir: la comida no se come, el efecto no se da. |
| `utmark.modify.points()` | `table` | — | ✓ | ✓ | S | — | 1.0.0-rc.6 | — | Los eventos durante los que el juego deja a los scripts ajustar un número, como filas {event, kind, value, scale_min, scale_max, add_min, add_max, min, max, cancel}. |
| `utmark.modify.last(event:string)` | `table\|nil` | — | ✓ | ✓ | S | — | 1.0.0-rc.6 | — | La última respuesta en uno de esos eventos: {base, value, cancelled, mods}; base como lo da el contenido, value como lo usó el juego, mods los que hablaron. |
| `utmark.ui.components()` | `string[]` | ✓ | — | — | C | ui.read | 1.0.0-rc.7 | — | Ids de las partes de la interfaz tal como están ahora: las del juego y las que trajo un tema. |
| `utmark.ui.component(id:string)` | `table\|nil` | ✓ | — | — | C | ui.read | 1.0.0-rc.7 | — | Una parte tal como la dejan las capas: {id, own, visible, anchor, x, y, scale, width, height, opacity, gauge, binding}, en dp. Nil si no existe. |
| `utmark.ui.bindings()` | `table` | ✓ | — | — | C | ui.read | 1.0.0-rc.7 | — | Los valores que un tema puede mostrar, por nombre, tal como los tiene ahora el HUD del jugador. |
| `utmark.ui.theme()` | `table\|nil` | ✓ | — | — | C | ui.read | 1.0.0-rc.7 | — | El aspecto en uso: {id, plain}; plain cuando es el propio del juego. |
| `utmark.ui.screen()` | `string\|nil` | ✓ | — | — | C | ui.read | 1.0.0-rc.7 | — | La pantalla abierta, por el id con que la nombran los temas, o nil. |
| `utmark.gestures.list()` | `string[]` | ✓ | — | — | C | gestures.read | 1.0.0-rc.7 | — | Ids de los gestos que tiene el jugador: los del juego y los de los mods en uso. 128 como mucho. |
| `utmark.gestures.get(id:string)` | `table\|nil` | ✓ | — | — | C | gestures.read | 1.0.0-rc.7 | — | Un gesto: {id, name, pack, part, loop, seconds, together, playing} y, mientras no pueda hacerse, reason como clave de texto. |
| `utmark.gestures.current()` | `string\|nil` | ✓ | — | — | C | gestures.read | 1.0.0-rc.7 | — | El gesto que hace ahora el cuerpo del propio jugador, o nil. |
| `utmark.gestures.available(id:string)` | `boolean` | ✓ | — | — | C | gestures.read | 1.0.0-rc.7 | — | Si el jugador podría hacerlo en este momento. |
| `utmark.gestures.is_playing(id?:string)` | `boolean` | ✓ | — | — | C | gestures.read | 1.0.0-rc.7 | — | Si el jugador hace ese gesto, o alguno cuando no se nombra ninguno. |
| `utmark.gestures.play(id:string)` | `boolean` | ✓ | — | — | C | gestures.play | 1.0.0-rc.7 | — | Pide un gesto del cuerpo del propio jugador, como lo hace su rueda: deciden las reglas y el servidor. Uno compartido necesita además gestures.cooperative, y el otro jugador sigue eligiendo. Frecuencia limitada. |
| `utmark.gestures.stop()` | `boolean` | ✓ | — | — | C | gestures.play | 1.0.0-rc.7 | — | Termina el gesto que hace el jugador. Frecuencia limitada. |
| `utmark.gestures.together()` | `boolean` | ✓ | — | — | C | gestures.cooperative | 1.0.0-rc.7 | — | Si el jugador tiene ahora un gesto ofrecido a otro jugador o hecho con él. |
| `utmark.radial.list()` | `string[]` | ✓ | — | — | C | ui.radial | 1.0.0-rc.7 | — | Ids de las ruedas disponibles: las del juego, las de los mods y las del jugador. |
| `utmark.radial.get(id:string)` | `table\|nil` | ✓ | — | — | C | ui.radial | 1.0.0-rc.7 | — | Una rueda: {id, name, pack, icon, off, pages}; cada página {name, sectors} y cada sector {action}, {wheel} o {from}. |
| `utmark.radial.current()` | `string\|nil` | ✓ | — | — | C | ui.radial | 1.0.0-rc.7 | — | La rueda abierta, o nil. |
| `utmark.radial.open(id:string)` | `boolean` | ✓ | — | — | C | ui.radial | 1.0.0-rc.7 | — | Abre una rueda como lo hace su tecla: solo jugando y sin otra pantalla abierta. Frecuencia limitada. |
| `utmark.radial.close()` | `boolean` | ✓ | — | — | C | ui.radial | 1.0.0-rc.7 | — | Cierra la rueda abierta. |
| `utmark.radial.register(wheel:table)` | `boolean` | ✓ | — | — | C | ui.radial | 1.0.0-rc.7 | — | Crea o sustituye una rueda de este mod, escrita como en ui/wheels.json y sin tecla. Cuatro como mucho; dura mientras el script funciona. |
| `utmark.radial.remove(id:string)` | `boolean` | ✓ | — | — | C | ui.radial | 1.0.0-rc.7 | — | Retira una rueda creada por este script. |
| `utmark.radial.add_entry(id:string,action:string)` | `boolean` | ✓ | — | — | C | ui.radial | 1.0.0-rc.7 | — | Añade un sector para una acción a la última página de una rueda creada por este script. |
| `utmark.radial.remove_entry(id:string,action:string)` | `boolean` | ✓ | — | — | C | ui.radial | 1.0.0-rc.7 | — | Quita los sectores de esa acción de una rueda creada por este script. |

## Eventos

B · `mod.load`, `mod.init`, `mod.unload`, `world.start`, `session.end`, `storage.migrate`, `player.renamed`, `core:player.joined`

S · `world.load`, `world.save`, `player.leaving`, `player.respawn`, `player.day`, `player.damage`, `player.heal`, `player.hunger`, `player.thirst`, `player.warmth`, `world.day`, `world.dawn`, `world.night`, `world.season`, `gather.before_bonus`, `gather.reward`, `fish.before_bite`, `food.before_consume`, `food.modify_nutrition`, `item.modify_durability_loss`, `gather.modify_yield`, `fishing.modify_reward`, `effect.before_apply`, `flora.modify_regrowth`, `flora.regrown`, `core:player.spawned`, `core:player.left`, `core:player.died`, `core:region.entered`, `core:item.consumed`, `core:clothing.changed`, `core:effect.applied`, `core:effect.ended`, `core:bed.claimed`, `core:bed.slept`, `core:bed.morning`, `core:inventory.changed`, `core:craft.started`, `core:craft.completed`, `core:craft.cancelled`, `core:craft.blocked`, `core:flora.gathered`, `core:flora.struck`, `core:pile.taken`, `core:item.repaired`, `core:item.dropped`, `core:combat.equipped`, `core:combat.struck`, `core:combat.assisted`, `core:build.placed`, `core:build.removed`, `core:build.repaired`, `core:build.hinge_changed`, `core:build.fueled`, `core:fauna.spawned`, `core:fauna.bit`, `core:fauna.butchered`, `core:livestock.tended`, `core:settlement.traded`, `core:settlement.errand_done`, `core:favour.changed`, `core:promise.changed`, `core:achievement.changed`, `core:fish.cast_out`, `core:fish.reeled`, `core:fish.bite`, `core:fish.caught`, `core:fish.lost`, `core:fish.speared`, `core:weather.changed`, `core:weather.lightning`, `core:time.jumped`, `core:producer.taken`, `core:cook.started`, `core:cook.taken`, `core:arrow.taken`, `core:water.drunk`, `core:flask.filled`, `core:producer.put_in`, `core:achievement.unlocked`, `core:achievement.rewarded`, `commands.run`, `mods.message`, `recipes.timing`, `apparition.spawned`, `apparition.visible`, `apparition.approached`, `apparition.fading`, `apparition.expired`, `apparition.rejected`

C · `ui.choice`, `localization.changed`, `player.moved`, `ui.theme_changed`, `marine.discovered`, `marine.surfaced`, `marine.dived`, `marine.breached`, `marine.approached_boat`, `marine.left_boat`, `marine.group_seen`, `marine.hunt_started`, `marine.hunt_finished`, `marine.migration_started`, `marine.migration_finished`, `ui.screen_opened`, `ui.screen_closed`, `radial.opened`, `radial.selected`, `radial.closed`, `gesture.started`, `gesture.finished`, `gesture.cancelled`

[Guide](Guide.es.md) · [SDK](README.md)
