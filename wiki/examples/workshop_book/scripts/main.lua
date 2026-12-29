-- Follows a player at the bench and tells them what is missing for the next axe.
local u = utmark

-- What a recipe asks for, in one line. The list of inputs comes from the record, so a change of the game is followed.
local function needs(player, id)
    local recipe = u.recipes.definition(id)
    if not recipe then return "" end
    local text = ""
    for i = 1, #recipe.inputs do
        local input = recipe.inputs[i]
        local have = u.inventory.count(player, input.item)
        if have < input.count then text = text .. " " .. (input.count - have) .. " " .. input.item end
    end
    return text
end

u.events.on("core:craft.started", function(e)
    u.log.info(e.recipe .. " takes " .. e.ticks // 30 .. " s")
end)

u.events.on("core:craft.cancelled", function(e)
    u.log.info(u.players.name(e.player) .. " left " .. e.recipe)
end)

u.events.on("world.start", function()
    -- Another mod may have brought it. Ask before naming it: an unknown id stops the script in other functions.
    if u.items.exists("tool_care:hook") then u.log.info("hooks can be made in this world") end
end)

-- The work is done but there is no room for it. The game tries again each tick, so one notice is enough.
local told = {}
u.events.on("core:craft.blocked", function(e)
    if told[e.job] then return end
    told[e.job] = true
    u.players.notify(e.player, "Make room in your bag: the work is ready")
end)

u.events.on("core:craft.completed", function(e)
    if u.recipes.available(e.player, "core:stone_axe") then
        u.players.notify(e.player, "You have what a stone axe takes")
        return
    end
    local missing = needs(e.player, "core:stone_axe")
    if missing ~= "" then u.log.info("a stone axe still needs" .. missing) end
end)

u.events.on("core:item.repaired", function(e)
    local item = u.items.definition(e.item)
    if item and item.durability then u.log.info(e.item .. " is good for " .. item.durability .. " uses again") end
end)
