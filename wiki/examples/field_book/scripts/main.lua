-- Follows beds, barrels and racks, and gives a handful of seed with a good harvest.
local u = utmark

u.events.on("core:producer.put_in", function(e)
    local work = u.farming.definition(e.recipe)
    if not work then return end
    -- minutes are minutes of the world. A world day of 1440 lasts 40 minutes of play.
    u.log.info(e.recipe .. " needs " .. work.minutes // 60 .. " hours of the world")
end)

local seeds = {"core:carrot_seed", "core:onion_seed", "core:turnip_seed"}
u.events.on("core:producer.taken", function(e)
    local work = u.farming.definition(e.recipe)
    if not work or work.piece ~= "core:garden_plot" then return end
    local bag = u.inventory.summary(e.player)
    if not bag or bag.free == 0 then return end
    -- The order depends only on the key, so the same harvest always brings the same seed.
    local order = u.random.shuffle("seed:" .. e.piece .. ":" .. u.world.day(), seeds)
    u.inventory.give(e.player, order[1], e.batches > 4 and 4 or e.batches)
end)
