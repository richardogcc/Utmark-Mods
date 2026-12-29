local u = utmark
u.events.on("core:weather.lightning",function()
    local n=(u.storage.get("bolts") or 0)+1
    u.storage.set("bolts",n)
    u.ui.notify("⚡ "..n)
end)
