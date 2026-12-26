class_name Car
extends RigidBody3D
## Raycast car: four suspension rays, one tyre model for grip and drift, all forces applied in _integrate_forces.
## Origin is on the ground under the centre of the car, forward is -Z. Steering and yaw are positive to the left.

signal wall_hit(impact_speed: float)
signal car_hit(other: Car, impact_speed: float)
signal respawned

const LAYER_GROUND := 1
const LAYER_WALL := 2
const LAYER_CAR := 4
const GRAVITY := 9.81
const LOW_SPEED := 3.0
const NEVER := 1000.0

@export var stats: CarStats
@export var body_color: Color = Color(0.95, 0.25, 0.3)
@export var driver_name: String = "Haydovchi"

# Controls. Drivers (player, bot, tests) only write these.
var steer_input := 0.0
var throttle_input := 0.0
var brake_input := 0.0
var drift_input := false
## False during the countdown: the car holds its brakes.
var engine_on := true

# Read-only state for the energy rules, bots, HUD, sound and tests.
var speed := 0.0
var forward_speed := 0.0
## Angle between the nose and the direction of travel, rad. Positive when the nose points left of travel.
var slip_angle := 0.0
var yaw_rate := 0.0
var lateral_accel := 0.0
var steer_angle := 0.0
var drift_amount := 0.0
var grounded_wheels := 0
var wheels_on_grass := 0
var wall_contact_age := NEVER
var car_contact_age := NEVER
var pulse_hit_age := NEVER
var reversing := false
var wheel_spin := PackedFloat32Array([0, 0, 0, 0])
var wheel_length := PackedFloat32Array([0, 0, 0, 0])
var wheel_slip := PackedFloat32Array([0, 0, 0, 0])
var wheel_load := PackedFloat32Array([0, 0, 0, 0])

# Timed effects set by abilities.
var boost_time := 0.0
var boost_accel := 0.0
var boost_top_speed := 0.0
var grip_loss_time := 0.0
var grip_loss_factor := 1.0

var _curve_b := 1.0
var _spring := 0.0
var _damper := 0.0
var _rest_length := 0.0
var _reverse_timer := 0.0
var _last_course := 0.0
var _course_rate := 0.0
var _last_velocity := Vector3.ZERO
var _wall_normal := Vector3.ZERO
var _teleport: Variant = null
var _ray := PhysicsRayQueryParameters3D.new()


func _ready() -> void:
	setup()


## Reads the stats again. Call after changing them at run time.
func setup() -> void:
	mass = stats.mass
	inertia = stats.inertia
	center_of_mass_mode = RigidBody3D.CENTER_OF_MASS_MODE_CUSTOM
	center_of_mass = Vector3(0.0, stats.com_height, 0.0)
	continuous_cd = true
	can_sleep = false
	contact_monitor = true
	max_contacts_reported = 8
	collision_layer = LAYER_CAR
	collision_mask = LAYER_GROUND | LAYER_WALL | LAYER_CAR
	linear_damp_mode = RigidBody3D.DAMP_MODE_REPLACE
	angular_damp_mode = RigidBody3D.DAMP_MODE_REPLACE
	linear_damp = 0.0
	angular_damp = 0.0
	var corner := stats.mass * 0.25
	_spring = corner * pow(TAU * stats.spring_hz, 2.0)
	_damper = 2.0 * stats.damping_ratio * sqrt(_spring * corner)
	_rest_length = stats.wheel_travel + stats.wheel_radius
	_curve_b = _peak_at_one(stats.curve_c, stats.curve_e)
	_ray.collision_mask = LAYER_GROUND
	_ray.exclude = [get_rid()]


## Local position of a wheel centre at rest. 0 front left, 1 front right, 2 rear left, 3 rear right.
func wheel_position(i: int) -> Vector3:
	return Vector3(
		(-0.5 if i % 2 == 0 else 0.5) * stats.track_width,
		stats.wheel_radius,
		-stats.front_axle if i < 2 else stats.rear_axle)


## Puts the car somewhere with a given forward speed. Safe to call at any time.
func place(at: Transform3D, forward: float = 0.0) -> void:
	_teleport = [at, forward]
	global_transform = at
	linear_velocity = -at.basis.z * forward
	angular_velocity = Vector3.ZERO
	reset_physics_interpolation()


