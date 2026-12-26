extends RaceCheck
# args: car stats or bot settings. Drift cost and income per lap.
func run() -> void:
	var out := ""
	var trace := false
	var pow_off := false
	for risk: float in [-1.0, 5.0]:
		add_race({bots = [] as Array[AiProfile], autopilot = true, powerups = true, random_seed = 5, laps = 3})
		var r := race.player
		var p := r.bot.profile
		p.use_boost = false; p.use_pulse = false; p.use_shield = false; p.pace = 1.0
		p.risk = risk; p.drift_until = 95.0
		r.car.stats = r.car.stats.duplicate()
		for a in OS.get_cmdline_user_args():
			if a == "trace": trace = true; continue
			var k := a.get_slice("=", 0)
			for o: Object in [r.car.stats, r.bot, r.bot.profile]:
				if k in o: o.set(k, float(a.get_slice("=", 1)))
		r.car.setup()
		r.bot.setup(r, 1)
		r.bot._route_lap = -1
		var log := watch(r)
		var hits := []
		r.car.wall_hit.connect(func(i: float) -> void: hits.append("%d@%d" % [i, r.progress.at]))
		await go()
		var seen := 0
		var income := []
		var before := 0.0
		var ang := []
		for k in 6000:
			await tick(3)
			if r.energy.amount > 60: r.energy.amount = 0.0
			if r.car.drift_input: ang.append(rad_to_deg(absf(r.car.slip_angle)))
			if trace and k % 8 == 0 and (r.car.drift_input or r.car.drift_amount > 0): print("s=%d v=%d off=%.1f line=%.1f beta=%d steer=%.2f gas=%.1f e=%.0f %s" % [r.progress.at, r.car.speed * 3.6, r.progress.offset, r.bot.loop.line_offset[r.progress.index_on(r.bot.loop)], rad_to_deg(r.car.slip_angle), r.car.steer_input, r.car.throttle_input, r.energy.total_earned, r.energy.blocked_by])
			if r.laps.laps_done > seen:
				seen = r.laps.laps_done
				income.append(snappedf(r.energy.total_earned - before, 0.1)); before = r.energy.total_earned
			if r.finished: break
		var m := 0.0
		for a: float in ang: m += a / maxf(1, ang.size())
		out += "%s laps %s income %s mean angle %.0f hits %s | " % ["main" if risk < 0 else "short", log.laps, income, m, hits]
		await remove_race()
	print("RES ", out)
