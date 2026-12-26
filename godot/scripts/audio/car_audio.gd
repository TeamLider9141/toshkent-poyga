class_name CarAudio
extends Node3D
## Engine and tyre sound of one car, and the sounds of its abilities heard from the outside.

@export var idle_pitch: float = 0.7
@export var gear_speeds: PackedFloat32Array = PackedFloat32Array([0.0, 14.0, 25.0, 37.0, 50.0, 70.0])

@onready var car: Car = get_parent()
@onready var _engine: AudioStreamPlayer3D = $Engine
@onready var _skid: AudioStreamPlayer3D = $Skid

var _pitch := 0.7


func _ready() -> void:
	_engine.stream = Sfx.sounds.engine
	_skid.stream = Sfx.sounds.skid
	_engine.play()
	_skid.play()
	car.wall_hit.connect(_on_impact)
	car.car_hit.connect(func(_other: Car, impact: float) -> void: _on_impact(impact))


## Called by the race manager once the racer is complete.
func attach(racer: Racer) -> void:
	racer.abilities.used.connect(func(ability: Ability) -> void:
		var id: StringName = {&"pulse": &"pulse_fire", &"shield": &"shield_up", &"boost": &"boost"}[ability.id]
		Sfx.play_at(id, car.global_position))
	racer.abilities.pulse_absorbed.connect(func(_shot: PulseShot) -> void: Sfx.play_at(&"shield_absorb", car.global_position, 1.0, 4.0))
	racer.abilities.pulse_taken.connect(func(_shot: PulseShot) -> void: Sfx.play_at(&"pulse_hit", car.global_position, 1.0, 4.0))


func _on_impact(impact: float) -> void:
	if impact > 1.0:
		Sfx.play_at(&"thud", car.global_position, randf_range(0.9, 1.1), linear_to_db(clampf(impact / 12.0, 0.1, 1.0)))


func _physics_process(delta: float) -> void:
	# The car has no gearbox. The sound pretends to have one, so that speed can be heard.
	var gear := 0
	while gear < gear_speeds.size() - 2 and car.speed > gear_speeds[gear + 1]:
		gear += 1
	var low := gear_speeds[gear]
	var part := clampf((car.speed - low) / (gear_speeds[gear + 1] - low), 0.0, 1.0)
	var goal := idle_pitch + (0.55 if gear == 0 else 0.35) * (1.0 - part) * (1.0 if gear else 0.0) + part * 1.25 + gear * 0.1
	_pitch = lerpf(_pitch, goal, 1.0 - exp(-10.0 * delta))
	_engine.pitch_scale = _pitch
	_engine.volume_db = linear_to_db(0.35 + 0.4 * car.throttle_input)
	var slip := maxf(maxf(car.wheel_slip[2], car.wheel_slip[3]), maxf(car.wheel_slip[0], car.wheel_slip[1]) * 0.8)
	var loud := clampf((slip - 0.75) / 1.2, 0.0, 1.0) if car.grounded_wheels > 1 else 0.0
	_skid.volume_db = linear_to_db(maxf(0.0001, lerpf(db_to_linear(_skid.volume_db), loud * 0.6, 1.0 - exp(-14.0 * delta))))
	_skid.pitch_scale = clampf(0.8 + car.speed / 120.0, 0.8, 1.3)