func start_boost(accel: float, top_speed: float, duration: float) -> void:
	boost_accel = accel
	boost_top_speed = top_speed
	boost_time = duration


## A Pulse hit: sideways shove, a twist and a short loss of grip. side is +1 for left, -1 for right.
func shove(side: float, side_speed: float, twist: float, speed_loss: float, grip_factor: float, grip_time: float) -> void:
	apply_central_impulse((-global_basis.x * side * side_speed - linear_velocity * speed_loss) * mass)
	apply_torque_impulse(global_basis.y * side * twist * stats.inertia.y)
	grip_loss_factor = grip_factor
	grip_loss_time = grip_time
	boost_time = 0.0
	pulse_hit_age = 0.0


func is_drifting() -> bool:
	return drift_amount > 0.5 and absf(slip_angle) > 0.17


func _integrate_forces(state: PhysicsDirectBodyState3D) -> void:
	var dt := state.step
	if _teleport != null:
		var at: Transform3D = _teleport[0]
		var forward: float = _teleport[1]
		_teleport = null
		state.transform = at
		state.linear_velocity = -at.basis.z * forward
		state.angular_velocity = Vector3.ZERO
		wheel_spin.fill(forward / stats.wheel_radius)
		_last_velocity = state.linear_velocity
		_last_course = atan2(-state.linear_velocity.x, -state.linear_velocity.z)
		_course_rate = 0.0
		drift_amount = 0.0
		steer_angle = 0.0
		reversing = false
		boost_time = 0.0
		grip_loss_time = 0.0
		wall_contact_age = NEVER
		pulse_hit_age = NEVER

	var basis_now := state.transform.basis
	var up := basis_now.y
	var fwd := -basis_now.z
	var left := -basis_now.x
	var velocity := state.linear_velocity
	var com := state.center_of_mass
	forward_speed = velocity.dot(fwd)
	var side_speed := velocity.dot(left)
	speed = Vector2(velocity.x, velocity.z).length()
	yaw_rate = state.angular_velocity.dot(up)
	slip_angle = -atan2(side_speed, forward_speed) if speed > 1.5 and not reversing else 0.0
	_track_course(velocity, dt)
	lateral_accel = lerpf(lateral_accel, _course_rate * speed, 1.0 - exp(-dt / 0.05))
	_tick_timers(dt)
	_read_contacts(state, fwd, up)
	var pedals := _pedals(dt)
	var gas: float = pedals.x
	var brake: float = pedals.y
	_update_drift(dt)
	_update_steering(side_speed, dt)

	# Suspension.
	var space := state.get_space_state()
	var hits: Array[Dictionary] = []
	var compression := PackedFloat32Array([0, 0, 0, 0])
	grounded_wheels = 0
	wheels_on_grass = 0
	for i in 4:
		var top := state.transform * (wheel_position(i) + Vector3(0.0, stats.wheel_travel, 0.0))
		_ray.from = top
		_ray.to = top - up * (_rest_length + 0.12)
		var hit := space.intersect_ray(_ray)
		hits.append(hit)
		if hit.is_empty():
			wheel_length[i] = stats.wheel_travel + 0.12
			continue
		var length: float = top.distance_to(hit.position)
		compression[i] = _rest_length - length + mass * GRAVITY * 0.25 / _spring
		wheel_length[i] = length - stats.wheel_radius
	var static_load := (mass * GRAVITY + stats.downforce * forward_speed * forward_speed) * 0.25
	var grip_now := stats.grip * (grip_loss_factor if grip_loss_time > 0.0 else 1.0)
	var mean_rear_spin := (wheel_spin[2] + wheel_spin[3]) * 0.5
	for i in 4:
		wheel_load[i] = 0.0
		wheel_slip[i] = 0.0
		if hits[i].is_empty() or compression[i] <= 0.0:
			wheel_spin[i] = lerpf(wheel_spin[i], forward_speed / stats.wheel_radius, dt * 2.0)
			continue
		grounded_wheels += 1
		var point: Vector3 = hits[i].position
		var normal: Vector3 = hits[i].normal
		var arm := point - state.transform.origin
		var point_velocity := velocity + state.angular_velocity.cross(arm - com)
		var other := i ^ 1
		var load_force := _spring * compression[i] - _damper * point_velocity.dot(normal) \
			+ stats.anti_roll * _spring * (compression[i] - compression[other])
		load_force = clampf(load_force, 0.0, static_load * 4.0)
		wheel_load[i] = load_force
		state.apply_force(normal * load_force, arm)

		# Tyre.
		var is_front := i < 2
		var heading := fwd.rotated(up, steer_angle) if is_front else fwd
		heading = (heading - normal * heading.dot(normal)).normalized()
		var across := normal.cross(heading)
		var vx := point_velocity.dot(heading)
		var vy := point_velocity.dot(across)
		var on_grass: bool = hits[i].collider.has_meta(&"grass")
		var mu := grip_now
		if not is_front:
			mu *= stats.rear_grip_bias * lerpf(1.0, stats.drift_rear_grip, drift_amount)
		mu *= clampf(1.0 - stats.load_sensitivity * (load_force / static_load - 1.0), 0.6, 1.15)
		var roll_drag := stats.rolling_drag
		if on_grass:
			mu *= stats.grass_grip
			roll_drag += stats.grass_drag
			wheels_on_grass += 1
		var drive := gas * _drive_force() * (stats.front_drive_share if is_front else 1.0 - stats.front_drive_share) * 0.5
		if reversing:
			drive = -drive
		var spin_link := 0.0 if is_front else (wheel_spin[i] - mean_rear_spin) * 55.0
		var force := _tyre_force(i, vx, vy, mu * load_force, drive, brake, roll_drag * load_force, spin_link, gas, dt)
		var lift := normal * stats.com_height * (1.0 - stats.roll_influence)
		state.apply_force(heading * force.x + across * force.y, arm + lift)

	# Air drag, downforce, boost.
	state.apply_central_force(-velocity * velocity.length() * stats.drag)
	if grounded_wheels > 0:
		state.apply_central_force(-up * stats.downforce * forward_speed * forward_speed)
	if boost_time > 0.0 and engine_on:
		var room := clampf((boost_top_speed - forward_speed) / 4.0, 0.0, 1.0)
		state.apply_central_force(fwd * boost_accel * mass * room)
	_yaw_assist(state, side_speed, up)


