local function reward(player)
    local today = utmark.world.day()
    if utmark.storage.get("last", player) ~= today then
        if utmark.inventory.give(player, "core:stick", 1) then
            utmark.storage.set("last", today, player)
        end
    end
end

utmark.events.on("core:player.joined", function(e)
    reward(e.player)
end)
utmark.events.on("player.day", function(e) reward(e.player) end)
