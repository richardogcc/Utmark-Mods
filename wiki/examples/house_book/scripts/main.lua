-- Reads the buildings around a player and looks after a gate of its own.
local u = utmark

u.events.on("commands.run", function(e)
    if e.name == "open" or e.name == "close" then
        -- Only hinged pieces of this pack move. Those of the game and of other mods are refused.
        local done = u.entities.hinge(e.player, e.value, e.name == "open")
        u.commands.reply(done and "Done" or "That gate does not answer")
        return
    end
    local worst
    local near = u.entities.nearby(e.player, "building", 24) or {}
    for i = 1, #near do
        if not worst or near[i].health_percent < worst.health_percent then worst = near[i] end
    end
    if worst then
        u.commands.reply("Most worn: " .. worst.piece .. " number " .. worst.id .. ", at " .. worst.health_percent .. " %")
    else
        u.commands.reply("Nothing is built here")
    end
end)

u.events.on("core:build.removed", function(e)
    local piece = u.buildings.definition(e.piece)
    if piece and piece.cost then u.log.info(e.piece .. " was made of " .. #piece.cost .. " materials") end
end)

u.events.on("core:build.repaired", function(e)
    local piece = u.entities.get(e.issuer, "building", e.id)
    if piece then u.log.info(piece.piece .. " stands at " .. piece.health_percent .. " %") end
end)

u.events.on("core:build.hinge_changed", function(e)
    u.log.info("piece " .. e.id .. (e.open and " is open" or " is shut"))
end)

u.events.on("core:build.fueled", function(e)
    -- Fires burn at the pace of play: 1000 ms are one second at the table.
    u.log.info("fire " .. e.id .. " has fuel for " .. e.fuel_ms // 60000 .. " minutes")
end)
