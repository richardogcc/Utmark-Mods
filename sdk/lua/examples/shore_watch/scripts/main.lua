local u = utmark
local turn = 0

-- One observer per check. A family number only means something inside this result.
local function check()
    local crew = u.players.list()
    if #crew == 0 then return end
    turn = turn % #crew + 1
    local id = crew[turn]
    local seals = u.storage.get("seen", id)
    local crossing = u.storage.get("crossing", id)
    if seals and crossing then return end
    local view = u.marine.nearby(id, 12)
    if not view then return end
    for i = 1, #view do
        if not crossing and view[i].activity == "migration" then
            if u.ui.story(id, "crossing") then u.storage.set("crossing", true, id) end
            return
        end
        if not seals and view[i].body == "core:grey_seal.adult" then
            local story = "single"
            for j = 1, #view do
                if i ~= j and view[j].group == view[i].group then story = "family" end
            end
            if u.ui.story(id, story) then u.storage.set("seen", true, id) end
            return
        end
    end
end

u.events.once("core:player.joined", function()
    u.time.every(10, check)
end)
