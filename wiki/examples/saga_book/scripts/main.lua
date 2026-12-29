-- Reads the journal of a player: what is open, what it asks for and what it gives.
local u = utmark

-- The journal comes in pages of up to eight rows. next is 0 on the last one.
local function first_open(player)
    local start = 1
    while start ~= 0 do
        local page = u.quests.journal(player, start)
        if not page then return nil end
        for i = 1, #page.rows do
            if page.rows[i].open and not page.rows[i].done then return page.rows[i].id end
        end
        start = page.next
    end
    return nil
end

u.events.on("commands.run", function(e)
    if e.name == "notes" then
        local page = u.quests.discoveries(e.player, 1)
        u.commands.reply(page and #page.rows .. " notes on the first page" or "No notes")
        return
    end
    local id = first_open(e.player)
    local step = id and u.quests.progress(e.player, id)
    if not step then
        u.commands.reply("Nothing is open")
        return
    end
    u.commands.reply(id .. ": " .. step.have .. " of " .. step.need)
end)

u.events.on("core:achievement.unlocked", function(e)
    local step = u.quests.definition(e.achievement)
    if step and step.closes then u.log.info("a choice was made: " .. #step.closes .. " ways are shut") end
end)

u.events.on("core:achievement.changed", function(e)
    if not e.unlocked then return end
    local entry = u.quests.entry(e.player, e.achievement)
    local links = u.quests.links(e.player, e.achievement)
    if entry and links then u.log.info(entry.group .. ": it closes " .. #links.closes .. " other ways") end
end)

-- Goods that do not fit wait until there is room. owed says how many are still to come.
u.events.on("core:achievement.rewarded", function(e)
    local goods = u.quests.rewards(e.player, e.achievement) or {}
    for i = 1, #goods do
        if goods[i].owed > 0 then u.log.info(goods[i].owed .. " " .. goods[i].item .. " still waiting") end
    end
end)
