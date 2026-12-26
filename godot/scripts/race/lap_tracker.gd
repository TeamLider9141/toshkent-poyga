class_name LapTracker
extends Node
## Counts the laps of one car. A lap only counts when every gate was crossed forwards and in order.

signal gate_passed(gate: int)
## The car crossed a later gate without this one.
signal gate_missed(expected: int)
signal lap_completed(lap: int, time: float)

var car: Car
var gate_count := 0
## Lap being driven. 0 until the car crosses the start line for the first time.
var lap := 0
var laps_done := 0
var next_gate := 0
var last_gate := -1
var missed := false
var lap_time := 0.0
var best_lap := 0.0
var last_lap := 0.0


func setup(new_car: Car, count: int) -> void:
	car = new_car
	gate_count = count


func _physics_process(delta: float) -> void:
	if lap > 0:
		lap_time += delta


func enter_gate(gate: int, forward: Vector3) -> void:
	if car.linear_velocity.dot(forward) <= 0.0:
		return
	if gate == last_gate:
		return
	if gate != next_gate:
		missed = true
		gate_missed.emit(next_gate)
		return
	missed = false
	last_gate = gate
	next_gate = (gate + 1) % gate_count
	gate_passed.emit(gate)
	if gate != 0:
		return
	if lap > 0:
		laps_done += 1
		last_lap = lap_time
		if best_lap == 0.0 or lap_time < best_lap:
			best_lap = lap_time
		lap_completed.emit(lap, lap_time)
	lap += 1
	lap_time = 0.0
