-- What to store, when, and how to move it to a new form. Revision 2 of its data.
local u = utmark
local days = 0
local timer = 0

u.events.on("mod.load", function() u.log.info("API " .. u.mods.api()) end)
u.events.on("mod.init", function() days = 0 end)

-- Revision 1 kept one key for each day. Revision 2 keeps a single number.
u.events.on("storage.migrate", function(e)
    if e.from ~= 1 then return end
    local keys = u.storage.keys(e.scope)
    local seen = 0
    for i = 1, #keys do
        if keys[i] ~= "days" then
            u.storage.remove(keys[i], e.scope)
            seen = seen + 1
        end
    end
    u.storage.set("days", seen, e.scope)
end)

u.events.on("world.load", function() u.log.info("a world that goes on") end)
u.events.on("world.start", function()
    days = u.storage.get("days") or 0
    -- Ask before leaning on something that an older game or a missing permission does not give.
    if not u.mods.supports("storage.patch") then return end
    timer = u.time.every(18000, function()
        if u.mods.budget().calls_left > 0 then u.storage.set("minutes", u.time.tick() // 1800) end
    end)
end)

local watch
watch = u.events.on("world.day", function()
    days = days + 1
    u.storage.set("days", days)
    if days < 100 then return end
    -- Enough: stop listening and stop the timer.
    u.events.off(watch)
    u.time.cancel(timer)
end)

-- From here on nothing can be stored. That is why each change was written when it happened.
u.events.on("world.save", function() u.log.info("saving day " .. days) end)
u.events.on("session.end", function() u.log.info("the session ends") end)
u.events.on("mod.unload", function() u.log.info("bye") end)
