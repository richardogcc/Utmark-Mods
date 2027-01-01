utmark.events.on("marine.discovered", function(e)
    if not utmark.marine.discovered(e.entry) then return end
    local es = utmark.localization.language() == "es"
    local message = es and "Nueva ficha marina en tu diario." or "New marine entry in your journal."
    utmark.ui.notify(message)
end)
