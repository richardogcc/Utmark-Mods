-- A shared mod: the client draws and asks, the server decides and keeps.
local u = utmark

local client = u.mods.context() == "client"

local function draw()
    local me = u.players.local_view()
    if not me then return end
    u.ui.table(u.localization.text("way_signs:title"), {
        {u.localization.text("way_signs:east"), "" .. me.x},
        {u.localization.text("way_signs:south"), "" .. me.z},
    }, "right")
end

if client then
    u.events.on("world.start", draw)
    u.events.on("player.moved", draw)
    u.events.on("localization.changed", function()
        u.log.info("texts in " .. u.localization.language())
        draw()
    end)
end

-- The value that travels is the one of the label that the player picks, never one that the script makes up.
if client then
    u.time.after(300, function()
        u.dialogue.offer(u.localization.text("way_signs:ask"), "sign", {
            {label = u.localization.text("way_signs:camp"), value = 1},
            {label = u.localization.text("way_signs:none"), value = 0},
        })
    end)
    u.events.on("ui.choice", function() u.dialogue.submit("sign") end)
end

if client then
    u.events.on("ui.choice", function(e)
        local me = u.players.local_view()
        if me and e.index == 1 then
            u.audio.play("knock", 60)
            u.map.mark("camp", u.localization.text("way_signs:camp"), me.x, me.z, 54000)
        else
            u.audio.stop()
            u.map.remove("camp")
            u.ui.clear()
        end
    end)
end

if not client then
    u.events.on("commands.run", function(e)
        if e.value ~= 0 and e.value ~= 1 then return end
        u.storage.set("sign", e.value, e.player)
        u.commands.reply(e.value == 1 and "Noted" or "Forgotten")
    end)
end
