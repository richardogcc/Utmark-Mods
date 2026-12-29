local u = utmark
local function check(e)
    local weather = u.weather.player(e.player)
    if weather and weather.temperature < 0 and u.world.season() == "core:season.vetr" then
        u.status.apply(e.player, "core:chilled")
    end
end
u.events.on("core:player.joined", check)
u.events.on("player.day", check)
