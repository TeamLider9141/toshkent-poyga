extends RaceCheck
## What a mistake or a hit costs. The same bot drives the same stretch clean and disturbed; the difference is the time lost.
## Handling numbers with power-ups off first (walls, drift), then the Pulse.

const FINISH := 360.0

var racer: Racer
var bot: AiDriver


func run() -> void:
	racer = await add_solo({laps = 50})
	bot = add_bot(racer, {pace = 1.0, drift_until = -99.0, risk = -5.0})
	bot.profile.use_boost = false
	bot.profile.use_pulse = false

	var straight := await _stretch(930.0, 45.0, func() -> void: pass)
	expect(straight.wall == 0, "clean run on the straight: %.2f s over %.0f m" % [straight.time, FINISH])
	for degrees: float in [10.0, 25.0, 45.0, 70.0]:
		var hit := await _stretch(930.0, 45.0, _into_wall.bind(degrees))
		var lost: float = hit.time - straight.time
		numbers["wall_%d" % degrees] = {lost = lost, impact = hit.impact, slowest = hit.slowest * 3.6, resets = hit.resets}
		expect(hit.wall > 0 and hit.resets == 0 and lost > 0.0 and lost < 3.5 and hit.height < 1.5 and hit.outside < 0.0,
			"wall at %.0f deg and %.0f km/h (impact %.0f m/s): loses %.2f s, slowest %.0f km/h, lifts %.2f m, centre %.1f m inside the wall, resets %d" % [degrees, 45.0 * 3.6, hit.impact, lost, hit.slowest * 3.6, hit.height, -hit.outside, hit.resets])

	var pulse: PulseAbility = race.pulse
	var shove := func() -> void:
		pulse.strike(racer.car, -1.0 if racer.progress.offset > 0.0 else 1.0)
	var on_straight := await _stretch(930.0, 45.0, shove)
	numbers.pulse_straight = {lost = on_straight.time - straight.time, off_line = on_straight.off_line}
	expect(on_straight.resets == 0, "Pulse on the straight: loses %.2f s, %.1f m off the line, wall hits %d" % [on_straight.time - straight.time, on_straight.off_line, on_straight.wall])
	for place: Array in [["braking for the wide corner", 165.0, 40.0], ["in the wide corner", 215.0, 27.0], ["in the bend of the detour", 560.0, 28.0]]:
		var clean := await _stretch(place[1], place[2], func() -> void: pass)
		var hit := await _stretch(place[1], place[2], shove)
		numbers["pulse " + place[0]] = {lost = hit.time - clean.time, off_line = hit.off_line}
		expect(hit.resets == 0 and hit.time > clean.time, "Pulse %s: loses %.2f s, %.1f m off the line, wall hits %d" % [place[0], hit.time - clean.time, hit.off_line, hit.wall])

	# Boost right after a hit wins part of it back.
	var boosted := await _stretch(930.0, 45.0, func() -> void:
		shove.call()
		get_tree().create_timer(0.9, true, true).timeout.connect(func() -> void: racer.car.start_boost(race.boost.accel, race.boost.top_speed, race.boost.duration)))
	numbers.pulse_then_boost = boosted.time - straight.time
	expect(boosted.time < on_straight.time, "Boost 0.9 s after the Pulse: loses %.2f instead of %.2f s" % [boosted.time - straight.time, on_straight.time - straight.time])


## Drives FINISH metres from a rolling start and disturbs the car after 0.4 s.
func _stretch(at: float, speed: float, disturb: Callable) -> Dictionary:
	bot.active = true
	bot.lane = 0.0
	bot._stuck = 0.0
	var loop := race.track.main_loop
	await put(racer, at, loop.line_offset[race.track.index_of(loop, at)], speed)
	var log := {time = 0.0, wall = 0, impact = 0.0, slowest = INF, off_line = 0.0, resets = 0, height = 0.0, outside = -INF}
	var on_wall := func(impact: float) -> void:
		log.wall += 1
		log.impact = maxf(log.impact, impact)
	var on_reset := func(_who: Racer) -> void: log.resets += 1
	racer.car.wall_hit.connect(on_wall)
	race.racer_reset.connect(on_reset)
	var start := racer.progress.total
	var ticks := 0
	while racer.progress.total - start < FINISH and ticks < 4800:
		if ticks == 48:
			disturb.call()
		await tick()
		ticks += 1
		log.height = maxf(log.height, racer.car.global_position.y)
		log.outside = maxf(log.outside, absf(racer.progress.offset) - racer.progress.loop.half_widths[racer.progress.index] - race.track.verge)
		if ticks > 48:
			log.slowest = minf(log.slowest, racer.car.speed)
		if ticks > 48 and ticks < 300:
			log.off_line = maxf(log.off_line, absf(racer.progress.offset - loop.line_offset[racer.progress.index_on(loop)]))
	log.time = ticks / 120.0
	racer.car.wall_hit.disconnect(on_wall)
	race.racer_reset.disconnect(on_reset)
	return log


## Turns the car towards the wall and lets go of the controls until it touches.
func _into_wall(degrees: float) -> void:
	bot.active = false
	var pose := race.track.pose_at(racer.progress.at, 2.0)
	pose.basis = pose.basis.rotated(Vector3.UP, deg_to_rad(degrees))
	racer.car.place(pose, 45.0)
	racer.car.steer_input = 0.0
	racer.car.throttle_input = 0.5
	racer.car.wall_hit.connect(func(_impact: float) -> void: bot.active = true, CONNECT_ONE_SHOT)
