local u = utmark
u.events.filter("core:fauna.spawned","species","custom_animal:roe",function()
    u.storage.set("born",(u.storage.get("born") or 0)+1)
end)
