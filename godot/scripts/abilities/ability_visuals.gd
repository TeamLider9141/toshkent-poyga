class_name AbilityVisuals
extends Node3D
## Shield bubble, boost flames and hit sparks of one car. Only reads the ability manager.

@onready var _bubble: MeshInstance3D = $Bubble
@onready var _flames: Array[CPUParticles3D] = [$FlameL, $FlameR]
@onready var _sparks: CPUParticles3D = $Sparks
@onready var _light: OmniLight3D = $Light

var _racer: Racer
var _paint: ShaderMaterial
var _flash := 0.0


func _ready() -> void:
	_paint = _bubble.material_override.duplicate()
	_bubble.material_override = _paint
	_bubble.visible = false


## Called by the race manager once the racer is complete.
func attach(racer: Racer) -> void:
	_racer = racer
	racer.abilities.pulse_absorbed.connect(func(_shot: PulseShot) -> void: _flash = 1.0)
	racer.abilities.pulse_taken.connect(func(_shot: PulseShot) -> void:
		_sparks.restart()
		_light.light_color = Color(1.0, 0.35, 0.75)
		_light.light_energy = 8.0)


func _process(delta: float) -> void:
	if _racer == null:
		return
	_flash = move_toward(_flash, 0.0, delta * 2.5)
	var manager := _racer.abilities
	var left := manager.shield_time
	_bubble.visible = left > 0.0 or _flash > 0.0
	# Blinks before it runs out. After taking a Pulse it bursts outwards.
	var blink := 0.55 + 0.45 * sin(left * 25.0) if left < 0.6 else 1.0
	_paint.set_shader_parameter(&"strength", _flash * 3.0 if _flash > 0.0 else blink)
	_bubble.scale = Vector3(1.0, 0.62, 1.25) * (1.0 + (1.0 - _flash) * 0.9 if _flash > 0.0 else 1.0)
	if _flash > 0.9:
		_light.light_color = Color(0.3, 0.85, 1.0)
		_light.light_energy = 8.0
	_light.light_energy = move_toward(_light.light_energy, 0.0, delta * 14.0)
	for flame in _flames:
		flame.emitting = _racer.car.boost_time > 0.0
