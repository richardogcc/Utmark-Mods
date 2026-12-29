local u = utmark
u.events.on("core:producer.taken",function()
    u.storage.set("last_harvest_day",u.world.day())
end)
