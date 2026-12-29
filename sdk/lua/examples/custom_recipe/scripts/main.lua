local u = utmark
u.events.filter("core:craft.completed","recipe","custom_recipe:cordage_from_bark",function()
    u.storage.set("last_craft",u.world.day())
end)
