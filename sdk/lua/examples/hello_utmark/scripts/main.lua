local u = utmark
u.events.once("core:player.joined",function() u.ui.notify(u.localization.text("hello_utmark:title")) end)
