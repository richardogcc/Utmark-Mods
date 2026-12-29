local u = utmark
u.events.on("world.start",function()
    local role = u.npcs.profession("custom_merchant:worker")
    if role then u.log.info(role.goods[1].item) end
end)
