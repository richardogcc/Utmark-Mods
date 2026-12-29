local u = utmark
local c = u.content
local meals, base, used = 0, 0, 100
local function tagged(item, tag)
    local tags = c.field("core:item", item, "tags")
    if not tags then return false end
    for i = 1, #tags do if tags[i] == tag then return true end end
    return false
end
-- Asked once for each number of a meal. scale and add may each be called once here.
u.events.on("food.modify_nutrition", function(e)
    if e.field ~= "satiety" then return end
    meals = meals + 1
    local percent = 100
    if tagged(e.item, "cooked") then percent = percent + 25 end
    if u.world.season() == "core:season.vetr" then percent = percent - 20 end
    if percent ~= 100 then u.modify.scale(percent) end
    base, used = e.value, percent
end)
u.events.on("food.before_consume", function(e)
    if e.item == "core:raw_meat" then u.modify.cancel() end
end)
u.events.on("commands.run", function(e)
    if e.name ~= "meal" then return end
    u.commands.reply(meals == 0 and "no meal yet" or ("satiety " .. base .. " at " .. used .. " %, meals " .. meals))
end)
