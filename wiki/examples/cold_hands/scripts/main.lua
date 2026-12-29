-- Whoever works while cold gets numb hands. Eating takes it away.
local u = utmark
local NUMB = "cold_hands:numb"

u.events.on("gather.reward", function(e)
    -- nil when the player has just left: every answer that may be missing is looked at.
    local body = u.survival.get(e.player)
    if not body then return end
    if body.warmth >= u.mods.setting("below") * 1000 then return end
    if not u.status.apply(e.player, NUMB) then u.log.info("the effect was refused") end
end)

u.events.on("core:item.consumed", function(e)
    if e.satiety <= 0 then return end
    local active = u.status.list(e.player) or {}
    for i = 1, #active do
        if active[i].id == NUMB then
            u.status.remove(e.player, NUMB)
            return
        end
    end
end)
