class_name CarVisuals
extends Node3D
## Wheels, paint and tyre smoke of one car. Only reads the car.

@export var paint_parts: Array[MeshInstance3D] = []
@export var wheels: Array[Node3D] = []
@export var smoke: Array[CPUParticles3D] = []
@export var brake_lights: Array[MeshInstance3D] = []

var _spin := [0.0, 0.0, 0.0, 0.0]
var _brake_paint := StandardMaterial3D.new()

@onready var car: Car = get_parent()


func _ready() -> void:
	var paint := StandardMaterial3D.new()
	paint.albedo_color = car.body_color
	paint.metallic = 0.35
	paint.roughness = 0.35
	for part in paint_parts:
		part.material_override = paint
	_brake_paint.albedo_color = Color(0.35, 0.02, 0.02)
	_brake_paint.emission_enabled = true
	_brake_paint.emission = Color(1.0, 0.08, 0.05)
	for light in brake_lights:
		light.material_override = _brake_paint


func _physics_process(delta: float) -> void:
	for i in 4:
		_spin[i] = fmod(_spin[i] + car.wheel_spin[i] * delta, TAU)
		var at := car.wheel_position(i)
		at.y += car.stats.wheel_travel - car.wheel_length[i]
		var turn := Basis(Vector3.UP, car.steer_angle if i < 2 else 0.0)
		wheels[i].transform = Transform3D(turn * Basis(Vector3.RIGHT, -_spin[i]), at)
	for i in 2:
		smoke[i].emitting = car.wheel_slip[2 + i] > 1.6 and car.speed > 5.0 and car.wheel_load[2 + i] > 200.0
	_brake_paint.emission_energy_multiplier = 3.0 if car.brake_input > 0.1 or not car.engine_on else 0.4
