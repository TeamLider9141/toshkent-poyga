class_name AiDriver
extends Node
## Drives a car along the racing line with the same controls, tyres, energy and abilities as the player.

const PASS_GAP := 2.6
const THINK_TIME := 0.1

@export var profile: AiProfile
@export_group("Line following")
@export var look_base: float = 6.0
@export var look_time: float = 0.4
## Share of the present side error still allowed at the aiming point. Higher returns to the line more gently.
@export_range(0.0, 0.9) var return_ease: float = 0.35
## Cornering and braking the bot plans with, m/s^2. The car can do a little more.
@export var plan_side_accel: float = 12.6
@export var plan_brake: float = 10.5
@export var steer_gain: float = 1.1
## Corner speed in a drift compared with gripping.
@export var drift_pace: float = 1.04

var racer: Racer
var active := false
## Receives the steering and pedals. Normally the car itself; a check can put something else in between.
var controls: Object
## Loop the bot intends to drive.
var loop: TrackLoop
## Extra side offset from the racing line, used to pass and to keep distance.
var lane := 0.0
var passing: Car = null

var _speeds := {}
var _think := 0.0
var _lane_goal := 0.0
var _speed_cap := INF
var _stuck := 0.0
var _unstick := 0.0
var _route_lap := -1
var _cruise := false
var _random := RandomNumberGenerator.new()


func setup(new_racer: Racer, random_seed: int) -> void:
	racer = new_racer
	if controls == null:
		controls = racer.car
	_random.seed = random_seed
	var track := racer.progress.track
	loop = track.main_loop
	for option: TrackLoop in [track.main_loop, track.short_loop]:
		_speeds[option] = option.build_speeds(plan_side_accel, plan_brake, 75.0)


## After the flag: roll on slowly along the line.
func finish() -> void:
	_cruise = true


func _physics_process(delta: float) -> void:
	if racer == null or not active:
		return
	_think -= delta
	if _think <= 0.0:
		_think = THINK_TIME
		_choose_route()
		_choose_lane()
	lane = move_toward(lane, _lane_goal, 5.0 * delta)
	_drive(delta)


func _drive(delta: float) -> void:
	var car := racer.car
	var progress := racer.progress
	# Stick to the chosen way. Change only after ending up clearly on the other road.
	var chosen := progress.index_on(loop)
	if progress.loop != loop and absf(progress.lateral_on(loop)) > loop.half_widths[chosen] + 3.5:
		loop = progress.loop
	var index := progress.index_on(loop)
	var v := maxf(car.speed, 1.0)
	if _recover(delta, index):
		return

	var ahead := look_base + look_time * v
	var j := loop.wrap_index(index + int(round(ahead / TrackLoop.STEP)))
	var target := line_point(j, (progress.lateral_on(loop) - loop.line_offset[index] - lane) * return_ease)
	var course := car.linear_velocity if car.speed > 4.0 else -car.global_basis.z
	course.y = 0.0
	var to := target - car.global_position
	to.y = 0.0
	var angle := course.signed_angle_to(to, Vector3.UP)
	var bend := 2.0 * sin(clampf(angle, -1.5, 1.5)) / maxf(4.0, to.length())
	var stats := car.stats
	var tightest := minf(tan(deg_to_rad(stats.max_steer_deg)) / (stats.front_axle + stats.rear_axle), stats.grip * Car.GRAVITY * 0.97 / (v * v))
	var steer := clampf(bend / tightest * steer_gain, -1.0, 1.0)

	var speeds: PackedFloat32Array = _speeds[loop]
	var goal := speeds[loop.wrap_index(index + int(v * 0.12 / TrackLoop.STEP))] * profile.pace
	goal = minf(goal, 16.0 if _cruise else _speed_cap)
	var slide := _wants_drift(index)
	# A drift leaves the line on purpose.
	if not slide:
		goal = _off_line_speed(index, goal)
	if slide:
		var side := signf(loop.line_curve[loop.wrap_index(index + 4)])
		# The button only builds an angle when the wheel is turned, so keep some lock on.
		steer = side * clampf(steer * side, 0.45, 1.0)
	controls.drift_input = slide
	controls.steer_input = steer
	if slide:
		goal *= drift_pace
	var error := goal - car.speed
	controls.throttle_input = clampf(0.35 + error * 0.6, 0.0, 1.0)
	controls.brake_input = clampf(-0.15 - error * 0.35, 0.0, 1.0)
	if controls.brake_input > 0.0:
		controls.throttle_input = 0.0


## The planned speeds are only right on the racing line. Next to it (passing, or pushed away) the car follows
## the bend of the road itself, which is tighter, so the speed must fit that bend and the surface.
func _off_line_speed(index: int, goal: float) -> float:
	var car := racer.car
	var away := absf(racer.progress.lateral_on(loop) - loop.line_offset[index])
	var share := clampf((away - 1.0) / 1.5, 0.0, 1.0)
	if share == 0.0:
		return goal
	var bend := 0.0
	for k in range(0, 4 + int(car.speed * 0.35 / TrackLoop.STEP), 2):
		bend = maxf(bend, absf(loop.road_curve[loop.wrap_index(index + k)]))
	var hold := plan_side_accel * (car.stats.grass_grip * 0.9 if car.wheels_on_grass >= 2 else 1.0)
	return lerpf(goal, minf(goal, sqrt(hold / maxf(bend, 1e-4))), share)


