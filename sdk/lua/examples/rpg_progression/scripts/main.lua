local u = utmark
u.events.on("gather.reward",function(e)
    local n=(u.storage.get("gathers",e.player) or 0)+1
    local level=u.storage.get("rank",e.player) or 0
    if n//10 > level and u.inventory.give(e.player,"core:hacksilver",1) then level=level+1 end
    u.storage.patch({gathers=n,rank=level},e.player)
end)
