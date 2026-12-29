-- Counts the nights that each player lives through. The count is kept with their character.
local u = utmark

local function count_night()
    local here = u.players.list()
    for i = 1, #here do
        local nights = (u.storage.get("nights", here[i]) or 0) + 1
        u.storage.set("nights", nights, here[i])
        u.players.notify(here[i], "Night " .. nights .. ". Look after the fire.")
    end
end

local pending = 0

u.events.on("world.night", function()
    -- 30 ticks are one second: this waits ten.
    pending = u.time.after(300, count_night)
end)

u.events.on("world.dawn", function()
    -- Somebody may have slept the night away before the ten seconds were over.
    u.time.cancel(pending)
end)

local minutes = 0
u.time.every(1800, function()
    minutes = minutes + 1
    if minutes % 30 == 0 then u.log.info(minutes .. " minutes of play") end
end)
