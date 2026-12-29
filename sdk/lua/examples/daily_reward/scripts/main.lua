local u = utmark
local function reward(player)
    local today = utmark.world.day()
    if utmark.storage.get("last", player) ~= today then
        if utmark.inventory.give(player, "core:stick", u.mods.setting("sticks")) then
            u.storage.set("last", today, player)
            u.players.notify(player,"+" .. u.mods.setting("sticks") .. " core:stick")
        end
    end
end

utmark.events.on("core:player.joined", function(e)
    reward(e.player)
end)
utmark.events.on("player.day", function(e) reward(e.player) end)
