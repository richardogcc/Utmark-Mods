-- One crew member per check, regardless of the number of ships.
local u = utmark
local demo = u.mods.setting("demo")
local turn = 0

u.time.every(demo and 150 or 2250, function()
    if u.apparitions.cooldown("passage") ~= 0 then return end
    local crew = u.players.list()
    if #crew == 0 then return end
    turn = turn % #crew + 1
    local id = crew[turn]
    local sea = u.ocean.at(id)
    if not sea or not sea.marine or not sea.aboard or sea.depth_m < 12 then return end
    if not demo then
        local weather = u.weather.player(id)
        if not weather or weather.rain < 0.45 then return end
        if weather.wind_x^2 + weather.wind_z^2 < 36 then return end
        if not u.random.chance("kraken:" .. u.time.calendar().ms, 4) then return end
    end
    u.apparitions.spawn_near(id, "passage", 32, 46)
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
        if u.players.get(player) and not u.ui.story(player, "kraken:wake") and batch == list then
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