func _drive_force() -> float:
	var v := absf(forward_speed)
	if reversing:
		return 0.0 if v > stats.reverse_speed else stats.max_drive_force * 0.6
	return minf(stats.max_drive_force, stats.power_kw * 1000.0 / maxf(v, 1.0))


## Longitudinal (x) and lateral (y) force of one tyre. Slip is combined, so braking or power takes grip from cornering.
func _tyre_force(i: int, vx: float, vy: float, limit: float, drive: float, brake: float, roll: float,
		spin_link: float, gas: float, dt: float) -> Vector2:
	var radius := stats.wheel_radius
	var reference := maxf(absf(vx), LOW_SPEED)
	var kappa := (wheel_spin[i] * radius - vx) / reference
	var tangent := vy / reference
	var sx := kappa / stats.peak_slip_ratio
	var sy := tangent / stats.peak_slip_angle
	var slip := sqrt(sx * sx + sy * sy)
	var stiffness := limit * _curve(slip) / slip if slip > 1e-5 else limit * _curve(1e-3) / 1e-3
	wheel_slip[i] = slip if speed > 2.0 else 0.0
	var fx := stiffness * sx
	var fy := -stiffness * sy
	# Wheel spin changes much faster than the car, so its step is solved implicitly.
	var wheel_inertia := 1.1 + mass / 2500.0
	var slope := stiffness / stats.peak_slip_ratio * radius / reference
	var over := (absf(kappa) - stats.peak_slip_ratio) / stats.peak_slip_ratio
	var torque := drive * radius
	if torque * kappa > 0.0:
		torque *= lerpf(1.0, clampf(1.0 - over * 1.6, 0.12, 1.0), stats.slip_control)
	if gas <= 0.0 and absf(vx) > 2.0 and i >= 2:
		torque -= signf(vx) * stats.engine_braking * 0.5 * radius
	torque -= spin_link
	var stopping := brake * limit * radius * stats.brake_strength
	stopping *= lerpf(1.0, clampf(1.0 - over * 1.4, 0.05, 1.0), stats.slip_control)
	stopping += roll * radius
	var effective := wheel_inertia + dt * radius * slope
	var spin := wheel_spin[i] + dt * (torque - fx * radius) / effective
	var brake_step := dt * stopping / effective
	spin = 0.0 if absf(spin) <= brake_step else spin - signf(spin) * brake_step
	fx = clampf(fx + slope * (spin - wheel_spin[i]), -limit, limit)
	wheel_spin[i] = spin
	return Vector2(fx, fy)


