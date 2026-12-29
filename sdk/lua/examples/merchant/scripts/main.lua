local u = utmark
u.events.on("core:settlement.traded", function(e)
    if u.mods.setting("exchange") then
        u.inventory.swap(e.player, {{item="core:bark",count=1}}, {{item="core:cordage",count=1}})
    end
end)
