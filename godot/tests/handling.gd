extends Check
## Handling with power-ups off, on an empty flat pad. Each manoeuvre drives its own car through the normal controls.

const KMH := 1.0 / 3.6

var _open := 0


func run() -> void:
	add_pad()
	for job: Callable in [_launch, _braking.bind(100.0, 200.0), _braking.bind(180.0, 260.0), _steps, _drift, _drift_idle, _slalom, _brake_in_turn]:
		_start(job)
	while _open > 0:
		await tick()


func _start(job: Callable) -> void:
	_open += 1
	await job.call()
	_open -= 1


func _launch() -> void:
	var car := add_car(Vector3.ZERO)
	await seconds(0.5)
	car.throttle_input = 1.0
	var time := 0.0
	var to_100 := 0.0
	var spin := 0.0
	while time < 22.0:
		await tick()
		time += 1.0 / 120.0
		spin = maxf(spin, car.wheel_slip[2])
		if to_100 == 0.0 and car.speed >= 100 * KMH:
			to_100 = time
	numbers.launch = {to_100 = to_100, top_kmh = car.speed * 3.6, peak_slip = spin, drift_m = absf(car.global_position.x)}
	expect(to_100 > 2.5 and to_100 < 4.5, "0-100 km/h in %.2f s, top speed %.0f km/h, peak wheel slip %.2f of the grip peak" % [to_100, car.speed * 3.6, spin])
	expect(absf(car.global_position.x) < 0.5, "launch runs straight (%.2f m sideways over %.0f m)" % [car.global_position.x, -car.global_position.z])
	car.queue_free()


func _braking(kmh: float, x: float) -> void:
	var car := add_car(Vector3(x, 0, 0), kmh * KMH + 2.0)
	await seconds(0.4)
	car.throttle_input = 0.0
	while car.speed > kmh * KMH:
		await tick()
	var from := car.global_position
	car.brake_input = 1.0
	var slip := 0.0
	while car.speed > 0.3:
		await tick()
		slip = maxf(slip, maxf(car.wheel_slip[0], car.wheel_slip[2]))
		if car.speed < 5.0:
			car.brake_input = 1.0
	var distance := car.global_position.distance_to(from)
	var g := pow(kmh * KMH, 2.0) / (2.0 * distance * 9.81)
	numbers["brake_%d" % kmh] = {distance = distance, mean_g = g, peak_slip = slip}
	expect(g > 1.1, "%d-0 km/h in %.1f m (mean %.2f g, peak slip %.2f of the grip peak, %.2f m sideways)" % [kmh, distance, g, slip, car.global_position.x - x])
	car.queue_free()


func _steps() -> void:
	var results := {}
	for kmh: float in [60.0, 100.0, 150.0, 195.0]:
		var car := add_car(Vector3(-600, 0, 0), kmh * KMH)
		await seconds(0.5)
		var peak := 0.0
		var angle := 0.0
		var log: PackedFloat32Array = []
		for i in 300:
			car.steer_input = 1.0
			# Hold the entry speed so that only the steering is measured.
			car.throttle_input = clampf((kmh * KMH - car.speed) * 0.5 + 0.25, 0.0, 1.0)
			await tick()
			log.append(car.yaw_rate)
			peak = maxf(peak, car.yaw_rate)
			angle = maxf(angle, absf(car.slip_angle))
		var steady := 0.0
		for i in range(200, 300):
			steady += log[i] / 100.0
		var rise := 0.0
		for i in log.size():
			if log[i] >= steady * 0.9:
				rise = (i + 1) / 120.0
				break
		var over := (peak / steady - 1.0) * 100.0
		var g := steady * car.speed / 9.81
		results["%d" % kmh] = {yaw = steady, overshoot_pct = over, rise = rise, lateral_g = g, slip_deg = rad_to_deg(angle)}
		expect(over < 15.0 and rise < 0.35 and angle < 0.2, "full steer at %d km/h: %.2f g, 90%% yaw in %.2f s, overshoot %.0f%%, body slip %.1f deg" % [kmh, g, rise, over, rad_to_deg(angle)])
		car.queue_free()
	numbers.steps = results