func _curve(slip: float) -> float:
	var x := _curve_b * slip
	return sin(stats.curve_c * atan(x - stats.curve_e * (x - atan(x))))


## Finds B so that the curve peaks exactly at slip = 1. The peak values in the stats then mean what they say.
func _peak_at_one(c: float, e: float) -> float:
	var goal := tan(PI * 0.5 / c)
	var low := 0.1
	var high := 50.0
	for n in 50:
		var mid := (low + high) * 0.5
		if mid - e * (mid - atan(mid)) < goal:
			low = mid
		else:
			high = mid
	return low


func _pedals(dt: float) -> Vector2:
	if not engine_on:
		return Vector2(0.0, 1.0)
	var gas := clampf(throttle_input, 0.0, 1.0)
	var brake := clampf(brake_input, 0.0, 1.0)
	if brake > 0.1 and gas < 0.05 and speed < 0.8:
		_reverse_timer += dt
		if _reverse_timer > 0.2:
			reversing = true
	elif not reversing:
		_reverse_timer = 0.0
	if reversing and (gas > 0.05 or brake < 0.05):
		reversing = false
		_reverse_timer = 0.0
	if reversing:
		return Vector2(brake, 0.0)
	if gas > 0.05 and forward_speed < -0.8:
		return Vector2(0.0, 1.0)
	return Vector2(gas, brake)


func _update_drift(dt: float) -> void:
	var wants := drift_input and forward_speed > stats.drift_min_speed and grounded_wheels >= 3 and engine_on
	if wants:
		drift_amount = move_toward(drift_amount, 1.0, dt / stats.drift_enter_time)
	else:
		drift_amount = move_toward(drift_amount, 0.0, dt / stats.drift_release_time)


func _update_steering(side_speed: float, dt: float) -> void:
	var v := absf(forward_speed)
	var lock := deg_to_rad(stats.max_steer_deg)
	var peak := atan(stats.peak_slip_angle)
	# Direction in which the front axle really moves, seen from the car.
	var front_course := atan2(side_speed + yaw_rate * stats.front_axle, v) if v > 1.0 else 0.0
	# At speed the lock shrinks to the turn the tyres can hold. Without this the yaw rate overshoots.
	var wheelbase := stats.front_axle + stats.rear_axle
	var limit := minf(lock, atan(wheelbase * stats.grip * GRAVITY / (v * v + 1.0)) + stats.steer_margin)
	var wish := clampf(steer_input, -1.0, 1.0)
	var target := wish * limit
	if forward_speed > 0.0:
		var free := peak * (1.0 + 3.0 * clampf(1.0 - v / 9.0, 0.0, 1.0))
		target = clampf(target, front_course - free, front_course + free)
		# In a drift the front wheels follow the direction of travel and the input decides how hard they pull.
		target = lerpf(target, front_course + wish * peak, drift_amount)
	target = clampf(target, -lock - 0.1, lock + 0.1)
	var rate := stats.steer_rate if absf(wish) > 0.05 else stats.steer_return_rate
	rate = lerpf(rate, 9.0, drift_amount)
	steer_angle = move_toward(steer_angle, target, rate * dt)


