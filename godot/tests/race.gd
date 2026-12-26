extends RaceCheck
## A whole race of the shipped main scene, with a bot in the player's seat. Checks the energy books of every car on every tick.


func run() -> void:
	add_race({autopilot = true, random_seed = 7})
	var logs := {}
	var starts := {}
	var shots := {hit = 0, absorbed = 0, wall = 0, lost = 0}
	var short_laps := {}
	for racer in race.racers:
		logs[racer] = watch(racer)
		starts[racer] = racer.energy.amount
		racer.abilities.warned.connect(func(shot: PulseShot) -> void:
			shot.finished.connect(func(result: StringName) -> void: shots[String(result)] += 1))
	await go()
	var order: Array[Racer] = race.ranking.duplicate()
	var changes := 0
	var attempts := 0
	var was_passing := {}
	var worst_book := 0.0
	var lowest := INF
	var highest := 0.0
	var time := 0.0
	while time < 150.0 and not race.racers.all(func(racer: Racer) -> bool: return racer.finished):
		await tick()
		time += 1.0 / 120.0
		for racer in race.racers:
			var pool := racer.energy
			worst_book = maxf(worst_book, absf(starts[racer] + pool.total_earned - pool.total_spent - pool.amount))
			lowest = minf(lowest, pool.amount)
			highest = maxf(highest, pool.amount)
			if racer.bot.passing and not was_passing.get(racer, false):
				attempts += 1
			was_passing[racer] = racer.bot.passing != null
			if racer.progress.on_short and absf(racer.progress.at - race.track.gates[3]) < 20.0:
				short_laps["%s %d" % [racer.car.driver_name, racer.laps.lap]] = true
		if time > 4.0 and race.ranking != order:
			changes += 1
		order = race.ranking.duplicate()
	var uses := {&"pulse": 0, &"shield": 0, &"boost": 0}
	for racer in race.ranking:
		for id: StringName in uses:
			uses[id] += racer.abilities.uses[id]
		note("%d. %-10s %6.2f s  laps %s  earned %.0f spent %.0f  uses %s  walls %d  resets %d" % [racer.place, racer.car.driver_name,
			racer.finish_time, logs[racer].laps, racer.energy.total_earned, racer.energy.total_spent, racer.abilities.uses.values(), logs[racer].wall_hits, logs[racer].resets])
	expect(race.racers.all(func(racer: Racer) -> bool: return racer.finished and racer.laps.laps_done == race.laps), "all four finish %d valid laps in %.0f s" % [race.laps, race.race_time])
	expect(worst_book < 0.01 and lowest >= 0.0 and highest <= 100.0, "energy books balance for every car (error %.4f), always between %.0f and %.0f" % [worst_book, lowest, highest])
	expect(uses.values().min() > 0, "bots use every ability: %s; Pulses: %s" % [uses, shots])
	expect(attempts > 0 and changes > 0, "%d overtaking attempts, %d changes of order" % [attempts, changes])
	expect(short_laps.size() > 0 and short_laps.size() < 12, "short route taken in %d of 12 laps" % short_laps.size())
	expect(race.state == RaceManager.State.FINISHED, "race ends in the results state")
	numbers = {uses = uses, shots = shots, attempts = attempts, changes = changes, short_laps = short_laps.size()}
