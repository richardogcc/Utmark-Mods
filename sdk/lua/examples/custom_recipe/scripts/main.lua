utmark.events.on("core:craft.completed", function(e)
    if e.recipe == "custom_recipe:cordage_from_bark" then
        utmark.storage.set("last_craft", utmark.world.day())
    end
end)
