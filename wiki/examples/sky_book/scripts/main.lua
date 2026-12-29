-- Looks at the sky and at the land, and warns whoever is out in the open.
local u = utmark

-- The sky of the game changes little by little and raises no event, so a script looks at it now and then.
local warned = {}
u.time.every(900, function()
    local people = u.players.list()
    for i = 1, #people do
        local who = u.players.get(people[i])
        local sky = u.weather.player(people[i])
        if who and sky and sky.storm > 0.5 and not warned[people[i]] then
            local land = u.world.at(who.x // 1 | 0, who.z // 1 | 0)
            -- exposure goes from -1 in a hollow to 1 on an open crest.
            if land.exposure > 0.4 then
                warned[people[i]] = true
                u.players.notify(people[i], "A storm, and you stand on a crest")
            end
        elseif sky and sky.storm < 0.2 then
            warned[people[i]] = nil
        end
    end
end)

-- This one comes only when somebody orders the weather from the administration panel or a command.
u.events.on("core:weather.changed", function(e)
    if e.kind ~= e.from then u.log.info(e.from .. " turns to " .. e.kind .. " in " .. e.ramp_s .. " s") end
end)

u.events.on("core:region.entered", function(e)
    local who = u.players.get(e.player)
    if not who then return end
    local sky = u.weather.at(who.x // 1 | 0, who.z // 1 | 0)
    u.log.info(e.region .. ": " .. (sky.temperature // 1 | 0) .. " degrees")
end)

u.events.on("world.dawn", function()
    -- 0 to 1000 at the middle of the world.
    if u.weather.rain() > 500 then u.log.info("a wet dawn") end
end)
u.events.on("world.night", function()
    local now = u.time.calendar()
    u.log.info("night of day " .. now.day .. " of year " .. now.year)
end)
u.events.on("world.season", function(e) u.log.info(e.season .. " begins") end)

-- Sleeping makes the clock of the world jump. Plans made with world time have to be looked at again.
u.events.on("core:time.jumped", function(e)
    u.log.info((e.to_ms - e.from_ms) // 60000 .. " minutes went by at once")
end)
