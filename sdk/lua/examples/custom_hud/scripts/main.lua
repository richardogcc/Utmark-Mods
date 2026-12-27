local function show()
    if utmark.mods.setting("visible") then
        local label = utmark.mods.setting("label")
        if label == "Day" and utmark.localization.language() == "es" then label = "Día" end
        utmark.ui.indicator(label .. " " .. (utmark.world.day() + 1))
    end
end
utmark.events.on("world.start", show)
utmark.time.every(90, show)
