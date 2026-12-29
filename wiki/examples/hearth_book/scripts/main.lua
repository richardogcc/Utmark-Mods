-- A warm meal eaten by a fire leaves a comfort of its own, and strong drink takes it away.
local u = utmark
local fires = {}

u.events.on("core:cook.started", function(e)
    u.log.info(e.dish .. " is on fire " .. e.piece .. ", place " .. e.place)
end)

u.events.on("core:cook.taken", function(e)
    -- Remember for a minute of play that this player has just been at a fire.
    fires[e.player] = u.time.tick() + 1800
end)

u.events.on("core:item.consumed", function(e)
    if e.item == "core:mead" or e.item == "core:ale" then
        -- Only effects of this pack can be taken away.
        u.status.remove(e.player, "hearth_book:comfort")
    elseif e.satiety > 0 and fires[e.player] and u.time.tick() < fires[e.player] then
        u.status.apply(e.player, "hearth_book:comfort")
    end
end)

u.events.on("core:effect.applied", function(e)
    if e.effect == "hearth_book:comfort" then u.log.info("comfort for " .. e.remaining_ms // 1000 .. " s") end
end)

u.events.on("core:effect.ended", function(e)
    if e.effect ~= "hearth_book:comfort" then return end
    local left = u.status.list(e.player) or {}
    u.log.info("comfort is over, " .. #left .. " effects left")
end)
