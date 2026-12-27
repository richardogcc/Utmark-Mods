-- Land three fish. Retry the reward on the next catch if the bag is full.
utmark.events.on("core:fish.caught", function(e)
    local n = utmark.storage.get("fish", e.player) or 0
    if n < 3 then
        n = n + 1
        if n == 3 and not utmark.inventory.give(e.player, "core:hacksilver", 1) then return end
        utmark.storage.set("fish", n, e.player)
    end
end)
