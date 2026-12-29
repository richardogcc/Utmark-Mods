-- Tells an employer what their hired hands are doing. A mod can read this, never give the orders.
local u = utmark
local reasons = {
    night = "it is night", bed = "no bed", pay = "waits for the pay", tool = "no tool", chest = "no chest",
    full = "the chest is full", nothing = "nothing to do", storm = "waits out the storm", way = "no way through",
}

u.events.on("commands.run", function(e)
    local hands = u.npcs.hired(e.player) or {}
    local rules = u.npcs.hire_rules()
    if #hands == 0 then
        u.commands.reply("Nobody works for you. You may have " .. rules.per_player)
        return
    end
    local text = ""
    for i = 1, #hands do
        local hand = hands[i]
        text = text .. (i > 1 and "; " or "") .. (hand.job or reasons[hand.waits] or hand.waits) .. ", " .. hand.jobs_left .. " jobs paid"
    end
    u.commands.reply(text)
end)
