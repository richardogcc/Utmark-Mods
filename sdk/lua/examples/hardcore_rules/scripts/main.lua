utmark.events.on("gather.before_bonus", function()
    if utmark.mods.setting("no_bonus") then utmark.events.cancel() end
end, 10)
utmark.events.on("player.respawn", function(e)
    if utmark.mods.setting("cold") then utmark.status.apply(e.player, "core:chilled") end
end)