func _yaw_assist(state: PhysicsDirectBodyState3D, side_speed: float, up: Vector3) -> void:
	if grounded_wheels < 3:
		var tilt := up.cross(Vector3.UP)
		var tumble := state.angular_velocity - up * yaw_rate
		state.apply_torque((tilt * stats.upright - tumble * stats.upright_damping) * stats.inertia.x)
		return
	# At speed the tyres alone barely damp the swing between nose and direction of travel, so the yaw rate
	# overshoots and rocks. This damps only the change of that angle; a steady corner is not affected.
	var turn := -stats.yaw_damping * (yaw_rate - _course_rate) * (1.0 - drift_amount) if forward_speed > 8.0 else 0.0
	# Without the drift button: damp the spin once the rear is past its grip peak.
	var rear_slip := absf(atan2(side_speed - yaw_rate * stats.rear_axle, maxf(absf(forward_speed), LOW_SPEED)))
	var over := rear_slip - stats.peak_slip_angle
	if over > 0.0 and forward_speed > 0.0:
		turn -= clampf(yaw_rate, -2.0, 2.0) * minf(over * stats.stability_gain, stats.stability_max) * (1.0 - drift_amount)
	# With it: hold the angle that the steering input asks for.
	if drift_amount > 0.0:
		var goal := clampf(steer_input, -1.0, 1.0) * deg_to_rad(stats.drift_angle_deg)
		var pull := stats.drift_stiffness * (goal - slip_angle) - stats.drift_damping * (yaw_rate - _course_rate)
		turn += clampf(pull, -14.0, 14.0) * drift_amount
	state.apply_torque(up * turn * stats.inertia.y)


func _track_course(velocity: Vector3, dt: float) -> void:
	if speed < 2.0:
		_course_rate = 0.0
		_last_course = atan2(-velocity.x, -velocity.z)
		return
	var course := atan2(-velocity.x, -velocity.z)
	var rate := clampf(wrapf(course - _last_course, -PI, PI) / dt, -4.0, 4.0)
	_course_rate = lerpf(_course_rate, rate, 1.0 - exp(-dt / 0.04))
	_last_course = course


func _tick_timers(dt: float) -> void:
	boost_time = maxf(0.0, boost_time - dt)
	grip_loss_time = maxf(0.0, grip_loss_time - dt)
	wall_contact_age = minf(NEVER, wall_contact_age + dt)
	car_contact_age = minf(NEVER, car_contact_age + dt)
	pulse_hit_age = minf(NEVER, pulse_hit_age + dt)


func _read_contacts(state: PhysicsDirectBodyState3D, fwd: Vector3, up: Vector3) -> void:
	var wall_normal := Vector3.ZERO
	for i in state.get_contact_count():
		var other := state.get_contact_collider_object(i) as CollisionObject3D
		if other == null:
			continue
		var normal := state.get_contact_local_normal(i)
		if normal.dot(state.transform.origin + state.center_of_mass - state.get_contact_collider_position(i)) < 0.0:
			normal = -normal
		if other.collision_layer & LAYER_WALL:
			wall_normal += normal
		elif other is Car:
			if car_contact_age > 0.25:
				car_hit.emit(other, absf((_last_velocity - (other as Car).linear_velocity).dot(normal)))
			car_contact_age = 0.0
	if wall_normal != Vector3.ZERO:
		wall_normal.y = 0.0
		wall_normal = wall_normal.normalized()
		if wall_contact_age > 0.25:
			wall_hit.emit(absf(_last_velocity.dot(wall_normal)))
		wall_contact_age = 0.0
	if wall_normal != Vector3.ZERO or wall_contact_age < 0.2:
		if wall_normal != Vector3.ZERO:
			_wall_normal = wall_normal
		_align_to_wall(state, fwd, up)
	_last_velocity = state.linear_velocity


func _align_to_wall(state: PhysicsDirectBodyState3D, fwd: Vector3, up: Vector3) -> void:
	if reversing or grounded_wheels < 3:
		return
	var into := -fwd.dot(_wall_normal)
	if into <= 0.0 or into > sin(deg_to_rad(stats.wall_align_max_deg)):
		return
	var along := (fwd + _wall_normal * (into + 0.03)).normalized()
	var angle := fwd.signed_angle_to(along, up)
	var turn := stats.wall_align * angle - stats.wall_align_damping * yaw_rate * 0.5
	state.apply_torque(up * turn * stats.inertia.y)
