-- A wheel of this mod with three gestures of the game, and a card that follows what the player does with it.
local u = utmark
local wheel = "quick_gestures:quick"
local last

local function word(key) return u.localization.text("quick_gestures:" .. key) end

local function card()
    local theme = u.ui.theme()
    u.ui.table(word("title"), {
        {word("doing"), u.gestures.current() or word("none")},
        {word("last"), last or word("none")},
        {word("theme"), theme and theme.id or word("none")},
        {word("wheels"), "" .. #u.radial.list()}
    }, "right")
end

u.events.on("world.start", function()
    u.radial.register({
        id = wheel, name = "quick_gestures:title", icon = "wave",
        pages = {{sectors = {{action = "core:gesture.wave"}, {action = "core:gesture.nod"}}}}
    })
    u.radial.add_entry(wheel, "core:gesture.point")
    card()
    -- Shown once so that it is found; afterwards the player opens it with the key they give it.
    u.time.after(90, function() u.radial.open(wheel) end)
end)

-- The gesture is asked for the way the player's own wheel asks: the game may still say no.
u.events.on("radial.selected", function(e)
    if e.name == wheel then last = e.value end
    card()
end)
local follows = {"gesture.started", "gesture.finished", "gesture.cancelled", "ui.theme_changed", "localization.changed"}
for i = 1, #follows do u.events.on(follows[i], card) end
-- Opening the inventory ends whatever the body was doing.
u.events.on("ui.screen_opened", function(e)
    if e.name == "core:screen.inventory" and u.gestures.is_playing() then u.gestures.stop() end
end)
