local u = utmark
local function text(k) return u.localization.text("custom_dialogue:" .. k) end
local function start()
    local choice = u.storage.get("path")
    if choice then u.ui.indicator(text(choice)) else u.dialogue.show(text("title"), {text("sea"),text("hill")}) end
end
u.events.on("world.start",start)
u.events.on("ui.choice",function(e)
    u.storage.set("path",e.index==1 and "sea" or "hill")
    start()
end)
