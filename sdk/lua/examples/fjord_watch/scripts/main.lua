-- Reapply the host's choice on every world start, including a reload.
utmark.events.on("world.start", function()
    local mode = utmark.mods.setting("display")
    if not utmark.marine.set_behavior("pod", mode) then
        utmark.log.info("fjord_watch:pod " .. mode)
    end
end)
