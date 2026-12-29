local u = utmark
if u.mods.context()=="client" then
    local function draw()
        local n = u.storage.get("legs") or 0
        u.ui.panel(u.localization.text("player_statistics:title"), {u.localization.plural("player_statistics:leg",n)})
    end
    u.events.on("world.start",draw)
    u.events.on("localization.changed",draw)
    u.events.on("player.moved",function()
        u.storage.set("legs",(u.storage.get("legs") or 0)+1)
        draw()
    end)
else
    u.events.on("commands.run", function(e)
        u.commands.reply((u.storage.get("grams", e.player) or 0) .. " g")
    end)
    u.events.on("core:fish.caught", function(e)
        u.storage.set("grams", (u.storage.get("grams", e.player) or 0) + e.grams, e.player)
    end)
end
