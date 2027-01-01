local u = utmark

-- A new movement replaces the caption and its pending clear.
local timer
local function caption(event, en, es)
    u.events.on(event, function(e)
        if timer then u.time.cancel(timer) end
        u.ui.indicator(u.localization.language() == "es" and es or en)
        timer = u.time.after(60, function()
            timer = nil
            u.ui.indicator("")
        end)
        u.log.info(event .. " " .. e.body)
    end)
end

caption("marine.hunt_started", "Hunting", "En plena caza")
caption("marine.hunt_finished", "Hunt over", "Fin de la caza")
caption("marine.migration_started", "Migrating", "En migración")
caption("marine.migration_finished", "Migration over", "Fin de la migración")
caption("marine.group_seen", "Swimming together", "Nadan en grupo")
caption("marine.surfaced", "Surfacing", "Sale a respirar")
caption("marine.dived", "Diving", "Se sumerge")
caption("marine.breached", "Breach", "Salto fuera del agua")
caption("marine.approached_boat", "Coming alongside", "Se acerca al barco")
caption("marine.left_boat", "Moving away", "Se aleja del barco")
