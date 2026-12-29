-- A tool of its own that wears a little more with stone, and is mended with wax while working at anything else.
local u = utmark
local HOOK = "tool_care:hook"

-- The place of the first hook that the player carries, counted from 1.
local function find(player)
    local bag = u.inventory.summary(player)
    if not bag then return nil end
    for i = 1, bag.slots do
        local slot = u.inventory.slot(player, i)
        if slot and slot.item == HOOK then return i, slot end
    end
    return nil
end

u.events.on("gather.reward", function(e)
    if e.item ~= "core:stone" then return end
    local place = find(e.player)
    if place then u.inventory.wear(e.player, place, 1) end
end)

u.events.on("core:craft.completed", function(e)
    local place, slot = find(e.player)
    if not place or slot.wear < 10 then return end
    -- inventory.remove only takes goods of this pack: the wax is one of them.
    if u.inventory.remove(e.player, "tool_care:wax", 1) then u.inventory.mend(e.player, place, 10) end
end)

-- Comes whenever anything in the bag changes. The bag can be read here, but not changed.
u.events.on("core:inventory.changed", function(e)
    local bag = u.inventory.summary(e.player)
    if bag and bag.weight_g * 10 > bag.max_g * 9 then u.players.notify(e.player, "You are nearly at your limit") end
end)

u.events.on("core:item.dropped", function(e)
    u.log.info(e.count .. " on the ground, in pile " .. e.pile)
end)
