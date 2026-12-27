local function winter(e)
    if utmark.world.season() == "core:season.vetr" then
        utmark.status.apply(e.player, "core:chilled")
    end
end
utmark.events.on("core:player.joined", winter)
utmark.events.on("player.day", winter)
