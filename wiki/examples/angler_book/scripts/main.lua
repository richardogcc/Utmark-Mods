-- A patient hand gets a little more time at each bite, and a good fish is told.
local u = utmark
local waits = {}

u.events.on("core:fish.cast_out", function(e)
    waits[e.player] = u.time.tick()
    u.log.info(e.water .. ", " .. e.depth .. " mm deep")
end)

-- The only moment in which the window of a bite can be widened. All the mods together add 15 ticks at most.
u.events.on("fish.before_bite", function(e)
    local since = waits[e.player]
    if since and u.time.tick() - since > 600 then u.fishing.bonus(e.player) end
end)

u.events.on("core:fish.bite", function(e)
    u.log.info(u.players.name(e.player) .. " has a bite")
end)

u.events.on("core:fish.caught", function(e)
    local species = u.fishing.species(e.fish)
    local best = u.fishing.record(e.player, e.fish)
    if species and best and e.record then u.players.notify(e.player, "Your best so far: " .. best.grams .. " g") end
end)

u.events.on("core:fish.lost", function(e)
    u.log.info("lost: " .. e.reason)
end)

u.events.on("core:fish.reeled", function(e)
    waits[e.player] = nil
    u.log.info("the line is in: " .. e.outcome)
end)

u.events.on("core:fish.speared", function(e)
    if e.landed then u.log.info(e.fish .. " on the spear") end
end)
