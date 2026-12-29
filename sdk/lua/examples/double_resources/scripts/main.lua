local u = utmark
u.events.on("gather.reward", function(e)
    if e.count <= u.mods.setting("limit") then u.inventory.give(e.player, e.item, e.count) end
end)
