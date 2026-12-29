-- Some nights somebody with a lantern stands among the trees.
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

u.events.on("apparition.rejected", function(e)
    u.log.info("it did not come: " .. e.reason)
end)
