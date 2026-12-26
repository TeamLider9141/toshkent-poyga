class_name PulseShot
extends Node3D
## A Pulse on its way. It follows the road to the target, so it does not run into the inner wall of a bend.
## A wall that is still in between (target on the other route) stops it. It only touches its target.

signal finished(result: StringName)

const HEIGHT := 0.8
const STAND_OFF := 3.2

var ability: PulseAbility
var user: Racer
var target: Racer
## Seconds until it arrives.
var time_left := 0.0
var flight_time := 0.0

var _loop: TrackLoop
## Place on the loop: fractional sample number and side offset.
var _spot := 0.0
var _side := 0.0

@onready var _ball: Node3D = $Ball
@onready var _ring: Node3D = $Ring


func setup(new_ability: PulseAbility, new_user: Racer, new_target: Racer) -> void:
	ability = new_ability
	user = new_user
	target = new_target
	var distance := user.car.global_position.distance_to(target.car.global_position)
	flight_time = maxf(ability.warning_time, distance / ability.closing_speed)
	time_left = flight_time


func _ready() -> void:
	_ball.global_position = _aim(user.car)
	_enter_loop(target.progress.loop)
	_place_ring(0.0)
	reset_physics_interpolation()
	target.abilities.warn(self)


func _physics_process(delta: float) -> void:
	if target.finished:
		_end(&"lost")
		return
	time_left -= delta
	_place_ring(delta)
	var from := _ball.global_position
	var centre := _aim(target.car)
	if time_left <= 0.0:
		# Arrival: one ray decides what is really hit, the target or a wall in front of it.
		var hit := _cast(from, centre, Car.LAYER_WALL | Car.LAYER_CAR)
		_strike() if hit.get("collider") == target.car else _end(&"wall")
		return
	# Until then it stays just outside the body and spreads the way over the time left, so the warning time holds.
	var progress := target.progress
	if progress.loop != _loop and absf(progress.lateral_on(_loop)) > _loop.half_widths[progress.index_on(_loop)]:
		_enter_loop(progress.loop)
	var n := _loop.size()
	var gap := wrapf(_loop.spot_of(target.car.global_position, progress.index_on(_loop)) - _spot, -n * 0.5, n * 0.5)
	gap -= signf(gap) * minf(absf(gap), STAND_OFF / TrackLoop.STEP)
	var step := clampf(delta / maxf(time_left, delta), 0.0, 1.0)
	_spot += gap * step + progress.speed_along * delta / TrackLoop.STEP * (1.0 - step)
	_side = lerpf(_side, progress.lateral_on(_loop), step)
	var to := _loop.point_at(_spot, _side) + Vector3.UP * HEIGHT
	_ball.global_position = to
	if not _cast(from, to, Car.LAYER_WALL).is_empty():
		_end(&"wall")


func _enter_loop(loop: TrackLoop) -> void:
	_loop = loop
	var at := _ball.global_position
	var i := loop.nearest(at)
	_spot = loop.spot_of(at, i)
	_side = loop.lateral(at, i)


func _cast(from: Vector3, to: Vector3, mask: int) -> Dictionary:
	if from.is_equal_approx(to):
		return {}
	var ray := PhysicsRayQueryParameters3D.create(from, to, mask)
	ray.exclude = _bystanders()
	return get_world_3d().direct_space_state.intersect_ray(ray)


func _strike() -> void:
	if target.abilities.receive_pulse(self):
		_end(&"absorbed")
		return
	ability.strike(target.car, _push_side())
	_end(&"hit")


## Off the racing line, towards the side with more road.
func _push_side() -> float:
	return -1.0 if target.progress.offset > 0.0 else 1.0


func _bystanders() -> Array[RID]:
	var list: Array[RID] = []
	for racer in user.race.racers:
		if racer != target:
			list.append(racer.car.get_rid())
	return list


func _aim(car: Car) -> Vector3:
	return car.global_position + Vector3.UP * HEIGHT


func _end(result: StringName) -> void:
	target.abilities.incoming.erase(self)
	finished.emit(result)
	queue_free()


## The ring over the target shrinks until the shot arrives.
func _place_ring(delta: float) -> void:
	var left := clampf(time_left / flight_time, 0.0, 1.0)
	_ring.global_position = target.car.global_position + Vector3.UP * 0.6
	_ring.scale = Vector3.ONE * lerpf(1.0, 2.6, left)
	_ring.rotate_y(delta * 5.0)
