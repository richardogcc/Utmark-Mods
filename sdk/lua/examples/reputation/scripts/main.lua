local u = utmark
u.events.on("core:settlement.traded",function(e)
    u.storage.set("standing",(u.storage.get("standing",e.player) or 0)+1,e.player)
end)
u.events.on("commands.run",function(e)
    u.commands.reply("★ "..(u.storage.get("standing",e.player) or 0))
end)
