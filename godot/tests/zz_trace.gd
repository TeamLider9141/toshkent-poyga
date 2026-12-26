extends RaceCheck
func run() -> void:
	var r: Racer = await add_solo({laps = 50})
	var bot := add_bot(r, {pace = 1.0, drift_until = -99.0, risk = -5.0})
	var l := race.track.main_loop
	await put(r, 560.0, l.line_offset[race.track.index_of(l, 560.0)], 28.0)
	r.car.wall_hit.connect(func(i: float) -> void: print("HIT %.1f" % i))
	for i in 420:
		if i == 48: (race.pulse as PulseAbility).strike(r.car, -1.0 if r.progress.offset > 0 else 1.0)
		await tick()
		if i >= 40 and i % 10 == 0: print("t=%.2f s=%.0f off=%.1f line=%.1f v=%.1f goal=%.1f beta=%.0f r=%.2f steer=%.2f/%.2f gas=%.1f br=%.1f grip=%.1f grass=%d" % [i / 120.0, r.progress.at, r.progress.offset, l.line_offset[r.progress.index_on(l)], r.car.speed, bot._speeds[l][r.progress.index_on(l)], rad_to_deg(r.car.slip_angle), r.car.yaw_rate, r.car.steer_input, r.car.steer_angle, r.car.throttle_input, r.car.brake_input, r.car.grip_loss_time, r.car.wheels_on_grass])
