extends RaceCheck
## Drives the player's car only through the input actions, the way a pad or the keys would, in the shipped main scene.

## Stands in for the car: the bot writes its wishes here, and the check turns them into input actions.
class Wishes:
	var steer_input := 0.0
	var throttle_input := 0.0
	var brake_input := 0.0
	var drift_input := false


func run() -> void:
	for keys: bool in [false, true]:
		await _laps(keys)
	await _buttons()


func _laps(keys: bool) -> void:
	add_race({bots = [] as Array[AiProfile], laps = 2, random_seed = 1})
	var racer := race.player
	var log := watch(racer)
	expect(race.state == RaceManager.State.READY, "the game waits on the start screen")
	await _tap(&"start_race")
	expect(race.state == RaceManager.State.COUNTDOWN, "Enter starts the countdown")
	while race.state != RaceManager.State.RACING:
		Input.action_press(&"accelerate")
		await tick()
	expect(racer.car.speed < 0.2, "no jump start during the countdown")
	var wishes := Wishes.new()
	var bot := add_bot(racer, {pace = 0.95 if keys else 1.0, drift_until = 60.0, risk = -5.0})
	bot.controls = wishes
	var time := 0.0
	var pressed := 0.0
	while not racer.finished and time < 90.0:
		if keys:
			# A finger on a key: full lock or nothing, changed at most every 0.05 s.
			if fmod(time, 0.05) < 1.0 / 120.0:
				var wish := wishes.steer_input
				pressed = signf(wish) if absf(wish) > 0.5 or absf(wish) > 0.2 and int(time * 20.0) % 2 == 0 else 0.0
			_axis(pressed)
			_hold(&"accelerate", 1.0 if wishes.throttle_input > 0.3 else 0.0)
			_hold(&"brake", 1.0 if wishes.brake_input > 0.3 else 0.0)
		else:
			_axis(_unshape(wishes.steer_input, racer.player))
			_hold(&"accelerate", wishes.throttle_input)
			_hold(&"brake", wishes.brake_input)
		_hold(&"drift", 1.0 if wishes.drift_input else 0.0)
		await tick()
		time += 1.0 / 120.0
	var title := "keys" if keys else "pad"
	numbers[title] = {laps = log.laps, walls = log.wall_hits, earned = racer.energy.total_earned}
	expect(racer.finished and log.hard_hits == 0 and log.resets == 0, "two laps with %s only: %s s, %d wall touches, %.0f energy earned" % [title, log.laps, log.wall_hits, racer.energy.total_earned])
	for action: StringName in [&"steer_left", &"steer_right", &"accelerate", &"brake", &"drift"]:
		Input.action_release(action)
	await remove_race()


## Ability keys, the warning, and the reset key.
func _buttons() -> void:
	add_race({random_seed = 1})
	await go()
	for racer in race.racers:
		if racer.bot:
			racer.bot.active = false
	var player := race.player
	var rival := race.racers[2]
	var hud: Hud = race.get_node("Hud")
	await put(rival, 960.0, 0.0, 0.0)
	await put(player, 985.0, 0.0, 0.0)
	player.energy.amount = 60.0
	(race.pulse as PulseAbility).launch(rival, player)
	await seconds(0.5)
	expect(hud.get_node("%Warning").visible and hud.get_node("%WarningHelp").text.contains("K"), "HUD warns: \"%s %s\"" % [hud.get_node("%WarningText").text, hud.get_node("%WarningHelp").text])
	await _tap(&"use_shield")
	expect(player.abilities.shield_active() and is_equal_approx(player.energy.amount, 60.0 - race.shield.cost), "K raises the Shield (%.0f energy left)" % player.energy.amount)
	await seconds(1.2)
	expect(player.abilities.absorbed == 1 and player.abilities.hits_taken == 0, "the Shield raised by key takes the Pulse")
	expect(not hud.get_node("%Warning").visible, "the warning disappears")
	player.energy.amount = 60.0
	await _tap(&"use_boost")
	expect(player.car.boost_time > 0.0 and is_equal_approx(player.energy.amount, 60.0 - race.boost.cost), "L starts the Boost")
	await seconds(2.5)
	await put(player, 950.0, 0.0, 0.0)
	await put(rival, 970.0, 0.0, 0.0)
	player.energy.amount = 60.0
	await _tap(&"use_pulse")
	expect(rival.abilities.incoming.size() == 1 and is_equal_approx(player.energy.amount, 60.0 - race.pulse.cost), "J fires the Pulse at the rival ahead")
	player.energy.amount = 3.0
	await seconds(2.8)
	await _tap(&"use_boost")
	expect(player.energy.amount == 3.0 and player.car.boost_time == 0.0, "L without energy does nothing")
	await put(player, 950.0, 6.0, 0.0, 1.5)
	await _tap(&"reset_car")
	await tick(5)
	var facing := -player.car.global_basis.z.dot(player.progress.loop.tangents[player.progress.index])
	expect(facing > 0.99 and absf(player.progress.offset) < 3.0, "R puts the car back on the road, facing forwards")


func _tap(action: StringName) -> void:
	var event := InputEventAction.new()
	event.action = action
	event.pressed = true
	Input.parse_input_event(event)
	await tick(3)
	event = event.duplicate()
	event.pressed = false
	Input.parse_input_event(event)
	await tick(3)


func _hold(action: StringName, strength: float) -> void:
	if strength > 0.0:
		Input.action_press(action, strength)
	else:
		Input.action_release(action)


func _axis(value: float) -> void:
	_hold(&"steer_left", maxf(0.0, value))
	_hold(&"steer_right", maxf(0.0, -value))


## The stick position that gives this steering after dead zone and curve.
func _unshape(value: float, driver: PlayerDriver) -> float:
	if absf(value) < 0.001:
		return 0.0
	return signf(value) * (pow(absf(value), 1.0 / driver.stick_curve) * (1.0 - driver.deadzone) + driver.deadzone)
