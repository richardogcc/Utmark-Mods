-- Greets who arrives, says goodbye to who leaves, and shares the head count with other mods.
local u = utmark
local here = 0

local function count()
    here = #(u.players.list() or {})
    u.mods.publish("people_v1", here)
end

u.events.on("core:player.spawned", function(e)
    -- The number of a player lasts one session. The handle is the same every time they come back to this world.
    local handle = u.players.handle(e.player)
    if handle then u.log.info("handle " .. handle) end
    count()
    u.players.notify(e.player, "There are " .. here .. " of you today")
end)
u.events.on("player.leaving", function(e)
    u.log.info(u.players.name(e.player) .. " is about to leave")
end)
u.events.on("core:player.left", count)
u.events.on("player.renamed", function(e) u.log.info("now called " .. e.name) end)
