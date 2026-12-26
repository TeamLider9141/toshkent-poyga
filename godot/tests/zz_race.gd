extends RaceCheck
# args: seeds=N power=0/1
func run() -> void:
	var power := false
	var base := 100
	for a in OS.get_cmdline_user_args():
		if a == "power=1": power = true
		if a.begins_with("base="): base = int(a.get_slice("=", 1))
	for n in 3:
		add_race({autopilot = true, powerups = power, random_seed = base + n})
		for r in race.racers:
			for a in OS.get_cmdline_user_args():
				if a.get_slice("=", 0) in r.bot: r.bot.set(a.get_slice("=", 0), float(a.get_slice("=", 1)))
		var logs := {}
		var overtakes := [0]
		var spots := []
		for r in race.racers:
			logs[r] = watch(r)
			r.car.wall_hit.connect(func(i: float) -> void: spots.append("%s:%d@%d%s" % [r.car.driver_name[0], i, r.progress.at, "s" if r.progress.on_short else ""]))
		await go()
		var order: Array = race.ranking.duplicate()
		var car_hits := 0
		var left := 1500
		while left > 0 and not race.racers.all(func(r: Racer) -> bool: return r.finished):
			await tick(12)
			left -= 1
			if race.race_time > 5.0:
				for i in 3:
					if order[i] != race.ranking[i] and order.find(race.ranking[i]) > i: overtakes[0] += 1
			order = race.ranking.duplicate()
		var walls := 0
		var hard := 0
		var mean := 0.0
		for r in race.racers:
			walls += logs[r].wall_hits; hard += logs[r].hard_hits; mean += r.finish_time / 4
		print("SUM seed %d walls %d hard %d mean %.2f passes %d" % [base + n, walls, hard, mean, overtakes[0]])
		print("RES seed %d passes %d big wall hits %s" % [base + n, overtakes[0], spots])
		for r in race.ranking: print("RES   %d %s %.2f %s used %s earned %.0f took %d absorbed %d end %.0f" % [r.place, r.car.driver_name, r.finish_time, logs[r], r.abilities.uses, r.energy.total_earned, r.abilities.hits_taken, r.abilities.absorbed, r.energy.amount])
		await remove_race()
