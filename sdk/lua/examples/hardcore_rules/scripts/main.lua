local u = utmark
u.events.on("gather.before_bonus", function()
    if u.mods.setting("no_bonus") then u.events.cancel() end
end, 10)
u.events.on("player.respawn", function(e)
    local air = u.weather.player(e.player)
    if air and u.mods.setting("cold") and air.temperature < 5 then u.status.apply(e.player, "core:chilled") end
end)
