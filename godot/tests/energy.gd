extends RaceCheck
## Energy: earned only by controlled drifts that cover new track. Everything runs on the real track with the real pool.


func run() -> void:
	var racer: Racer = await add_solo()
	var car := racer.car
	var pool := racer.energy
	pool.amount = 0.0

	# Positive case: the bot drifts the wide corner.
	var bot := add_bot(racer, {drift_until = 999.0, pace = 1.0})
	await put(racer, 150.0, 0.0, 38.0)
	var angles := []
	var start := pool.total_earned
	while racer.progress.at < 370.0:
		await tick()
		if pool.earning:
			angles.append(rad_to_deg(car.slip_angle))
	var good := pool.total_earned - start
	numbers.wide_corner = good
	expect(good > 20.0, "drift through the wide corner earns %.1f energy (%.1f s at %.0f deg mean)" % [good, angles.size() / 120.0, _mean(angles)])

	# Same corner without the drift button.
	bot.profile.drift_until = -99.0
	pool.amount = 0.0
	await put(racer, 150.0, 0.0, 38.0)
	start = pool.total_earned
	while racer.progress.at < 370.0:
		await tick()
	numbers.grip_corner = pool.total_earned - start
	expect(pool.total_earned == start, "same corner with grip earns %.1f" % (pool.total_earned - start))
	bot.active = false

	# Spinning in place: full lock, full power, drift button, for 12 s.
	await put(racer, 270.0, 0.0, 5.0)
	pool.amount = 0.0
	start = pool.total_earned
	var turned := 0.0
	for i in 1440:
		car.steer_input = 1.0
		car.throttle_input = 0.55 if car.speed < 6.0 else 0.0
		car.drift_input = true
		await tick()
		turned += absf(car.yaw_rate) / 120.0
	numbers.spin_in_place = pool.total_earned - start
	expect(pool.total_earned == start and turned > TAU * 2.0, "circling on the spot for 12 s (%.1f turns) earns %.1f" % [turned / TAU, pool.total_earned - start])

	# A forced spin at speed: the car whirls round while it still travels forwards.
	await put(racer, 20.0, 0.0, 30.0)
	pool.amount = 0.0
	start = pool.total_earned
	turned = 0.0
	for i in 240:
		car.apply_torque(Vector3.UP * (7.0 - car.yaw_rate) * 40000.0)
		car.drift_input = true
		car.steer_input = 1.0
		await tick()
		turned += absf(car.yaw_rate) / 120.0
	var whirl := pool.total_earned - start
	numbers.whirl = whirl
	expect(whirl < 3.0 and turned > TAU, "a whirling car (%.1f turns in 2 s) earns %.1f, less than a tenth of the corner" % [turned / TAU, whirl])

	# Large drift circles on the wide part: only the first stretch is new ground.
	await put(racer, 265.0, -2.0, 14.0)
	pool.amount = 0.0
	start = pool.total_earned
	var first := 0.0
	for i in 2400:
		car.steer_input = 1.0
		car.throttle_input = 1.0 if car.speed < 12.5 else 0.0
		car.drift_input = true
		await tick()
		if i == 480:
			first = pool.total_earned - start
	var later := pool.total_earned - start - first
	numbers.circles = {first_4s = first, next_16s = later}
	expect(later < 1.0, "drifting in circles: %.1f in the first 4 s, %.1f in the next 16 s" % [first, later])

	# Scraping along a wall with the drift button and the nose turned in. The wall recovery help is switched off
	# so that the car really keeps a drift angle while it scrapes. Two rules apply here: the wall contact and the grass
	# strip next to it. The last run removes both and must earn, otherwise this check would prove nothing.
	var stats := car.stats
	var rules := pool.rules
	for run_kind: Array in [["left", 1.0, false], ["right", -1.0, false], ["left, wall and grass rules removed", 1.0, true]]:
		var side: float = run_kind[1]
		car.stats = stats.duplicate()
		car.stats.wall_align = 0.0
		pool.rules = rules.duplicate()
		if run_kind[2]:
			pool.rules.wall_block = 0.0
			pool.rules.max_grass_wheels = 4
		await put(racer, 930.0, side * 6.5, 34.0, side * 0.35)
		pool.amount = 0.0
		start = pool.total_earned
		var touching := 0
		var slid := 0
		var reasons := {}
		for i in 360:
			car.steer_input = side
			car.throttle_input = 1.0
			car.drift_input = true
			await tick()
			if car.wall_contact_age < 0.1:
				touching += 1
				reasons[pool.blocked_by] = reasons.get(pool.blocked_by, 0) + 1
				if rad_to_deg(absf(car.slip_angle)) > pool.rules.min_angle and car.speed > pool.rules.min_speed:
					slid += 1
		var gained := pool.total_earned - start
		numbers["scrape " + run_kind[0]] = {earned = gained, touching_s = touching / 120.0, sliding_s = slid / 120.0}
		var text := "scraping a wall (%s) for %.1f s, %.1f s of it at a drift angle: earns %.1f, stopped by %s" % [run_kind[0], touching / 120.0, slid / 120.0, gained, reasons]
		if run_kind[2]:
			expect(gained > 2.0, text)
		else:
			expect(gained == 0.0 and slid > 30, text)
	car.stats = stats
	pool.rules = rules

	# Drifting the wrong way round.
	await put(racer, 340.0, 0.0, 26.0, PI)
	pool.amount = 0.0
	start = pool.total_earned
	var slides := 0
	for i in 300:
		car.steer_input = -1.0
		car.throttle_input = 1.0
		car.drift_input = true
		await tick()
		slides += 1 if car.is_drifting() else 0
	numbers.wrong_way = pool.total_earned - start
	expect(pool.total_earned == start and slides > 60, "drifting the wrong way for %.1f s earns %.1f" % [slides / 120.0, pool.total_earned - start])

	# A slide caused by a Pulse is not a drift.
	await put(racer, 20.0, 0.0, 40.0)
	pool.amount = 0.0
	start = pool.total_earned
	var pulse: PulseAbility = race.pulse
	car.throttle_input = 1.0
	car.shove(1.0, 8.0, 2.5, pulse.speed_loss, pulse.grip_factor, 1.0)
	var widest := 0.0
	for i in 180:
		await tick()
		widest = maxf(widest, rad_to_deg(absf(car.slip_angle)))
	numbers.pulse_slide = pool.total_earned - start
	expect(pool.total_earned == start and widest > pool.rules.min_angle, "sliding %.0f deg after a Pulse hit earns %.1f" % [widest, pool.total_earned - start])

	# The Inspector values really control the rule.
	var normal := pool.rules
	bot.profile.drift_until = 999.0
	for change: Array in [["energy_per_metre", normal.energy_per_metre * 2.0], ["min_angle", 45.0]]:
		pool.rules = normal.duplicate()
		pool.rules.set(change[0], change[1])
		pool.rules.capacity = 999.0
		pool.amount = 0.0
		bot.active = true
		await put(racer, 150.0, 0.0, 38.0)
		start = pool.total_earned
		while racer.progress.at < 370.0:
			await tick()
		var got := pool.total_earned - start
		numbers["rule_" + change[0]] = got
		if change[0] == "min_angle":
			expect(got == 0.0, "threshold raised to 45 deg: the same drift earns %.1f" % got)
		else:
			expect(absf(got / good - 2.0) < 0.1, "earning rate doubled: %.1f instead of %.1f" % [got, good])


func _mean(values: Array) -> float:
	var sum := 0.0
	for v: float in values:
		sum += v
	return sum / maxf(1.0, values.size())
