class_name EnergyBar
extends Control
## Energy of the player. The marks show the price of each ability, so it is visible what can be paid.

var amount := 0.0
var capacity := 100.0
var earning := false
## Array of [cost, color].
var marks: Array = []

var _shown := 0.0
var _pulse := 0.0


func _process(delta: float) -> void:
	_shown = lerpf(_shown, amount, 1.0 - exp(-12.0 * delta))
	_pulse = fmod(_pulse + delta * 6.0, TAU)
	queue_redraw()


func _draw() -> void:
	var box := Rect2(Vector2.ZERO, size)
	draw_rect(box, Color(0.03, 0.04, 0.08, 0.75))
	var fill := size.x * clampf(_shown / capacity, 0.0, 1.0)
	var color := Color(1.0, 0.82, 0.25)
	if earning:
		color = color.lerp(Color.WHITE, 0.25 + 0.25 * sin(_pulse))
	draw_rect(Rect2(2, 2, maxf(0.0, fill - 4.0), size.y - 4.0), color)
	for mark: Array in marks:
		var x: float = size.x * float(mark[0]) / capacity
		draw_rect(Rect2(x - 1.5, 0, 3, size.y), mark[1])
	draw_rect(box, Color(1, 1, 1, 0.35), false, 1.5)
