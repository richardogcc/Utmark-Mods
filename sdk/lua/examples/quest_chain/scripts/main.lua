local u = utmark
u.events.filter("core:achievement.unlocked","achievement","quest_chain:work",function(e)
    u.storage.set("completed",u.world.day(),e.player)
end)
