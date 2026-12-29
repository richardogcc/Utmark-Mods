-- Follows food, water, warmth and rest, and warns before it is too late.
local u = utmark

-- These events come when a value crosses a step of 10 %. 100000 is full.
local function low(e, text)
    if e.after < e.before and e.after <= 30000 then u.players.notify(e.player, text) end
end
u.events.on("player.hunger", function(e) low(e, "Your stomach is empty") end)
u.events.on("player.thirst", function(e) low(e, "Your mouth is dry") end)
u.events.on("player.warmth", function(e) low(e, "The cold is getting into your bones") end)

u.events.on("core:clothing.changed", function(e)
    local worn = u.survival.clothing(e.player)
    if worn then u.log.info(e.slot .. ": the clothes now give " .. worn.insulation_mc // 1000 .. " degrees") end
end)

u.events.on("core:item.consumed", function(e)
    -- A sip of mead heals a little more than usual here. Never more than 5000 units at a time.
    if e.item == "core:mead" and (u.players.health(e.player) or 100000) < 50000 then u.players.heal(e.player, 3000) end
end)

u.events.on("core:water.drunk", function(e)
    u.log.info(e.sips .. " sips" .. (e.well and " from a well" or ""))
end)
u.events.on("core:flask.filled", function(e)
    u.log.info("the flask holds " .. e.sips .. " sips")
end)

u.events.on("player.damage", function(e)
    if e.before - e.after >= 20000 then u.log.info(u.players.name(e.player) .. " took a hard blow") end
end)
u.events.on("player.heal", function(e)
    if e.after == 100000 then u.log.info(u.players.name(e.player) .. " is well again") end
end)

u.events.on("core:player.died", function(e)
    u.log.info(u.players.name(e.player) .. " fell: " .. e.cause)
end)

u.events.on("core:bed.claimed", function(e)
    u.players.notify(e.player, "You will wake up here")
end)
u.events.on("core:bed.slept", function(e)
    local body = u.survival.get(e.player)
    if body and body.wetness > 30000 then u.players.notify(e.player, "You lie down in wet clothes") end
end)
u.events.on("core:bed.morning", function(e)
    u.log.info(e.sleepers .. " slept, " .. e.skipped_ms // 60000 .. " minutes went by")
end)
