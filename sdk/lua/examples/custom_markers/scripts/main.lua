local u = utmark
local i=0
u.events.on("player.moved",function()
    local v=u.players.local_view()
    i=i%4+1
    u.map.mark("step"..i,u.localization.text("custom_markers:title").." "..i,v.x,v.z,1800)
end)
