utmark.events.on("world.start", function()
    local route = utmark.mods.setting("route")
    if route == "south_shelf" and not utmark.marine.start_migration("escort", route) then
        utmark.log.info("shelf_watch:escort " .. route)
    end
end)