## The main move: turn in, hold the button, then let go.
func _drift() -> void:
	var results := {}
	for kmh: float in [70.0, 95.0, 120.0]:
		var car := add_car(Vector3(-1200, 0, 0), kmh * KMH)
		await seconds(0.3)
		car.steer_input = 1.0
		car.throttle_input = 1.0
		car.drift_input = true
		var enter := 0.0
		for i in 300:
			await tick()
			if enter == 0.0 and car.slip_angle > deg_to_rad(20.0):
				enter = (i + 1) / 120.0
		var held := rad_to_deg(car.slip_angle)
		var speed := car.speed
		var radius := speed * speed / maxf(0.1, car.lateral_accel)
		# Ease the wheel in to check that the angle follows the input.
		car.steer_input = 0.5
		await seconds(1.0)
		var half := rad_to_deg(car.slip_angle)
		var wide := car.speed * car.speed / maxf(0.1, car.lateral_accel)
		var before := car.speed
		car.drift_input = false
		car.steer_input = 0.0
		var recover := 0.0
		var swing := 0.0
		for i in 240:
			await tick()
			if absf(car.slip_angle) > deg_to_rad(5.0):
				recover = (i + 1) / 120.0
			swing = minf(swing, rad_to_deg(car.slip_angle))
		results["%d" % kmh] = {enter = enter, angle = held, radius = radius, speed_kept = speed / (kmh * KMH), half_angle = half, half_radius = wide, recover = recover, counter_swing = swing}
		expect(enter > 0.0 and enter < 0.6 and held > 25.0 and held < 48.0,
			"drift at %d km/h: 20 deg after %.2f s, holds %.0f deg, radius %.0f m, keeps %.0f%% of speed after 2.5 s" % [kmh, enter, held, radius, speed / (kmh * KMH) * 100.0])
		expect(half < held - 8.0 and wide > radius, "half steer: %.0f deg, radius %.0f m" % [half, wide])
		expect(recover < 0.8 and swing > -12.0, "drift recovery: straight %.2f s after release, swings %.0f deg the other way" % [recover, swing])
		car.queue_free()
	numbers.drift = results


## The button alone, with no steering, must not unsettle the car.
func _drift_idle() -> void:
	var car := add_car(Vector3(-1800, 0, 0), 30.0)
	car.throttle_input = 1.0
	car.drift_input = true
	var worst := 0.0
	for i in 240:
		await tick()
		worst = maxf(worst, absf(rad_to_deg(car.slip_angle)))
	expect(worst < 4.0, "drift button without steering: %.1f deg at most" % worst)
	car.queue_free()


func _slalom() -> void:
	var car := add_car(Vector3(600, 0, 0), 150 * KMH)
	var worst := 0.0
	for i in 720:
		car.steer_input = 1.0 if (i / 84) % 2 == 0 else -1.0
		car.throttle_input = 0.6
		await tick()
		worst = maxf(worst, absf(rad_to_deg(car.slip_angle)))
	car.steer_input = 0.0
	await seconds(1.0)
	numbers.slalom = {worst_deg = worst, after_deg = absf(rad_to_deg(car.slip_angle))}
	expect(worst < 14.0 and absf(car.yaw_rate) < 0.05, "slalom at 150 km/h: body slip %.1f deg at most, settles after" % worst)
	car.queue_free()


func _brake_in_turn() -> void:
	var car := add_car(Vector3(1000, 0, 0), 130 * KMH)
	car.steer_input = 1.0
	car.throttle_input = 0.3
	await seconds(1.0)
	car.throttle_input = 0.0
	car.brake_input = 1.0
	var worst := 0.0
	# Below 8 m/s a large angle is only the geometry of full lock.
	while car.speed > 8.0:
		await tick()
		worst = maxf(worst, absf(rad_to_deg(car.slip_angle)))
	numbers.brake_in_turn = {worst_deg = worst}
	expect(worst < 15.0, "full brake in a corner at 130 km/h: body slip %.1f deg at most, no spin" % worst)
	car.queue_free()
