-- For the first 900 simulation ticks of a new day, gather an extra stick.
local festival = false
utmark.events.on("world.day", function()
    festival = true
    utmark.time.after(900, function() festival = false end)
end)
utmark.events.on("gather.reward", function(e)
    if festival then utmark.inventory.give(e.player, "core:stick", 1) end
end)
