class_name AiTactics
extends Node
## Decides when a bot uses its abilities. It only looks at what a player can see and pays through the same manager.

const THINK_TIME := 0.1

var racer: Racer
var driver: AiDriver

var _think := 0.0
var _random := RandomNumberGenerator.new()
## Planned answer to the shot in flight, s before use. Negative when the bot will not answer.
var _answer := {}


func setup(new_racer: Racer, new_driver: AiDriver, random_seed: int) -> void:
	racer = new_racer
	driver = new_driver
	_random.seed = random_seed
	racer.abilities.warned.connect(_on_warned)


func _on_warned(shot: PulseShot) -> void:
	var profile := driver.profile
	var answers := profile.use_shield and _random.randf() < profile.shield_skill
	_answer[shot] = _random.randf_range(profile.reaction_min, profile.reaction_max) if answers else -1.0
	shot.finished.connect(func(_result: StringName) -> void: _answer.erase(shot))


func _physics_process(delta: float) -> void:
	if racer == null or not driver.active:
		return
	for shot: PulseShot in _answer:
		if _answer[shot] >= 0.0 and shot.flight_time - shot.time_left >= _answer[shot]:
			if not racer.abilities.shield_active():
				racer.abilities.try_use(&"shield")
	_think -= delta
	if _think > 0.0:
		return
	_think = THINK_TIME
	_attack_or_run()


func _attack_or_run() -> void:
	var profile := driver.profile
	var energy := racer.energy.amount
	var keep := profile.reserve if profile.use_shield and _threatened() else 0.0
	# A nearly full tank earns nothing more, so spending gets more attractive.
	var urge := 1.0 + clampf((energy - 70.0) / 15.0, 0.0, 2.0)
	var pulse := racer.abilities.find(&"pulse")
	if profile.use_pulse and energy - pulse.cost >= keep and racer.abilities.obstacle(pulse) == &"":
		var target := (pulse as PulseAbility).find_target(racer)
		if target and not target.abilities.shield_active():
			var gap := racer.car.global_position.distance_to(target.car.global_position)
			# A hit is worth a place only when the rival is within reach. Far away a Boost does more.
			var good := 2.2 if gap < 18.0 else (1.4 if gap < 32.0 else 0.25)
			# A shove costs the most where the target has no room to spare.
			if absf(target.progress.loop.line_curve[target.progress.index]) > 0.01:
				good *= 1.6
			if _random.randf() < THINK_TIME * good * urge * profile.pulse_preference:
				racer.abilities.try_use(&"pulse")
				return
	var boost := racer.abilities.find(&"boost")
	if profile.use_boost and energy - boost.cost >= keep and racer.abilities.obstacle(boost) == &"" and _road_is_clear():
		var gain := 1.0 - racer.car.speed / (boost as BoostAbility).top_speed
		if _random.randf() < THINK_TIME * 6.0 * gain * urge * (1.0 - profile.pulse_preference):
			racer.abilities.try_use(&"boost")


## A rival close behind who can afford a Pulse.
func _threatened() -> bool:
	var length := racer.progress.track.length
	for other in racer.race.racers:
		if other == racer or other.finished:
			continue
		var gap := wrapf(racer.progress.at - other.progress.at, -length * 0.5, length * 0.5)
		if gap > 0.0 and gap < 65.0 and other.energy.amount >= racer.abilities.find(&"pulse").cost:
			return true
	return false


## Straight enough to use the extra speed, and nobody right in front.
func _road_is_clear() -> bool:
	if driver._speed_cap < INF or racer.car.drift_input:
		return false
	var loop := driver.loop
	var index := racer.progress.index_on(loop)
	for k in range(0, 34, 3):
		if absf(loop.line_curve[loop.wrap_index(index + k)]) > 0.0065:
			return false
	return true
