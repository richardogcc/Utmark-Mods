local u = utmark
u.events.on("fish.before_bite", function(e)
    u.fishing.window(e.player, u.mods.setting("extra_ticks"))
end)
