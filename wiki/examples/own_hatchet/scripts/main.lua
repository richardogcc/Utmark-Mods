-- The model needs no line of code: it takes the name of the item. This only tells the log when it is missing.
local u = utmark

if u.mods.context() == "client" then
    u.events.on("world.start", function()
        if not u.models.has("hatchet") then u.log.info("the model did not load: the stock axe is shown") end
    end)
end
