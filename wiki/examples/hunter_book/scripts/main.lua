-- Keeps the tally of each hunter and tells what their armour is worth.
local u = utmark

u.events.on("core:combat.struck", function(e)
    if e.out_of_reach or not e.killed then return end
    local tally = u.storage.get("tally", e.player) or {}
    tally[e.species] = (tally[e.species] or 0) + 1
    u.storage.set("tally", tally, e.player)
end)

-- Whoever wounded an animal that somebody else finished also has a part in it.
u.events.on("core:combat.assisted", function(e)
    u.players.notify(e.player, "The hunt was yours too")
end)

u.events.on("core:combat.equipped", function(e)
    if e.item == "" then return end
    local weapon = u.combat.weapon(e.player)
    if weapon then u.log.info(e.item .. ": reach " .. weapon.reach_mm .. " mm, " .. weapon.cooldown .. " ticks") end
end)

u.events.on("core:fauna.bit", function(e)
    -- Only does the sum. Nobody is hurt by asking.
    local armour = u.combat.protection(e.player, 10000)
    if armour then u.log.info("armour stops " .. armour.percent .. " %, the shield stopped " .. e.blocked) end
end)

u.events.on("core:fauna.butchered", function(e)
    local species = u.animals.species(e.species)
    if species and species.yields then u.log.info(e.species .. " yields " .. #species.yields .. " kinds of goods") end
end)

u.events.on("core:arrow.taken", function(e)
    u.log.info(u.players.name(e.player) .. " took an arrow back")
end)
