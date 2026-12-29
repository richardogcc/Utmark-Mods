local u = utmark
local c = u.content
-- Asked when the command runs, so it sees whatever the mods of this session brought.
u.events.on("commands.run", function(e)
    if e.name == "foods" then
        local best = c.find("core:food", { fields = { "item", "satiety" }, sort = "satiety", descending = true, limit = 1 })
        u.commands.reply("foods " .. c.count("core:food") .. ", most filling " .. best.rows[1].item)
    elseif e.name == "new" then
        local packs, line, found = c.packs(), "", 0
        for i = 1, #packs do
            if packs[i].id ~= "core" then
                local theirs = c.find("core:food", { namespace = packs[i].id, fields = { "item", "satiety" } })
                for j = 1, #theirs.rows do
                    found = found + 1
                    line = line .. theirs.rows[j].item .. " " .. theirs.rows[j].satiety .. " "
                end
            end
        end
        u.commands.reply(found .. " " .. line)
    end
end)
