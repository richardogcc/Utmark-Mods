-- Counts the kept animals around a player and notes what each one is tended for.
local u = utmark

u.events.on("commands.run", function(e)
    local kept, wild = 0, 0
    local near = u.entities.nearby(e.player, "animal", 24) or {}
    for i = 1, #near do
        if near[i].tended then kept = kept + 1 else wild = wild + 1 end
    end
    u.commands.reply(kept .. " kept, " .. wild .. " wild")
end)

u.events.on("core:livestock.tended", function(e)
    local animal = u.entities.get(e.player, "animal", e.animal)
    local species = u.animals.species(e.species)
    if not animal or not species then return end
    u.log.info(e.did .. ": " .. e.species .. ", health " .. animal.health .. " of " .. species.health)
end)
