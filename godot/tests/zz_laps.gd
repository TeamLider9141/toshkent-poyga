extends RaceCheck
# args: driver settings, e.g. look_time=0.5
func run() -> void:
	var t0 := Time.get_ticks_msec()
	var out := ""
	for risk: float in [-1.0, 5.0]:
		add_race({bots = [] as Array[AiProfile], autopilot = true, powerups = false, random_seed = 5, laps = 3})
		if risk < 0.0: out += "load %d ms; " % (Time.get_ticks_msec() - t0)
		var r := race.player
		r.bot.profile.risk = risk
		r.bot.profile.pace = 1.0
		for a in OS.get_cmdline_user_args():
			r.bot.set(a.get_slice("=", 0), float(a.get_slice("=", 1)))
		r.bot.setup(r, 1)
		var t := 0.0
		var l := race.track.main_loop if risk < 0 else race.track.short_loop
		var sp: PackedFloat32Array = r.bot._speeds[l]
		for i in l.size(): t += l.line[i].distance_to(l.line[(i + 1) % l.size()]) / minf(sp[i], 56)
		var log := watch(r)
		var err := [0.0, 0.0]
		var hits := []
		r.car.wall_hit.connect(func(i: float) -> void: hits.append("%d@%d" % [i, r.progress.at]))
		await go()
		for k in 1300:
			await tick(12)
			if r.finished: break
			var e: float = absf(r.progress.lateral_on(r.bot.loop) - r.bot.loop.line_offset[r.progress.index_on(r.bot.loop)])
			err[0] = maxf(err[0], e)
			err[1] += e
		out += "%s ideal %.1f laps %s hits %s err max %.1f mean %.2f | " % ["main" if risk < 0 else "short", t, log.laps, hits, err[0], err[1] / (race.race_time * 10)]
		await remove_race()
	print("RES ", out)
