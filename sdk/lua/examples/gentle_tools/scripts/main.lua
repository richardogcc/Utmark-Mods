local u = utmark
local c = u.content
-- Every axe of the session, the game's and those of other mods, found by tag. No list of ids.
local axes, count = {}, 0
local cursor
repeat
    local page = c.find("core:item", { where = { tags = { has = "axe" } }, limit = 64, cursor = cursor })
    for i = 1, #page.rows do axes[page.rows[i].id] = true count = count + 1 end
    cursor = page.next
until not cursor
-- A use costs half: the game turns half a use into one use every second time, on average.
u.events.on("item.modify_durability_loss", function(e)
    if axes[e.item] then u.modify.scale(50) end
end)
u.events.on("commands.run", function(e)
    if e.name ~= "tools" then return end
    local axe = c.get("core:item", "core:stone_axe")
    u.commands.reply("axes " .. count .. ", stone axe " .. c.original("core:item", "core:stone_axe").durability .. " to " .. axe.durability)
end)
