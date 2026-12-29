-- One script, two sides: the client asks and the server counts.
local u = utmark
local text = u.localization.text

if u.mods.context() == "client" then
    u.events.on("world.start", function()
        u.time.after(300, function()
            u.dialogue.offer(text("crossroads:ask"), "vote", {
                {label = text("crossroads:coast"), value = 1},
                {label = text("crossroads:hills"), value = 2},
            })
        end)
    end)
    u.events.on("ui.choice", function(e)
        if e.index > 2 then return end
        u.audio.play("knock", 60)
        u.dialogue.submit("vote")
    end)
    return
end

local votes = {}

local function tally()
    local here = u.players.list()
    local coast, hills = 0, 0
    for i = 1, #here do
        if votes[here[i]] == 1 then coast = coast + 1 end
        if votes[here[i]] == 2 then hills = hills + 1 end
    end
    for i = 1, #here do
        u.players.notify(here[i], "Coast " .. coast .. ", hills " .. hills)
    end
end

u.events.filter("commands.run", "name", "vote", function(e)
    -- The value comes from the machine of a player: it is looked at before it is used.
    if e.value ~= 1 and e.value ~= 2 then
        u.commands.reply("1 for the coast, 2 for the hills")
        return
    end
    votes[e.player] = e.value
    u.commands.reply("Noted")
    tally()
end)
u.events.on("core:player.left", function(e) votes[e.player] = nil end)
