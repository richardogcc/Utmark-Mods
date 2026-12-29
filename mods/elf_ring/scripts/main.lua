-- The Quiet Ring. Clear nights; who keeps still is given wax, who walks in puts the lights out.
-- The same calls as any other mod: what is different is when it asks, what it watches and what it leaves.
local u = utmark
local RING, WAX = "ring", "core:beeswax"
local DAY_MS = 86400000           -- one world day, in world milliseconds
local looks, turn = 0, 0
local rings = {}                  -- instance: where it is and how many seconds each player kept still

u.time.every(750, function()      -- 25 s
    if u.apparitions.cooldown(RING) ~= 0 then return end
    local here = u.players.list()
    if #here == 0 then return end
    turn = turn % #here + 1
    looks = looks + 1
    local who = u.players.get(here[turn])
    if not who or who.resting then return end
    local air = u.world.air(who.x // 1 | 0, who.z // 1 | 0)
    if not air.night or air.visibility_m < 300 then return end
    if not u.random.chance("ring:" .. u.time.calendar().ms .. ":" .. looks, u.mods.setting("chance")) then return end
    u.apparitions.spawn_near(who.id, RING, 16, 32)
end)

u.events.on("apparition.spawned", function(e) rings[#rings + 1] = { id = e.id, x = e.x, z = e.z, still = {} } end)

-- While a ring is there: who is near and does not move. Each player is looked at once a second, half of them at a
-- time: a full world would not fit in what a script may ask for in one tick.
local half = 0
u.time.every(15, function()
    if #rings == 0 then return end
    local here = u.players.list()
    half = 1 - half
    for i = 1 + half, #here, 2 do
        local p = u.players.get(here[i])
        for k = 1, #rings do
            local r = rings[k]
            if p and not p.moving and (p.x - r.x) ^ 2 + (p.z - r.z) ^ 2 <= 34 ^ 2 then
                r.still[p.id] = (r.still[p.id] or 0) + 1
            end
        end
    end
end)

u.events.on("apparition.approached", function(e)
    u.status.apply(e.player, "elf_ring:unlit")
    u.ui.story(e.player, "broken")
end)

local function give(player)
    if not u.players.get(player) then return end                     -- gone since
    local now = u.time.calendar().ms
    if now < (u.storage.get("next_ms", player) or 0) then return end
    if not u.inventory.give(player, WAX, 2) then return end           -- a full bag: another night
    u.storage.set("next_ms", now + u.mods.setting("gift_days") * DAY_MS, player)
    u.ui.story(player, "gift")
end

-- One player a tick, for the same reason.
local due, first = {}, 1
local function hand()
    local player = due[first]
    if not player then due, first = {}, 1 return end
    first = first + 1
    u.time.after(1, hand)
    give(player)
end

u.events.on("apparition.expired", function(e)
    local left, ring = {}, nil
    for k = 1, #rings do
        if rings[k].id == e.id then ring = rings[k] else left[#left + 1] = rings[k] end
    end
    rings = left
    if not ring or e.reason ~= "timeout" then return end
    local here, enough, waiting = u.players.list(), u.mods.setting("still_s"), #due > 0
    for i = 1, #here do
        if (ring.still[here[i]] or 0) >= enough then due[#due + 1] = here[i] end
    end
    if not waiting and #due > 0 then u.time.after(1, hand) end
end)
