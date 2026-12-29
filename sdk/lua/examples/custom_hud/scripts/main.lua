local u = utmark
local function paint()
    local v = u.players.local_view()
    if v and v.health then
        u.ui.panel(u.localization.text("custom_hud:title"), {
            {label=u.localization.text("custom_hud:life"), percent=v.health // 1000},
            {label=u.localization.text("custom_hud:energy"), percent=v.stamina // 1000}
        }, u.mods.setting("side"))
    end
end
u.events.on("world.start", paint)
u.events.on("localization.changed", paint)
u.events.on("player.moved", paint)
