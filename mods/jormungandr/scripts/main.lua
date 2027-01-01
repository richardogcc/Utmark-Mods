-- One crew member per check, regardless of the number of ships.
local u = utmark
local demo = u.mods.setting("demo")
local turn = 0

u.time.every(demo and 150 or 1800, function()
    if u.apparitions.cooldown("passage") ~= 0 then return end
    local crew = u.players.list()
    if #crew == 0 then return end
    turn = turn % #crew + 1
    local id = crew[turn]
    local sea = u.ocean.at(id)
    if not sea or not sea.marine or not sea.aboard or sea.depth_m < 15 then return end
    if not demo then
        local p = u.players.get(id)
        if not p then return end
        local air = u.world.air(p.x // 1 | 0, p.z // 1 | 0)
        if not air.night or air.fog_top < sea.surface_m + 2 then return end
        if air.visibility_m < 100 or air.visibility_m > 1100 then return end
        if not u.random.chance("jormungandr:" .. u.time.calendar().ms, 2) then return end
    end
    u.apparitions.spawn_near(id, "passage", 26, 28)
end)

-- Only observers the host actually reported may tell the story.
local seen = {}
u.events.on("apparition.spawned", function(e) seen[e.id] = {} end)
u.events.on("apparition.visible", function(e)
    local list = seen[e.id]
    if list then list[#list+1] = e.player end
end)
u.events.on("apparition.expired", function(e)
    local list = seen[e.id]
    seen[e.id] = nil
    if not list or e.reason ~= "timeout" then return end
    -- One witness per tick even on a full dedicated server. Retry once
    -- after a competing story's personal quiet period.
    local retry = {}
    local function tell(batch, index)
        local player = batch[index]
        if not player then return end
        if u.players.get(player) and not u.ui.story(player, "jormungandr:wake") and batch == list then
            retry[#retry+1] = player
        end
        if index < #batch then
            u.time.after(1, function() tell(batch, index + 1) end)
        elseif batch == list and #retry > 0 then
            u.time.after(91, function() tell(retry, 1) end)
        end
    end
    tell(list, 1)
end)
