-- Some nights somebody with a lantern stands among the trees, and lends their warmth to whoever dares to come near.
local u = utmark

-- Every 20 s it looks at one player only. The work does not grow with the number of players.
local turn = 0
u.time.every(600, function()
    if u.apparitions.cooldown("visitor") ~= 0 then return end
    local here = u.players.list()
    if #here == 0 then return end
    turn = turn % #here + 1
    local p = u.players.get(here[turn])
    if not p or p.resting then return end
    if not u.world.air(p.x // 1 | 0, p.z // 1 | 0).night then return end
    if not u.random.chance("come:" .. u.time.calendar().ms, u.mods.setting("chance")) then return end
    u.apparitions.spawn_near(p.id, "visitor", 14, 30)
end)

local DAY_MS = 86400000

local function warm(player)
    local now = u.time.calendar().ms
    if now < (u.storage.get("next_ms", player) or 0) then return end
    -- The wait is written first and the gift given after: if anything stops half-way, nobody gets it twice.
    u.storage.set("next_ms", now + 3 * DAY_MS, player)
    u.status.apply(player, "night_lantern:warmed")
    u.ui.story(player, "met")
end

-- Who has seen each figure. Everybody who did is warmed, not only the one who came close.
local seen = {}
u.events.on("apparition.spawned", function(e) seen[e.id] = {} end)
u.events.on("apparition.visible", function(e)
    local who = seen[e.id]
    if who then who[#who + 1] = e.player end
end)
u.events.on("apparition.expired", function(e)
    local who = seen[e.id]
    seen[e.id] = nil
    if not who or e.reason ~= "approached" then return end
    for i = 1, #who do
        if u.players.get(who[i]) then warm(who[i]) end
    end
end)