## Racing line moved sideways by the current lane, kept on the road.
func line_point(j: int, extra: float = 0.0) -> Vector3:
	var room := maxf(0.0, loop.half_widths[j] - 1.3)
	var offset := clampf(loop.line_offset[j] + lane + extra, -room, room)
	return loop.points[j] + loop.lefts[j] * offset


func _wants_drift(index: int) -> bool:
	var car := racer.car
	if not racer.race.powerups or car.speed < car.stats.drift_min_speed + 3.0:
		return false
	var limit := profile.drift_until + (15.0 if car.drift_input else 0.0)
	if racer.energy.amount >= limit or _speed_cap < INF:
		return false
	# Worth it only in a long, wide enough bend: check this spot and the way out.
	for k: int in [2, 6, 11]:
		var i := loop.wrap_index(index + k)
		if absf(loop.line_curve[i]) < 0.0125 or loop.half_widths[i] < 6.0:
			return false
		if signf(loop.line_curve[i]) != signf(loop.line_curve[loop.wrap_index(index + 2)]):
			return false
	return true


func _choose_route() -> void:
	var progress := racer.progress
	var track := progress.track
	var to_split := fposmod(track.split_at - progress.at, track.length)
	if to_split > 110.0 or to_split < 20.0 or _route_lap == racer.laps.lap:
		return
	_route_lap = racer.laps.lap
	var chance := profile.risk
	if racer.energy:
		# The long way has two bends to drift through. With a full tank there is no reason to go there.
		chance += (racer.energy.amount - 50.0) / 150.0
	loop = track.short_loop if _random.randf() < chance else track.main_loop


func _choose_lane() -> void:
	_lane_goal = 0.0
	_speed_cap = INF
	passing = null
	var car := racer.car
	var progress := racer.progress
	var index := progress.index_on(loop)
	var narrow := loop.half_widths[loop.wrap_index(index + 8)] < 5.0
	var here := progress.offset
	for other in racer.race.racers:
		if other == racer or other.car.engine_on == false and other.finished:
			continue
		var gap := wrapf(other.progress.at - progress.at, -progress.track.length * 0.5, progress.track.length * 0.5)
		if other.progress.loop.is_short[other.progress.index] != loop.is_short[index]:
			continue
		var side := other.progress.offset
		if absf(gap) < 5.5:
			# Side by side: leave room.
			var apart := here - side
			if absf(apart) < PASS_GAP + 0.4:
				_lane_goal += signf(apart if apart != 0.0 else 1.0) * (PASS_GAP + 0.4 - absf(apart))
			continue
		var closing := car.speed - other.car.speed
		var reach := 8.0 + car.speed * 0.35 + maxf(0.0, closing) * 1.6
		if gap < 0.0 or gap > reach:
			continue
		var j := other.progress.index_on(loop)
		var meet := loop.line_offset[j] + lane
		if absf(meet - side) > PASS_GAP and absf(here - side) > PASS_GAP - 0.4:
			continue
		var room := loop.half_widths[j] - 1.2
		var left_room := room - side
		var right_room := room + side
		var need := PASS_GAP - 0.4 * profile.aggression
		# Prefer the inside of the next bend, then the wider gap.
		var bend := loop.line_curve[loop.wrap_index(j + 15)]
		var go_left := left_room + bend * 120.0 > right_room
		var space := left_room if go_left else right_room
		if space < need:
			go_left = not go_left
			space = left_room if go_left else right_room
		if space >= need and not narrow:
			passing = other.car
			_lane_goal = side + (PASS_GAP if go_left else -PASS_GAP) - loop.line_offset[j]
		elif gap < 5.0 + car.speed * 0.25 * (1.3 - profile.aggression * 0.6):
			_speed_cap = other.car.speed + maxf(0.0, gap - 6.0) * 0.5


## Backs out when stuck, and asks for a reset when that does not help.
func _recover(delta: float, index: int) -> bool:
	var car := racer.car
	var facing := -car.global_basis.z.dot(loop.tangents[index])
	if car.speed < 2.0 or facing < -0.2:
		_stuck += delta
	else:
		_stuck = maxf(0.0, _stuck - delta * 2.0)
	if _stuck > 4.0:
		_stuck = 0.0
		_unstick = 0.0
		racer.race.respawn(racer)
		return true
	if _stuck > 1.2 and _unstick <= 0.0:
		_unstick = 1.3
	if _unstick <= 0.0:
		return false
	_unstick -= delta
	var side := (-car.global_basis.z).signed_angle_to(loop.tangents[index], Vector3.UP)
	controls.drift_input = false
	controls.throttle_input = 0.0
	controls.brake_input = 1.0
	controls.steer_input = -signf(side)
	return true
