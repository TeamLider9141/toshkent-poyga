extends RaceCheck
func shot(name: String) -> void:
	await RenderingServer.frame_post_draw
	get_viewport().get_texture().get_image().save_png(OS.get_cmdline_user_args()[0] + "/" + name + ".png")
func run() -> void:
	add_race({autopilot = true, random_seed = 101, laps = 2})
	for r in race.racers: r.bot.profile.risk = 5 if r.car.driver_name == "Siz" else -5
	race.start()
	while race.state != RaceManager.State.RACING: await tick()
	var p := race.player
	var done := {}
	while done.size() < 8 and race.race_time < 40:
		await tick(6)
		var s := p.progress.at
		if s > 262 and s < 300 and not done.has("wide"): done.wide = 1; await shot("a_wide")
		if s > 405 and s < 425 and not done.has("split"): done.split = 1; await shot("b_split")
		if s > 540 and s < 600 and not done.has("mid"): done.mid = 1; await shot("c_mid")
		if p.abilities.incoming.size() and p.abilities.incoming[0].time_left < 0.9 and not done.has("warn"): done.warn = 1; await shot("d_warn")
		if p.abilities.shield_active() and not done.has("shield"): done.shield = 1; await shot("e_shield")
		if p.car.boost_time > 0 and p.car.boost_time < 1.0 and not done.has("boost"): done.boost = 1; await shot("f_boost")
		if done.has("warn") == false and race.race_time > 20 and s > 900:
			var pa: PulseAbility = race.pulse
			for r in race.racers:
				if r != p and p.abilities.incoming.is_empty():
					pa.launch(r, p); break
		if done.has("mid") and not done.has("top"):
			done.top = 1
			var cam := Camera3D.new()
			add_child(cam)
			cam.look_at_from_position(Vector3(-20, 290, -87), Vector3(-20, 0, -88), Vector3.FORWARD)
			cam.current = true
			cam.reset_physics_interpolation()
			race.get_node("Hud").visible = false
			await tick(12)
			await shot("g_top")
			race.get_node("Hud").visible = true
			race.get_node("Camera").current = true
			cam.queue_free()
			await tick(12)
