-- A command that looks at the place, the sky, the bag and what is near.
local u = utmark

-- Coordinates arrive with decimals, and world.at wants whole metres.
local function whole(n) return n // 1 | 0 end

u.events.filter("commands.run", "name", "where", function(e)
    local me = u.players.get(e.player)
    if not me then return end
    local x, z = whole(me.x), whole(me.z)

    local land = u.world.at(x, z)
    local air = u.world.air(x, z)
    local text = land.biome .. ", " .. whole(land.height) .. " m high, you can see " .. whole(air.visibility_m) .. " m"

    local bag = u.inventory.summary(e.player)
    if bag then text = text .. ". " .. bag.free .. " places free" end

    local near = u.entities.nearby(e.player, "animal", 24) or {}
    if #near > 0 then text = text .. ". " .. #near .. " animals close by" end

    u.commands.reply(text)
end)
