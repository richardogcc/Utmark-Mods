utmark.events.on("core:player.joined", function(e)
    utmark.ui.notify("Welcome " .. utmark.players.name(e.player))
end)
