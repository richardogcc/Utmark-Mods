-- Listens to another mod, and works just as well without it.
local u = utmark

u.events.on("world.start", function()
    if not u.mods.channel("town_crier:people_v1") then
        u.log.info("no crier in this world")
        return
    end
    u.log.info("crier " .. (u.mods.version("town_crier") or "unknown"))
    local others = u.mods.list()
    for i = 1, #others do
        if not others[i].active then u.log.info(others[i].id .. " has stopped") end
    end
    u.log.info(#u.mods.dependencies() .. " requirements")
end)

u.events.on("mods.message", function(e)
    if e.channel == "town_crier:people_v1" then u.log.info(e.value .. " people in the world") end
end)
