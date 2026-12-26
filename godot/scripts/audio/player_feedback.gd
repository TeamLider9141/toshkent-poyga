class_name PlayerFeedback
extends Node
## Warning beeps and pad rumble for the player. The beeps get faster as the Pulse comes closer.

@export var slow_beep: float = 0.3
@export var fast_beep: float = 0.09

var _racer: Racer
var _next_beep := 0.0


func _ready() -> void:
	var race := get_parent() as RaceManager
	await race.ready
	_racer = race.player
	_racer.abilities.warned.connect(func(_shot: PulseShot) -> void: _next_beep = 0.0)
	_racer.abilities.pulse_taken.connect(func(_shot: PulseShot) -> void: _rumble(0.8, 1.0, 0.5))
	_racer.abilities.pulse_absorbed.connect(func(_shot: PulseShot) -> void: _rumble(0.6, 0.2, 0.2))
	_racer.car.wall_hit.connect(func(impact: float) -> void: _rumble(0.2, clampf(impact / 12.0, 0.0, 1.0), 0.25))


func _physics_process(delta: float) -> void:
	if _racer == null or _racer.abilities.incoming.is_empty():
		return
	_next_beep -= delta
	if _next_beep > 0.0:
		return
	var shot := _racer.abilities.incoming[0]
	var near := 1.0 - clampf(shot.time_left / shot.flight_time, 0.0, 1.0)
	_next_beep = lerpf(slow_beep, fast_beep, near)
	Sfx.play(&"warning", 1.0 + near * 0.3)


func _rumble(weak: float, strong: float, time: float) -> void:
	for pad in Input.get_connected_joypads():
		Input.start_joy_vibration(pad, weak, strong, time)
