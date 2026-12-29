-- Felling and breaking stone cost more to whoever is tired, and careless hands get hurt.
local u = utmark

u.events.on("core:flora.struck", function(e)
    -- tool_work says what the blow was: chop for wood, mine for stone, dig for earth, cut for a ledge.
    if e.broken then u.log.info(e.species .. " gave way after " .. e.need .. " points of " .. e.tool_work) end
end)

u.events.on("core:flora.gathered", function(e)
    u.log.info(u.players.name(e.issuer) .. " picked " .. e.species)
end)

u.events.on("core:pile.taken", function(e)
    if e.emptied then u.log.info("pile " .. e.id .. " is empty") end
end)

-- gather.reward is one of the five moments in which a script may touch the body of the player of the event.
u.events.on("gather.reward", function(e)
    if e.item ~= "core:log" and e.item ~= "core:stone" then return end
    local body = u.survival.get(e.player)
    if not body then return end
    local spent = u.survival.exert(e.player, 2000)
    if spent == 0 or body.stamina > 20000 then return end
    -- A draw in [0, 1) that is the same for the same key: the day, the player and the tick.
    local key = "blister:" .. e.player .. ":" .. u.time.tick()
    if u.random.unit(key) < 0.2 then u.combat.damage(e.player, 1000) end
end)
