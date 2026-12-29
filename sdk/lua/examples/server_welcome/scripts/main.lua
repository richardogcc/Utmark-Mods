local u = utmark
u.events.on("core:player.joined", function(e)
    u.ui.notify(u.mods.setting("greeting") .. " " .. u.players.name(e.player))
end)
