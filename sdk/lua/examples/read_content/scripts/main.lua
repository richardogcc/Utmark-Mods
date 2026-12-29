local u = utmark
local c = u.content
-- The food record, the item it feeds from, and everything else that names that item.
u.events.on("commands.run", function(e)
    if e.name ~= "meat" then return end
    local food = c.get("core:food", "core:food.raw_meat")
    local whole = c.resolve("core:item", food.item)
    local uses = c.referenced_by("core:item", food.item)
    u.commands.reply(food.item .. ": satiety " .. food.satiety .. ", effect " .. food.effect .. ", weighs " ..
        whole.item.weight_g .. " g, named by " .. uses.total .. " records")
end)
