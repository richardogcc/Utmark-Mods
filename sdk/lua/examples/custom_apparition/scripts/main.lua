-- A figure that comes at night to somebody who is out, and tells each player its story once.
-- What it looks like, how long it stays and the wait before the next are in data/scene.json.
local u = utmark
local FIGURE = "visitor"

u.time.every(600, function()                                  -- every 20 seconds: is this the moment?
    if u.apparitions.cooldown(FIGURE) ~= 0 then return end    -- the game keeps the wait, and saves it
    local here = u.players.list()
    if #here == 0 then return end
    local now = u.time.calendar().ms
    local who = u.players.get(here[u.random.integer("who:" .. now, 1, #here)])
    if not who or who.resting then return end
    if not u.world.air(who.x // 1 | 0, who.z // 1 | 0).night then return end
    if not u.random.chance("come:" .. now, u.mods.setting("chance")) then return end
    u.apparitions.spawn_near(who.id, FIGURE, 14, 30)          -- 14 to 30 metres away, if there is a fit place
end)

u.events.on("apparition.visible", function(e)                 -- once for each player it is near
    if u.storage.get("met", e.player) then return end
    if u.ui.story(e.player, "met") then u.storage.set("met", true, e.player) end
end)

u.events.on("apparition.approached", function(e)              -- somebody came within vanish_within_m: it goes
    u.log.info("player " .. e.player .. " walked up to it")
end)
