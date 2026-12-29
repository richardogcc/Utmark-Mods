-- Calls a figure by hand and follows its whole life. Good for trying a model before writing its conditions.
local u = utmark

u.events.on("commands.run", function(e)
    if e.name == "away" then
        local mine = u.apparitions.list()
        for i = 1, #mine do
            -- fade lets it leave with its own movement. dismiss takes it out at once.
            if mine[i].state == "active" then u.apparitions.fade(mine[i].id) else u.apparitions.dismiss(mine[i].id) end
        end
        u.commands.reply(#mine .. " sent away")
        return
    end
    local who = u.players.get(e.player)
    if not who then return end
    -- Whole metres. x // 1 | 0 takes the decimals off.
    local id = u.apparitions.spawn("visitor", (who.x + 12) // 1 | 0, who.z // 1 | 0, e.player)
    u.commands.reply(id and "Look around you" or "Not here")
end)

u.events.on("apparition.visible", function(e)
    local figure = u.apparitions.get(e.id)
    if figure then u.log.info(e.name .. " was seen after " .. figure.age_s .. " s") end
end)
u.events.on("apparition.fading", function(e)
    u.log.info(e.name .. " leaves: " .. e.reason)
end)
u.events.on("apparition.rejected", function(e)
    -- unknown, player, cooldown, limit, no_place or busy
    u.log.info(e.name .. " did not come: " .. e.reason)
end)
