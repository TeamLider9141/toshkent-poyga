class_name ChaseCamera
extends Camera3D
## Follows the player from behind. It turns with the direction of travel, so in a drift the car's side is visible.

@export var distance: float = 6.4
@export var height: float = 2.5
@export var look_ahead: float = 5.0
## 0 looks along the nose, 1 along the direction of travel.
@export_range(0.0, 1.0) var follow_travel: float = 0.65
@export var turn_speed: float = 7.0
@export_group("Speed feel")
@export var fov_slow: float = 62.0
@export var fov_fast: float = 84.0
@export var fov_boost: float = 9.0
@export var full_fov_speed: float = 62.0
@export_group("Shake")
@export var shake_fade: float = 5.0
@export var speed_shake: float = 0.012

var _car: Car
var _yaw := 0.0
var _back := 0.0
var _shake := 0.0
var _noise := FastNoiseLite.new()
var _time := 0.0


func _ready() -> void:
	physics_interpolation_mode = Node.PHYSICS_INTERPOLATION_MODE_OFF
	_noise.frequency = 1.0
	var race := get_parent() as RaceManager
	await race.ready
	_car = race.player.car
	_yaw = _car.global_rotation.y
	_car.wall_hit.connect(func(impact: float) -> void: shake(impact * 0.05))
	_car.car_hit.connect(func(_other: Car, impact: float) -> void: shake(impact * 0.05))
	race.player.abilities.pulse_taken.connect(func(_shot: PulseShot) -> void: shake(0.8))
	race.player.abilities.pulse_absorbed.connect(func(_shot: PulseShot) -> void: shake(0.3))


func shake(amount: float) -> void:
	_shake = minf(1.0, maxf(_shake, amount))


func _process(delta: float) -> void:
	if _car == null:
		return
	_time += delta
	var pose := _car.get_global_transform_interpolated()
	var nose := -pose.basis.z
	var heading := atan2(-nose.x, -nose.z)
	if _car.forward_speed > 4.0:
		heading -= clampf(_car.slip_angle, -0.9, 0.9) * follow_travel
	_yaw = lerp_angle(_yaw, heading, 1.0 - exp(-turn_speed * delta))
	var part := clampf(_car.speed / full_fov_speed, 0.0, 1.0)
	_back = lerpf(_back, part * 0.9 + (0.7 if _car.boost_time > 0.0 else 0.0), 1.0 - exp(-4.0 * delta))
	var forward := Vector3(-sin(_yaw), 0.0, -cos(_yaw))
	var from := pose.origin - forward * (distance + _back) + Vector3.UP * height
	_shake = move_toward(_shake, 0.0, shake_fade * _shake * delta + 0.05 * delta)
	var tremble := _shake * 0.35 + speed_shake * part * part
	from += Vector3(_noise.get_noise_2d(_time * 30.0, 0.0), _noise.get_noise_2d(_time * 30.0, 50.0), 0.0) * tremble
	look_at_from_position(from, pose.origin + forward * look_ahead + Vector3.UP * 0.9)
	var goal := lerpf(fov_slow, fov_fast, part * part) + (fov_boost if _car.boost_time > 0.0 else 0.0)
	fov = lerpf(fov, goal, 1.0 - exp(-6.0 * delta))
