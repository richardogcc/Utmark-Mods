local u = utmark
local c = u.content
-- The records are data (data/records.json). The script only shows that the game holds them together.
u.events.on("commands.run", function(e)
    if e.name ~= "stew" then return end
    local whole = c.resolve("core:item", "hearty_stew:stew")
    local made = c.referenced_by("core:item", "hearty_stew:stew", { kind = "core:recipe" })
    u.commands.reply("satiety " .. whole.food.satiety .. ", effect " .. whole.food.effect .. ", recipes " .. made.total ..
        ", from " .. c.origin("core:item", "hearty_stew:stew").pack)
end)
