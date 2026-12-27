utmark.events.on("gather.reward", function(e)
    if e.count <= 16 then utmark.inventory.give(e.player, e.item, e.count) end
end)
