-- Reads the nearest settlement and adds a small bargain of its own to each deal.
local u = utmark

u.events.on("core:settlement.traded", function(e)
    -- One unit for one, in the bag of whoever is trading and only at this moment. The game saves both sides together.
    if e.got == "core:salt" then u.economy.exchange(e.player, "core:bark", "core:cordage") end

    local market = u.economy.market(e.player)
    if market then
        u.log.info(market.stock .. " lots of " .. market.item .. ", " .. market.silver .. " silver left")
    end
    local salt = u.economy.ware("core:ware.salt")
    if salt and salt.silver then u.log.info("salt is worth " .. salt.silver .. " of silver") end
end)

u.events.on("core:settlement.errand_done", function(e)
    local yard = u.settlements.nearby(e.player)
    if not yard then return end
    if yard.standing >= 10 then u.players.notify(e.player, "They think well of you here") end
    if yard.store_food < 20 then u.players.notify(e.player, "Their larder is nearly empty") end
end)

u.events.on("core:promise.changed", function(e)
    u.log.info(e.promise .. " is now " .. e.step)
    local people = u.npcs.nearby(e.player) or {}
    for i = 1, #people do u.log.info(people[i].who .. " is here") end
end)
