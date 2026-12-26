class_name PlayerDriver
extends Node
## Turns the player's keys or pad into car controls.

@export_range(0.0, 0.5) var deadzone: float = 0.08
## Above 1 the stick is finer around the centre. Keys always give full lock.
@export_range(1.0, 3.0) var stick_curve: float = 1.6

var racer: Racer
var active := false


func _physics_process(_delta: float) -> void:
	if racer == null:
		return
	var car := racer.car
	if not active:
		return
	car.steer_input = _shape(Input.get_axis(&"steer_right", &"steer_left"))
	car.throttle_input = Input.get_action_strength(&"accelerate")
	car.brake_input = Input.get_action_strength(&"brake")
	car.drift_input = Input.is_action_pressed(&"drift")
	for id: StringName in [&"pulse", &"shield", &"boost"]:
		if Input.is_action_just_pressed(&"use_" + id):
			racer.abilities.try_use(id)
	if Input.is_action_just_pressed(&"reset_car"):
		racer.race.respawn(racer)


func _shape(raw: float) -> float:
	var size := absf(raw)
	if size < deadzone:
		return 0.0
	return signf(raw) * pow(minf(1.0, (size - deadzone) / (1.0 - deadzone)), stick_curve)
