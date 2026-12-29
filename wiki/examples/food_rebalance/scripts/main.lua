local u = utmark
local c = u.content
-- The changes are data (data/patches.json). The script reads what the game did with them.
local ids = { "core:food.raw_meat", "core:food.cooked_meat", "core:food.berries" }
u.events.on("commands.run", function(e)
    if e.name ~= "foods" then return end
    local line = ""
    for i = 1, #ids do
        local was, is = c.original("core:food", ids[i]), c.get("core:food", ids[i])
        line = line .. is.item .. " " .. was.satiety .. " to " .. is.satiety .. " "
    end
    u.commands.reply(line .. "conflicts " .. c.conflicts().total)
end)
