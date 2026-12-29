local u = utmark
if u.mods.context()=="server" then
    u.events.filter("core:craft.completed","recipe","custom_object:adze",function(e)
        u.storage.set("made",u.world.day(),e.player)
    end)
else
    u.events.on("world.start",function()
        if u.models.has("adze") then u.ui.indicator(u.localization.text("custom_object:title")) end
    end)
end
