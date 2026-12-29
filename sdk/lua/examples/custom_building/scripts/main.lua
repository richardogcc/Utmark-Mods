local u = utmark
u.events.filter("core:build.placed","piece","custom_building:blind",function()
    u.storage.set("raised",u.world.day())
end)

local function mm(metres)
    return ((metres * 1000 + 0.5) // 1) | 0
end

u.events.on("commands.run",function(e)
    local p = u.players.get(e.player)
    if e.name == "place" and e.value == "blind" and p then
        u.entities.place(e.player,"custom_building:blind",mm(p.x)+2000,mm(p.y)-100,mm(p.z),0)
    elseif e.name == "remove" then
        u.entities.remove(e.player,e.value)
    else
        u.commands.reply("place blind / remove ID")
    end
end)
