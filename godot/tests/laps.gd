extends RaceCheck
## Laps and checkpoints on both routes, driven by a bot in the real race scene, plus every way to cheat.


func run() -> void:
	var racer: Racer = await add_solo({laps = 20, powerups = false})
	var car := racer.car
	var laps := racer.laps
	var track := race.track
	var crossed := []
	laps.gate_passed.connect(func(gate: int) -> void: crossed.append(gate))
	var missed := []
	laps.gate_missed.connect(func(gate: int) -> void: missed.append(gate))
	var log := watch(racer)

	# Clean laps on each route.
	var bot := add_bot(racer, {pace = 1.0, risk = -1.0})
	for short: bool in [false, true]:
		bot.profile.risk = 5.0 if short else -5.0
		bot._route_lap = -1
		await put(racer, track.length - 60.0, 0.0, 40.0)
		laps.lap = 0
		laps.next_gate = 0
		laps.last_gate = -1
		laps.laps_done = 0
		crossed.clear()
		log.wall_hits = 0
		var used_short := false
		var time := 0.0
		while laps.laps_done < 1 and time < 60.0:
			await tick()
			time += 1.0 / 120.0
			# Near the fork both roads overlap, so look in the middle of the detour.
			if absf(racer.progress.at - track.gates[3]) < 40.0:
				used_short = racer.progress.on_short
		var title := "short" if short else "main"
		numbers[title + "_lap"] = laps.last_lap
		expect(laps.laps_done == 1 and crossed == [0, 1, 2, 3, 4, 0] and used_short == short and log.wall_hits == 0 and missed.is_empty(),
			"clean lap on the %s route: %.2f s, gates %s, %d wall hits" % [title, laps.last_lap, crossed, log.wall_hits])
	bot.active = false

	# Skipping gate 3 on both routes: drive to gate 2, jump past it, finish the lap.
	await _begin_lap(racer)
	for gate in 3:
		await _through(racer, track.gates[gate])
	expect(laps.next_gate == 3, "gates 0, 1, 2 crossed, gate 3 is next")
	await _through(racer, track.gates[4])
	expect(missed == [3] and laps.next_gate == 3, "gate 4 without gate 3 is refused and reported")
	await _through(racer, track.gates[0])
	expect(laps.laps_done == 0 and laps.lap == 1, "crossing the line with a gate missing does not count a lap")

	# The reset brings the car back to the last valid gate, and the lap can still be completed.
	race.respawn(racer)
	await tick(3)
	expect(absf(racer.progress.at - track.gates[2]) < 8.0, "reset after a missed gate returns to gate 2 (%.0f m)" % racer.progress.at)
	await _through(racer, track.gates[3], true)
	expect(laps.next_gate == 4, "the short copy of gate 3 is accepted")
	await _through(racer, track.gates[3])
	expect(laps.next_gate == 4, "the main copy right after it changes nothing")
	await _through(racer, track.gates[4])
	await _through(racer, track.gates[0])
	expect(laps.laps_done == 1, "lap counted once all gates are done")

	# Backwards.
	await _begin_lap(racer)
	for gate: int in [0, 4, 3, 2, 1, 0]:
		await _through(racer, track.gates[gate], false, true)
	expect(laps.laps_done == 0 and laps.lap == 0, "a lap driven backwards counts nothing")

	# Back and forth over the line.
	await _begin_lap(racer)
	for i in 4:
		await _through(racer, track.gates[0])
		await _through(racer, track.gates[0], false, true)
	expect(laps.laps_done == 0 and laps.lap == 1, "crossing the line again and again counts no lap")

	# Reversed gate order.
	await _begin_lap(racer)
	for gate: int in [0, 2, 1, 4, 3, 0]:
		await _through(racer, track.gates[gate])
	expect(laps.laps_done == 0, "all gates in the wrong order count no lap (next is gate %d)" % laps.next_gate)

	# Ranking cannot be won by distance alone.
	expect(racer.ranking() <= track.gates[laps.next_gate] + 3.0, "ranking stops at the missing gate (%.0f m)" % racer.ranking())


func _begin_lap(racer: Racer) -> void:
	await put(racer, race.track.length - 40.0, 0.0, 0.0)
	racer.laps.lap = 0
	racer.laps.laps_done = 0
	racer.laps.next_gate = 0
	racer.laps.last_gate = -1
	racer.laps.missed = false


## Drives the car straight through a gate at 25 m/s.
func _through(racer: Racer, at: float, short: bool = false, backwards: bool = false) -> void:
	var from := at + 7.0 if backwards else at - 7.0
	var pose := race.track.pose_at(from, 0.0, short)
	if backwards:
		pose.basis = pose.basis.rotated(Vector3.UP, PI)
	racer.car.place(pose, 25.0)
	await tick(70)
