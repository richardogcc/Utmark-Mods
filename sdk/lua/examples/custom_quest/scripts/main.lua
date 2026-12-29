local u = utmark
u.events.filter("core:achievement.unlocked", "achievement", "custom_quest:catch", function(e)
    u.storage.set("reward_day", u.world.day(), e.player)
end)
