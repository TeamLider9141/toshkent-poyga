extends RaceCheck
## Prices, cooldowns, Pulse, Shield and Boost on the real cars. Two or three cars, controlled by the check.

var player: Racer
var rival: Racer


func run() -> void:
	add_race({bots = [make_profile({bot_name = "A"}), make_profile({bot_name = "B"})] as Array[AiProfile], random_seed = 1, laps = 50})
	await go()
	player = race.player
	rival = race.racers[0]
	var third: Racer = race.racers[1]
	for racer in race.racers:
		if racer.bot:
			racer.bot.active = false
	player.player.active = false
	await put(third, 700.0, 0.0, 0.0)
	await _spending()
	await _pulse_hit()
	await _shield()
	await _walls(third)
	await _boost()


func _spending() -> void:
	await put(player, 20.0, 0.0, 0.0)
	await put(rival, 60.0, 0.0, 0.0)
	var manager := player.abilities
	for id: StringName in [&"pulse", &"shield", &"boost"]:
		var ability := manager.find(id)
		await seconds(3.5)
		player.energy.amount = ability.cost + 7.0
		var used := manager.try_use(id)
		expect(used and is_equal_approx(player.energy.amount, 7.0), "%s takes exactly %d energy" % [id, ability.cost])
		var again := manager.try_use(id)
		expect(not again and is_equal_approx(player.energy.amount, 7.0), "%s again at once is refused and costs nothing" % id)
		await seconds(3.5)
		player.energy.amount = ability.cost - 0.01
		var poor := manager.try_use(id)
		expect(not poor and player.energy.amount > 0.0 and is_equal_approx(player.energy.amount, ability.cost - 0.01),
			"%s with 0.01 energy too little is refused" % id)
	# Three buttons in the same tick with energy for one of them.
	await seconds(3.0)
	player.energy.amount = 40.0
	var count := 0
	for id: StringName in [&"boost", &"shield", &"pulse"]:
		count += 1 if manager.try_use(id) else 0
	expect(count == 1 and player.energy.amount >= 0.0, "three abilities in one tick with 40 energy: %d used, %.0f left" % [count, player.energy.amount])
	expect(not player.energy.try_spend(player.energy.amount + 1.0) and not player.energy.try_spend(-5.0), "the pool refuses more than it holds and negative prices")
	# No target: no shot, no price.
	await seconds(3.0)
	await put(rival, 700.0, 3.0, 0.0)
	player.energy.amount = 100.0
	expect(not manager.try_use(&"pulse") and player.energy.amount == 100.0, "Pulse without a target is refused and costs nothing")


## Both cars at speed on the straight, rival 25 m ahead. Returns when the shot has ended.
func _shoot(gap: float = 25.0, at: float = 960.0, speed: float = 45.0) -> Dictionary:
	await put(player, at, 0.0, speed)
	await put(rival, at + gap, 0.0, speed)
	player.energy.amount = 100.0
	var log := {warned_at = -1.0, ended_at = -1.0, result = &"", beeps = 0}
	rival.abilities.warned.connect(func(shot: PulseShot) -> void:
		log.warned_at = 0.0
		shot.finished.connect(func(result: StringName) -> void: log.result = result), CONNECT_ONE_SHOT)
	log.fired = player.abilities.try_use(&"pulse")
	return log


func _hold(speed: float) -> void:
	for racer: Racer in [player, rival]:
		racer.car.throttle_input = clampf((speed - racer.car.speed) * 0.5 + 0.3, 0.0, 1.0)


func _pulse_hit() -> void:
	for gap: float in [8.0, 25.0, 55.0]:
		await seconds(2.6)
		var log := await _shoot(gap)
		var time := 0.0
		while log.result == &"" and time < 4.0:
			_hold(45.0)
			await tick()
			time += 1.0 / 120.0
		var before := rival.progress.offset
		var most := 0.0
		var slip := 0.0
		for i in 240:
			_hold(45.0)
			await tick()
			most = maxf(most, absf(rival.progress.offset - before))
			slip = maxf(slip, absf(rad_to_deg(rival.car.slip_angle)))
		numbers["pulse_%d" % gap] = {warning = time, pushed = most}
		expect(log.warned_at == 0.0 and log.result == &"hit" and time >= 1.29,
			"Pulse from %.0f m: warning at once, arrives after %.2f s, pushes the rival %.1f m aside, slide %.0f deg" % [gap, time, most, slip])
		expect(most > 2.0, "the push takes the rival off its line")


