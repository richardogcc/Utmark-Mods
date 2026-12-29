local u = utmark
if u.mods.context()=="server" then
    u.events.on("recipes.timing",function(e)
        local air = u.weather.player(e.player)
        if air and air.rain > 0.3 then u.recipes.duration(125) end
    end)
    u.events.filter("core:craft.completed","recipe","custom_tool:adze",function(e)
        u.storage.set("made",u.world.day(),e.player)
    end)
end
