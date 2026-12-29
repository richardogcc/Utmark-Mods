-- Greets whoever arrives and counts what each one makes today.
local u = utmark

-- State: a table that lives as long as the session.
local made = {}

local function greet(player)
    local name = u.players.name(player)
    u.players.notify(player, "Good day, " .. name .. ". Mind the ice.")
end

u.events.on("core:player.spawned", function(e)
    made[e.player] = 0
    greet(e.player)
end)

u.events.on("core:craft.completed", function(e)
    local count = (made[e.player] or 0) + 1
    made[e.player] = count
    if count % 5 == 0 then
        u.players.notify(e.player, count .. " things made today")
    end
end)

u.events.on("core:player.left", function(e)
    made[e.player] = nil
end)
