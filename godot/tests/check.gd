class_name Check
extends Node
## Base for the headless checks. Run one with:
##   godot --headless --fixed-fps 120 --path . res://tests/<name>.tscn
## Prints one line per check, writes the numbers to tests/out/<name>.json and exits with 1 if anything failed.

const CAR := preload("res://scenes/car.tscn")

var numbers := {}
var failed := 0


func _ready() -> void:
	if not OS.get_cmdline_user_args().is_empty():
		print("arguments: ", OS.get_cmdline_user_args())
	Engine.max_fps = 0
	await get_tree().physics_frame
	await run()
	finish()


## Overridden by each check.
func run() -> void:
	pass


func expect(ok: bool, text: String) -> void:
	if not ok:
		failed += 1
	print("%s  %s" % ["OK  " if ok else "FAIL", text])


func note(text: String) -> void:
	print("      ", text)


func finish() -> void:
	var title := scene_file_path.get_file().get_basename()
	DirAccess.make_dir_recursive_absolute(ProjectSettings.globalize_path("res://tests/out"))
	var file := FileAccess.open("res://tests/out/%s.json" % title, FileAccess.WRITE)
	file.store_string(JSON.stringify(numbers, "  "))
	print("%s: %s" % [title, "all checks passed" if failed == 0 else "%d FAILED" % failed])
	get_tree().quit(1 if failed else 0)


func tick(count: int = 1) -> void:
	for i in count:
		await get_tree().physics_frame


func seconds(time: float) -> void:
	await tick(int(round(time * Engine.physics_ticks_per_second)))


func add_pad() -> void:
	var body := StaticBody3D.new()
	body.collision_layer = Car.LAYER_GROUND
	var holder := CollisionShape3D.new()
	var box := BoxShape3D.new()
	box.size = Vector3(6000, 2, 6000)
	holder.shape = box
	holder.position.y = -1.0
	body.add_child(holder)
	add_child(body)


func add_car(at: Vector3, speed: float = 0.0, yaw: float = 0.0) -> Car:
	var car: Car = CAR.instantiate()
	car.stats = tuned(car.stats)
	add_child(car)
	car.place(Transform3D(Basis(Vector3.UP, yaw), at), speed)
	return car


## Lets a sweep override single numbers: ... res://tests/handling.tscn -- steer_margin=0.03
func tuned(base: Resource) -> Resource:
	var copy := base.duplicate()
	for arg in OS.get_cmdline_user_args():
		var pair := arg.split("=")
		if pair.size() != 2:
			continue
		if pair[0] in copy:
			copy.set(pair[0], str_to_var(pair[1]))
		else:
			expect(false, "unknown setting in the arguments: " + arg)
	return copy
