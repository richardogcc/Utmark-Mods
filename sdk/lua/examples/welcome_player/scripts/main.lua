local u = utmark
u.events.once("core:player.joined",function(e) u.ui.notify(u.localization.text("welcome_player:hello",{name=u.players.name(e.player)})) end)
