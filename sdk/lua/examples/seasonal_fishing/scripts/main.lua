local u = utmark
u.events.on("core:fish.caught", function(e)
    local local_weather = u.weather.player(e.player)
    if local_weather and local_weather.rain > 0.2 and u.world.season() == "core:season.sumar" then
        u.inventory.give(e.player, e.fish, 1)
    end
end)
