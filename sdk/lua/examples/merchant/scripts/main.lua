-- Optional follow-up barter, only after an accepted settlement trade.
utmark.events.on("core:settlement.traded", function(e)
    if utmark.mods.setting("exchange") then
        utmark.economy.exchange(e.player, "core:bark", "core:cordage")
    end
end)
