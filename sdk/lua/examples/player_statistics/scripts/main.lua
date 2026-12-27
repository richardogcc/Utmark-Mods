utmark.events.on("core:fish.caught", function(e)
    local total = utmark.storage.get("grams", e.player) or 0
    utmark.storage.set("grams", total + e.grams, e.player)
end)
