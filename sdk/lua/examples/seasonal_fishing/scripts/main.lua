utmark.events.on("core:fish.caught", function(e)
    if utmark.world.season() == "core:season.sumar" and utmark.weather.rain() > 200 then
        utmark.inventory.give(e.player, e.fish, 1)
    end
end)