func _shield() -> void:
	# Latest useful moment for a human: raise it 0.25 s before impact.
	await seconds(2.6)
	rival.energy.amount = 50.0
	var log := await _shoot()
	var time := 0.0
	var raised := false
	var absorbed := [0]
	rival.abilities.pulse_absorbed.connect(func(_shot: PulseShot) -> void: absorbed[0] += 1)
	while log.result == &"" and time < 4.0:
		_hold(45.0)
		if time > 1.05 and not raised:
			raised = rival.abilities.try_use(&"shield")
		await tick()
		time += 1.0 / 120.0
	var before := rival.progress.offset
	var most := 0.0
	var energy := rival.energy.amount
	for i in 120:
		_hold(45.0)
		await tick()
		most = maxf(most, absf(rival.progress.offset - before))
	expect(raised and log.result == &"absorbed" and absorbed[0] == 1 and most < 0.3, "Shield raised 0.25 s before impact absorbs the Pulse (pushed %.2f m)" % most)
	expect(is_equal_approx(energy, 30.0), "the Shield cost 20 of 50 energy")
	expect(not rival.abilities.shield_active(), "the Shield is gone after one Pulse, %.1f s before it would run out" % (race.shield.duration - 1.25))

	# Two shots at one shield, 0.2 s apart, both well inside its duration.
	await seconds(2.6)
	await put(player, 960.0, 0.0, 45.0)
	await put(rival, 985.0, 0.0, 45.0)
	var results := []
	var pulse: PulseAbility = race.pulse
	var first := pulse.launch(player, rival)
	first.finished.connect(func(r: StringName) -> void: results.append(r))
	await seconds(0.2)
	var second := pulse.launch(player, rival)
	second.finished.connect(func(r: StringName) -> void: results.append(r))
	rival.abilities.raise_shield(race.shield.duration)
	var hits := rival.abilities.hits_taken
	for i in 240:
		_hold(45.0)
		await tick()
	expect(results == [&"absorbed", &"hit"] and rival.abilities.hits_taken == hits + 1, "two Pulses against one Shield: %s" % [results])

	# A shield that ran out does not protect.
	await seconds(2.6)
	rival.abilities.raise_shield(0.5)
	log = await _shoot()
	time = 0.0
	while log.result == &"" and time < 4.0:
		_hold(45.0)
		await tick()
		time += 1.0 / 120.0
	expect(log.result == &"hit", "a Shield raised too early has run out: %s" % log.result)


func _walls(third: Racer) -> void:
	var pulse: PulseAbility = race.pulse
	await seconds(2.6)
	# Across the infield there are walls in between.
	await put(player, 225.0, -6.0, 0.0)
	await put(rival, 262.0, 6.0, 0.0)
	var nose := (rival.car.global_position - player.car.global_position)
	player.car.place(Transform3D(Basis.looking_at(nose.normalized()), player.car.global_position), 0.0)
	await tick(3)
	expect(pulse.find_target(player) == rival, "rival in plain sight at %.0f m is a target" % nose.length())
	await put(player, 440.0, 0.0, 0.0)
	await put(rival, 520.0, 0.0, 0.0)
	var other := race.track.pose_at(500.0, 0.0, true)
	player.car.place(Transform3D(Basis.looking_at((rival.car.global_position - other.origin).normalized()), other.origin), 0.0)
	await tick(3)
	var distance := player.car.global_position.distance_to(rival.car.global_position)
	expect(distance < pulse.max_range and pulse.find_target(player) == null, "rival %.0f m away behind a wall is not a target" % distance)
	# The wall also stops a shot that is already flying.
	var ends := []
	var hits := rival.abilities.hits_taken
	pulse.launch(player, rival).finished.connect(func(r: StringName) -> void: ends.append(r))
	await seconds(2.0)
	expect(ends == [&"wall"] and rival.abilities.hits_taken == hits, "a shot that meets a wall ends there: %s" % [ends])
	# A third car in the line of fire is not touched.
	await put(player, 960.0, 0.0, 0.0)
	await put(third, 975.0, 0.0, 0.0)
	await put(rival, 990.0, 0.0, 0.0)
	ends.clear()
	var third_hits := third.abilities.hits_taken
	pulse.launch(player, rival).finished.connect(func(r: StringName) -> void: ends.append(r))
	expect(third.abilities.incoming.is_empty(), "only the target is warned")
	await seconds(2.0)
	expect(ends == [&"hit"] and third.abilities.hits_taken == third_hits, "the shot passes a car it did not warn")
	await put(third, 700.0, 0.0, 0.0)


func _boost() -> void:
	await put(rival, 700.0, 3.0, 0.0)
	var runs := []
	for boosted: bool in [false, true]:
		await seconds(2.2)
		await put(player, 930.0, 0.0, 30.0)
		player.energy.amount = 100.0
		if boosted:
			player.abilities.try_use(&"boost")
		var top := 0.0
		var time := 0.0
		while player.progress.total < 100.0 + (930.0 - race.track.length) + 100.0 and time < 10.0:
			player.car.throttle_input = 1.0
			await tick()
			time += 1.0 / 120.0
			top = maxf(top, player.car.speed)
		runs.append([time, top * 3.6])
	numbers.boost = {gain_s = runs[0][0] - runs[1][0], top_kmh = runs[1][1]}
	expect(runs[1][0] < runs[0][0] - 0.3, "Boost from 108 km/h saves %.2f s over 200 m (%.0f instead of %.0f km/h)" % [runs[0][0] - runs[1][0], runs[1][1], runs[0][1]])
