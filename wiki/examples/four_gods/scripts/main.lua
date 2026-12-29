-- When a god looks kindly on somebody, a small thing is left in their bag.
local u = utmark
local gifts = {"core:honey", "core:amber", "core:raven_feather"}

u.events.on("core:favour.changed", function(e)
    u.log.info(e.power .. ": " .. e.points .. " points, " .. e.stage .. ", because of " .. e.why)
    -- One gift a day for each player and god, however many times the favour moves.
    local key = e.power .. ":" .. e.player .. ":" .. u.world.day()
    if e.points <= 0 or not u.random.chance("comes:" .. key, 250) then return end
    -- 6 of 10 times honey, 3 amber and 1 a feather.
    local which = u.random.weighted("which:" .. key, {6, 3, 1})
    if u.inventory.give(e.player, gifts[which], 1) then
        u.players.notify(e.player, u.random.pick("words:" .. key, {"Somebody was here", "It was not in your bag before"}))
    end
end)
