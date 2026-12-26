class_name TrackProgress
extends Node
## Knows where one car is on the track: loop, sample, side offset and distance covered.
## `gained` is only the distance beyond the furthest point reached so far, so circling or going back gains nothing.

var car: Car
var track: Track
var loop: TrackLoop
var index := 0
var offset := 0.0
## Position on the main loop, m.
var at := 0.0
## Unwrapped distance since the start, m. Goes down when the car goes backwards.
var total := 0.0
var best_total := 0.0
## New ground covered in the last tick, m.
var gained := 0.0
## Speed along the track direction, m/s.
var speed_along := 0.0
var on_short := false

var _hint := {}


func setup(new_car: Car, new_track: Track) -> void:
	car = new_car
	track = new_track
	restart()


## Forgets the history, for example after putting the car on the grid.
func restart() -> void:
	_hint = {track.main_loop: -1, track.short_loop: -1}
	_locate()
	total = wrapf(at, -track.length * 0.5, track.length * 0.5)
	best_total = total
	gained = 0.0


## Nearest sample on a given loop, also when the car is on the other one.
func index_on(which: TrackLoop) -> int:
	return _hint[which]


func lateral_on(which: TrackLoop) -> float:
	return which.lateral(car.global_position, _hint[which])


func _physics_process(_delta: float) -> void:
	if track == null:
		return
	var before := at
	_locate()
	total += wrapf(at - before, -track.length * 0.5, track.length * 0.5)
	gained = maxf(0.0, total - best_total)
	best_total = maxf(best_total, total)
	speed_along = car.linear_velocity.dot(loop.tangents[index])


func _locate() -> void:
	var here := car.global_position
	var best_score := INF
	for option: TrackLoop in [track.main_loop, track.short_loop]:
		var i := option.nearest(here, _hint[option])
		_hint[option] = i
		var side := option.lateral(here, i)
		var score := absf(side) - option.half_widths[i] + here.distance_to(option.points[i]) * 0.2
		if score < best_score - 0.01:
			best_score = score
			loop = option
			index = i
			offset = side
	at = loop.exact_progress(here, index, track.length)
	on_short = loop.is_short[index] == 1
