local u = utmark
local c = u.content
u.events.on("commands.run", function(e)
    if e.name ~= "why" then return end
    local all = c.conflicts()
    if all.total == 0 then u.commands.reply("no conflicts") return end
    local one = all.rows[1]
    u.commands.reply(all.total .. " " .. one.kind .. " " .. one.id .. " " .. one.field .. " kept " .. one.second.pack)
end)
