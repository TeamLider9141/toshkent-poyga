extends RaceCheck
## Does the choice of ability matter? Four equal bots with different ability plans race each other from rotated grid slots.
## Longer than the other checks. Split it over processes: ... res://tests/balance.tscn -- from=0 races=4

const PLANS := {
	"boost": {use_pulse = false, use_shield = false, use_boost = true, pulse_preference = 0.0},
	"pulse": {use_pulse = true, use_shield = false, use_boost = false, pulse_preference = 1.0},
	"shield+boost": {use_pulse = false, use_shield = true, use_boost = true, pulse_preference = 0.0},
	"all": {use_pulse = true, use_shield = true, use_boost = true, pulse_preference = 0.5},
}


func run() -> void:
	var from := 0
	var races := 4
	var plans: Dictionary = PLANS.duplicate()
	for arg in OS.get_cmdline_user_args():
		match arg.get_slice("=", 0):
			"from": from = int(arg.get_slice("=", 1))
			"races": races = int(arg.get_slice("=", 1))
			# Leaves one plan without any ability, to see what the abilities are worth at all.
			"without": plans[arg.get_slice("=", 1)] = {use_pulse = false, use_shield = false, use_boost = false}
	var totals := {}
	for plan: String in plans:
		totals[plan] = {place = 0, time = 0.0, wins = 0, uses = {&"pulse": 0, &"shield": 0, &"boost": 0}, hits = 0, absorbed = 0, energy = 0.0, left = 0.0}
	for n in range(from, from + races):
		await _one_race(n, plans, totals)
	for plan: String in totals:
		var t: Dictionary = totals[plan]
		note("%-13s mean place %.2f  wins %d  mean time %.2f s  pulse %.1f  shield %.1f  boost %.1f  hits taken %.1f  absorbed %.1f  earned %.0f" % [
			plan, float(t.place) / races, t.wins, t.time / races, float(t.uses[&"pulse"]) / races, float(t.uses[&"shield"]) / races,
			float(t.uses[&"boost"]) / races, float(t.hits) / races, float(t.absorbed) / races, t.energy / races])
	numbers = {from = from, races = races, plans = totals}
	print("DATA ", JSON.stringify(numbers))


func _one_race(n: int, plans: Dictionary, totals: Dictionary) -> void:
	var names := plans.keys()
	var bots: Array[AiProfile] = []
	# The "player" slot is filled by a bot as well, so all four are equal.
	add_race({autopilot = true, random_seed = 1000 + n, player_slot = 3, bots = _three()})
	for i in 4:
		var racer: Racer = race.racers[i]
		# racers 0..2 stand on slots 0..2, racer 3 on slot 3; the plans rotate over the slots.
		var plan: String = names[(i + n) % 4]
		var profile := make_profile({bot_name = plan, pace = 0.98, aggression = 0.5, risk = 0.4, reserve = 20.0, shield_skill = 0.85})
		for key: String in plans[plan]:
			profile.set(key, plans[plan][key])
		racer.bot.profile = profile
		racer.car.set_meta(&"plan", plan)
		bots.append(profile)
	await go()
	var done := await wait_for_finish(150.0)
	expect(done, "race %d finished by all four" % n)
	for racer in race.racers:
		var t: Dictionary = totals[racer.car.get_meta(&"plan")]
		t.place += racer.place
		t.wins += 1 if racer.place == 1 else 0
		t.time += racer.finish_time
		t.hits += racer.abilities.hits_taken
		t.absorbed += racer.abilities.absorbed
		t.energy += racer.energy.total_earned
		t.left += racer.energy.amount
		for id: StringName in t.uses:
			t.uses[id] += racer.abilities.uses[id]
	await remove_race()


func _three() -> Array[AiProfile]:
	var list: Array[AiProfile] = []
	for i in 3:
		list.append(make_profile())
	return list
