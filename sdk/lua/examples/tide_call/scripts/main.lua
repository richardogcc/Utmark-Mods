local u = utmark

if u.mods.setting("first") then
    u.events.once("core:player.joined", function(e)
        local id = e.player
        u.time.after(180, function() u.marine.spawn_group("guests", id) end)
    end)
end

u.events.on("commands.run", function(e)
    local ok
    if e.name == "visit" then
        ok = u.marine.spawn_group("guests", e.player)
    elseif e.name == "end" then
        ok = u.marine.dismiss("guests")
    else
        return
    end
    u.commands.reply(ok and "OK" or "No")
end)
