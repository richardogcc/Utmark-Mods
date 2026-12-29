local u = utmark
if u.mods.context()=="server" then
    local function earn(e)
        local score=u.storage.get("standing",e.player) or 0
        u.storage.patch({standing=score+1,last=u.world.day()},e.player)
    end
    u.events.filter("core:achievement.unlocked","achievement","river_guild:work",earn)
    u.events.on("core:settlement.traded",earn)
    u.events.filter("core:achievement.unlocked","achievement","river_guild:grain",function(e)
        local note=u.quests.entry(e.player,"river_guild:grain")
        if note and note.done then u.storage.set("learned_at",note.at_ms,e.player) end
    end)
    u.events.on("commands.run",function(e)
        if e.name=="trail" then
            if e.value~=1 and e.value~=2 then return end
            u.storage.set("trail",e.value,e.player)
        end
        u.commands.reply("★ "..(u.storage.get("standing",e.player) or 0))
    end)
    u.events.on("storage.migrate",function(e)
        if e.scope~="world" then u.storage.set("visits",1,e.scope) end
    end)
else
    local function text(k) return u.localization.text("river_guild:"..k) end
    local function show()
        local choice=u.storage.get("way")
        u.ui.table(text("title"),{{text("supplies.name"),text("supplies.info")},
            {text("work.name"),text("work.info")},{text("choose"),text(choice or "title")}})
        if not choice then u.dialogue.offer(text("choose"),"trail",{
            {label=text("wood"),value=1},{label=text("bank"),value=2}}) end
    end
    u.events.on("world.start",show)
    u.events.on("localization.changed",show)
    u.events.on("ui.choice",function(e)
        if not u.dialogue.submit("trail") then return end
        u.storage.set("way",e.index==1 and "wood" or "bank")
        u.audio.play("knock",40)
        show()
    end)
    u.events.on("player.moved",function()
        local p=u.players.local_view()
        u.map.mark("trail",text(u.storage.get("way") or "title"),p.x,p.z,3600)
    end)
end
