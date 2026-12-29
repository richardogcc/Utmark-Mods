local u = utmark
-- For the first 900 simulation ticks of a new day, gather an extra stick.
local festival = false
u.events.on("world.day", function()
    festival = true
    u.time.after(u.mods.setting("duration"), function() festival = false end)
end)
u.events.on("gather.reward", function(e)
    if festival then u.inventory.give(e.player, "core:stick", 1) end
end)
