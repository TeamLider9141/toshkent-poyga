class_name RaceCheck
extends Check
## Base for checks that run the real main scene.

const MAIN := preload("res://scenes/main.tscn")

var race: RaceManager


func add_race(settings: Dictionary = {}) -> RaceManager:
	race = MAIN.instantiate()
	for key: String in settings:
		race.set(key, settings[key])
	_override()
	add_child(race)
	return race


func remove_race() -> void:
	race.queue_free()
	await tick(3)


## Starts and waits until the cars are released.
func go() -> void:
	race.start()
	while race.state != RaceManager.State.RACING:
		await tick()


func make_profile(settings: Dictionary = {}) -> AiProfile:
	var profile := AiProfile.new()
	for key: String in settings:
		profile.set(key, settings[key])
	return profile


## Counts wall hits, resets and energy per racer while a race runs.
func watch(racer: Racer) -> Dictionary:
	var log := {wall_hits = 0, hard_hits = 0, resets = 0, laps = []}
	racer.car.wall_hit.connect(func(impact: float) -> void:
		log.wall_hits += 1
		if impact > 6.0:
			log.hard_hits += 1)
	racer.laps.lap_completed.connect(func(_lap: int, time: float) -> void: log.laps.append(snappedf(time, 0.01)))
	race.racer_reset.connect(func(who: Racer) -> void:
		if who == racer:
			log.resets += 1)
	return log


func wait_for_finish(limit: float) -> bool:
	var left := limit
	while left > 0.0:
		await tick(12)
		left -= 0.1
		if race.racers.all(func(racer: Racer) -> bool: return racer.finished):
			return true
	return false


## A race with only the player's car, released and controlled by the check itself.
func add_solo(settings: Dictionary = {}) -> Racer:
	add_race({bots = [] as Array[AiProfile], random_seed = 1}.merged(settings, true))
	await go()
	race.player.player.active = false
	return race.player


## Puts a racer on the main loop and clears its history, so that a check starts from a known state.
func put(racer: Racer, at: float, offset: float, speed: float, turn: float = 0.0, use_short: bool = false) -> void:
	var pose := race.track.pose_at(at, offset, use_short)
	pose.basis = pose.basis.rotated(Vector3.UP, turn)
	racer.car.steer_input = 0.0
	racer.car.throttle_input = 0.0
	racer.car.brake_input = 0.0
	racer.car.drift_input = false
	racer.car.place(pose, speed)
	await tick(2)
	racer.progress.restart()


## A bot driver for a car that has none, for example the player's.
func add_bot(racer: Racer, settings: Dictionary = {}) -> AiDriver:
	var bot := AiDriver.new()
	bot.profile = make_profile(settings)
	racer.car.add_child(bot)
	bot.setup(racer, 1)
	bot.active = true
	return bot


## Settings for sweeps: ... res://tests/recovery.tscn -- pulse.side_speed=4.5 drift_rules.energy_per_metre=0.5
func _override() -> void:
	for arg in OS.get_cmdline_user_args():
		if not (arg.contains(".") and arg.get_slice("=", 0).contains(".")):
			continue
		var where := arg.get_slice("=", 0).split(".")
		var data: Resource = race.get(where[0])
		if data == null or not where[1] in data:
			expect(false, "unknown setting in the arguments: " + arg)
			continue
		data.set(where[1], str_to_var(arg.get_slice("=", 1)))
