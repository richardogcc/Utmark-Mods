-- Odin Among the Mist. The script only asks: the host finds the place, moves the figure, tells who saw it and
-- keeps the wait. What a player gets is decided here, on the host, never by what a client says it drew.
local u = utmark
local FIGURE = "odin_mist:wanderer"
local DAY_MS = 86400000           -- one world day, in world milliseconds
local LOOK_EVERY = 600            -- ticks between two looks: 20 s
local demo = u.mods.setting("demo")

local turn, looks = 0, 0          -- whose turn it is, and how many times the script has looked
local meetings = {}               -- instance: where it stands and who saw it. It ends with the session, as the figure does

-- Night, or fog that hides the far trees. Thick fog also decides how far off it can stand and still be seen.
local function fits(air) return demo or air.night or air.visibility_m <= u.mods.setting("fog_m") end

local function whole(x) return x // 1 | 0 end
local function least(a, b) return a < b and a or b end

local function look()
    if u.apparitions.cooldown(FIGURE) ~= 0 then return end
    local here = u.players.list()
    if #here == 0 then return end
    turn = turn % #here + 1
    looks = looks + 1
    local who = u.players.get(here[turn])
    if not who or who.resting then return end
    local air = u.world.air(whole(who.x), whole(who.z))
    if not fits(air) then return end
    if not demo and not u.random.chance("look:" .. u.time.calendar().ms .. ":" .. looks, u.mods.setting("chance")) then return end
    -- Never farther than the fog lets a tall shape be made out.
    local far = least(u.mods.setting("far_m"), whole(air.visibility_m * 0.8))
    if far < 18 then far = 18 end
    local near = least(u.mods.setting("near_m"), far - 4)
    u.apparitions.spawn_near(who.id, FIGURE, near, far)     -- a refusal only means: not here, not now
end
u.time.every(demo and 150 or LOOK_EVERY, look)

u.events.on("apparition.spawned", function(e)
    meetings[e.id] = { x = e.x, z = e.z, seen = {} }
end)

u.events.on("apparition.visible", function(e)
    local m = meetings[e.id]
    if not m then return end
    for i = 1, #m.seen do if m.seen[i] == e.player then return end end
    m.seen[#m.seen + 1] = e.player
end)

-- One gift for a player every so many days, whoever else is there. The wait is written before the gift is given.
local function leave(player, gift)
    local now = u.time.calendar().ms
    if now < (u.storage.get("next_ms", player) or 0) then
        u.ui.story(player, "odin_mist:again")
        return
    end
    u.storage.patch({ next_ms = now + u.mods.setting("gift_days") * DAY_MS, met = (u.storage.get("met", player) or 0) + 1, last = gift }, player)
    u.status.apply(player, "odin_mist:" .. gift)
    u.ui.story(player, "odin_mist:" .. gift)
end

-- What is owed is handed out one player a tick: a full world would not fit in what a script may ask for in one.
local due, first = {}, 1
local function hand()
    local g = due[first]
    if not g then due, first = {}, 1 return end
    first = first + 1
    u.time.after(1, hand)
    local p = u.players.get(g.player)                       -- nil once they have left the world
    if p and (g.gift == "wager" or (p.x - g.x) ^ 2 + (p.z - g.z) ^ 2 <= 110 ^ 2) then leave(g.player, g.gift) end
end
local function owe(player, gift, m)
    due[#due + 1] = { player = player, gift = gift, x = m.x, z = m.z }
    if #due == 1 then u.time.after(1, hand) end
end

-- Walked up to: the ravens' wager for whoever dared; the others who saw it get his counsel.
u.events.on("apparition.approached", function(e)
    local m = meetings[e.id]
    if m then m.bold = e.player end
end)

u.events.on("apparition.expired", function(e)
    local m = meetings[e.id]
    meetings[e.id] = nil
    if not m or (e.reason ~= "timeout" and e.reason ~= "approached") then return end
    if m.bold then owe(m.bold, "wager", m) end
    for i = 1, #m.seen do
        if m.seen[i] ~= m.bold then owe(m.seen[i], "counsel", m) end
    end
end)
