@tool
class_name Track
extends Node3D
## Builds the road, walls, kerbs and checkpoint gates from two Path3D children: "Main" (closed) and "Short"
## (starts and ends on the main road). Move the path points in the editor and press "rebuild" to see the change.

signal gate_entered(gate: int, body: Node3D)

const LAYER_GATE := 8

@export var rebuild: bool = false:
	set(value):
		if value and is_inside_tree():
			build()
@export_group("Road")
@export var road_width: float = 13.0
@export var wide_width: float = 21.0
## Progress on the main loop where the wide drift corner starts and ends, m.
@export var wide_from: float = 195.0
@export var wide_to: float = 350.0
@export var short_width: float = 7.0
## Grass strip between the road and the wall, m.
@export var verge: float = 2.2
@export var short_verge: float = 0.4
@export var wall_height: float = 1.1
## The collision wall is higher than the visible one, otherwise a steep hit throws a car over it.
@export var wall_collision_height: float = 5.0
@export_group("Checkpoints")
## Progress of the gates in driving order, m. Gate 0 is the start line. The alternative gate sits on both routes.
@export var gates: PackedFloat32Array = PackedFloat32Array([0.0, 270.0, 415.0, 570.0, 800.0])
## Index of the gate that has one copy on the main road and one on the short route.
@export var alternative_gate: int = 3
@export_group("Racing line")
@export var line_margin: float = 1.7
@export var short_line_margin: float = 1.5

var main_loop: TrackLoop
var short_loop: TrackLoop
var length := 0.0
## Main-loop progress where the short route leaves and joins again.
var split_at := 0.0
var join_at := 0.0

var _built: Node3D
var _road_material: ShaderMaterial = preload("res://data/road.tres")


func _ready() -> void:
	build()


func build() -> void:
	if _built:
		_built.queue_free()
		remove_child(_built)
	_built = Node3D.new()
	_built.name = "Built"
	add_child(_built)
	_make_loops()
	_make_road()
	_make_walls()
	if not Engine.is_editor_hint():
		_make_lines()
	_make_gates()
	_make_scenery()


## Where a car stands on the grid. Slot 0 is the front.
func grid_slot(slot: int) -> Transform3D:
	var back := 9.0 + slot * 8.0
	return pose_at(-back, 2.6 if slot % 2 == 0 else -2.6)


## A pose on the main loop, facing the driving direction. offset is positive to the left.
func pose_at(at: float, offset: float = 0.0, use_short: bool = false) -> Transform3D:
	var loop := short_loop if use_short else main_loop
	var i := index_of(loop, at)
	var t := loop.tangents[i]
	var basis_here := Basis(-loop.lefts[i], Vector3.UP, -t)
	return Transform3D(basis_here, loop.points[i] + loop.lefts[i] * offset + Vector3.UP * 0.02)


## First sample of a loop at the given main-loop progress.
func index_of(loop: TrackLoop, at: float) -> int:
	at = fposmod(at, length)
	var low := 0
	var high := loop.size() - 1
	while low < high:
		var mid := (low + high) >> 1
		if loop.progress[mid] < at:
			low = mid + 1
		else:
			high = mid
	return low


func gate_count() -> int:
	return gates.size()


func _make_loops() -> void:
	var main_points := _smooth_path(($Main as Path3D).curve, true)
	var short_points := _smooth_path(($Short as Path3D).curve, false)
	main_loop = TrackLoop.new()
	main_loop.points = main_points
	main_loop.finish_shape()
	var n := main_points.size()
	var step := main_points[0].distance_to(main_points[1])
	length = n * step
	for i in n:
		var s := i * step
		main_loop.progress.append(s)
		main_loop.half_widths.append(_width_at(s) * 0.5)
		main_loop.is_short.append(0)
	var a := main_loop.nearest(short_points[0])
	var b := main_loop.nearest(short_points[-1])
	split_at = main_loop.progress[a]
	join_at = main_loop.progress[b]
	short_loop = TrackLoop.new()
	for i in range(0, a):
		_copy_sample(i)
	var m := short_points.size()
	for i in m:
		var part := float(i) / float(m)
		short_loop.points.append(short_points[i])
		short_loop.progress.append(lerpf(split_at, join_at, part))
		var ends := minf(part, 1.0 - part) * m * TrackLoop.STEP
		short_loop.half_widths.append(lerpf(main_loop.half_widths[a], short_width * 0.5, smoothstep(0.0, 22.0, ends)))
		short_loop.is_short.append(1)
	for i in range(b, n):
		_copy_sample(i)
	short_loop.finish_shape()


func _copy_sample(i: int) -> void:
	short_loop.points.append(main_loop.points[i])
	short_loop.progress.append(main_loop.progress[i])
	short_loop.half_widths.append(main_loop.half_widths[i])
	short_loop.is_short.append(0)


func _width_at(s: float) -> float:
	var ramp := 35.0
	var inside := minf(smoothstep(wide_from - ramp, wide_from, s), 1.0 - smoothstep(wide_to, wide_to + ramp, s))
	return lerpf(road_width, wide_width, inside)


func _smooth_path(curve: Curve3D, closed: bool) -> PackedVector3Array:
	var total := curve.get_baked_length()
	var count := int(round(total / TrackLoop.STEP))
	var raw := PackedVector3Array()
	for i in count + (0 if closed else 1):
		var p := curve.sample_baked(total * i / count, true)
		p.y = 0.0
		raw.append(p)
	# A few passes of averaging remove curvature jumps between path segments.
	var n := raw.size()
	for turn in 12:
		var next := raw.duplicate()
		for i in n:
			if not closed and (i < 1 or i > n - 2):
				continue
			next[i] = raw[i] * 0.5 + (raw[(i - 1 + n) % n] + raw[(i + 1) % n]) * 0.25
		raw = next
	return raw


func _make_road() -> void:
	var faces := PackedVector3Array()
	var main_mesh := _strip(main_loop, 0, main_loop.size(), true, 0.0, faces)
	var a := index_of(main_loop, split_at)
	var m := 0
	for flag in short_loop.is_short:
		m += flag
	var short_mesh := _strip(short_loop, a, m, false, -0.012, faces)
	for mesh: ArrayMesh in [main_mesh, short_mesh]:
		var view := MeshInstance3D.new()
		view.mesh = mesh
		view.material_override = _road_material
		view.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		_built.add_child(view)
	var shape := ConcavePolygonShape3D.new()
	shape.set_faces(faces)
	shape.backface_collision = true
	_static_body(shape, Car.LAYER_GROUND, "RoadBody")
	var ground := StaticBody3D.new()
	ground.name = "GrassBody"
	ground.collision_layer = Car.LAYER_GROUND
	ground.collision_mask = 0
	ground.set_meta(&"grass", true)
	var box := BoxShape3D.new()
	box.size = Vector3(1200, 2, 1200)
	var holder := CollisionShape3D.new()
	holder.shape = box
	holder.position = Vector3(0, -1.03, 0)
	ground.add_child(holder)
	_built.add_child(ground)


func _strip(loop: TrackLoop, from: int, count: int, closed: bool, height: float, faces: PackedVector3Array) -> ArrayMesh:
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	var rows := count + 1 if closed else count
	for k in rows:
		var i := (from + k) % loop.size()
		var half := loop.half_widths[i]
		for side: float in [1.0, -1.0]:
			tool.set_normal(Vector3.UP)
			tool.set_uv(Vector2(side * half, k * TrackLoop.STEP))
			tool.set_uv2(Vector2(half, loop.road_curve[i]))
			tool.add_vertex(loop.points[i] + loop.lefts[i] * half * side + Vector3.UP * height)
	for k in rows - 1:
		var q := k * 2
		for v: int in [q, q + 2, q + 1, q + 1, q + 2, q + 3]:
			tool.add_index(v)
	var mesh := tool.commit()
	faces.append_array(mesh.get_faces())
	return mesh


func _make_walls() -> void:
	var faces := PackedVector3Array()
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	_wall_side(main_loop, 0, main_loop.size(), verge, short_loop, short_verge, 1, tool, faces)
	var a := index_of(main_loop, split_at)
	var m := 0
	for flag in short_loop.is_short:
		m += flag
	_wall_side(short_loop, a, m, short_verge, main_loop, verge, 0, tool, faces)
	tool.generate_normals()
	var view := MeshInstance3D.new()
	view.mesh = tool.commit()
	var paint := StandardMaterial3D.new()
	paint.vertex_color_use_as_albedo = true
	paint.roughness = 0.8
	view.material_override = paint
	_built.add_child(view)
	var shape := ConcavePolygonShape3D.new()
	shape.set_faces(faces)
	shape.backface_collision = true
	var body := _static_body(shape, Car.LAYER_WALL, "WallBody")
	var slick := PhysicsMaterial.new()
	slick.friction = 0.12
	slick.bounce = 0.12
	body.physics_material_override = slick


## Walls on both edges of a stretch, left open where the other route passes through.
func _wall_side(loop: TrackLoop, from: int, count: int, gap: float, other: TrackLoop, other_gap: float,
		other_flag: int, tool: SurfaceTool, faces: PackedVector3Array) -> void:
	var n := loop.size()
	var thick := 0.5
	for side: float in [1.0, -1.0]:
		for k in count:
			var i := (from + k) % n
			var j := (i + 1) % n
			var pa := loop.points[i] + loop.lefts[i] * side * (loop.half_widths[i] + gap)
			var pb := loop.points[j] + loop.lefts[j] * side * (loop.half_widths[j] + gap)
			if _inside(other, (pa + pb) * 0.5, other_gap, other_flag):
				continue
			var qa := pa + loop.lefts[i] * side * thick
			var qb := pb + loop.lefts[j] * side * thick
			var up := Vector3.UP * wall_height
			var outer := signf(loop.road_curve[i]) != side and absf(loop.road_curve[i]) > 0.008
			var color := Color(0.82, 0.83, 0.86)
			if outer:
				color = Color(0.93, 0.25, 0.2) if (i / 3) % 2 == 0 else Color(0.95, 0.95, 0.95)
			elif loop.is_short[i]:
				color = Color(0.98, 0.72, 0.15) if (i / 2) % 2 == 0 else Color(0.15, 0.15, 0.18)
			var high := Vector3.UP * wall_collision_height
			for edge: Array in [[pa, pb, 1.0], [qb, qa, 0.7], [qa, pa, 1.0], [pb, qb, 1.0]]:
				_quad(tool, edge[0], edge[1], edge[1] + up, edge[0] + up, color * float(edge[2]), side < 0.0)
				for p: Vector3 in [edge[0], edge[1], edge[1] + high, edge[0], edge[1] + high, edge[0] + high]:
					faces.append(p)
			_quad(tool, pa + up, pb + up, qb + up, qa + up, color * 0.9, side < 0.0)


## True when a point lies on the part of a loop that is not shared with the other one.
func _inside(loop: TrackLoop, at: Vector3, gap: float, flag: int) -> bool:
	for i in loop.size():
		if flag == 1 and loop.is_short[i] == 0:
			continue
		if flag == 0 and (loop.progress[i] < split_at - 30.0 or loop.progress[i] > join_at + 30.0):
			continue
		var d := at - loop.points[i]
		if absf(d.dot(loop.tangents[i])) < TrackLoop.STEP and absf(d.dot(loop.lefts[i])) < loop.half_widths[i] + gap - 0.05:
			return true
	return false


func _quad(tool: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, color: Color, flip: bool) -> void:
	var order: Array[Vector3] = [a, b, c, a, c, d]
	if not flip:
		order = [a, c, b, a, d, c]
	for p in order:
		tool.set_color(color)
		tool.add_vertex(p)


func _make_lines() -> void:
	main_loop.build_line(line_margin, 60)
	# The short route is narrow, so its line may use less margin.
	short_loop.build_line(short_line_margin, 60)


func _make_gates() -> void:
	for g in gates.size():
		_gate(g, main_loop, gates[g])
	_gate(alternative_gate, short_loop, gates[alternative_gate])


func _gate(g: int, loop: TrackLoop, at: float) -> void:
	var i := index_of(loop, at)
	var area := Area3D.new()
	area.name = "Gate%d%s" % [g, "Short" if loop == short_loop else ""]
	area.collision_layer = LAYER_GATE
	area.collision_mask = Car.LAYER_CAR
	area.monitorable = false
	var box := BoxShape3D.new()
	var gap := short_verge if loop.is_short[i] else verge
	box.size = Vector3((loop.half_widths[i] + gap) * 2.0, 4.0, 3.0)
	var holder := CollisionShape3D.new()
	holder.shape = box
	holder.position.y = 2.0
	area.add_child(holder)
	area.transform = Transform3D(Basis(-loop.lefts[i], Vector3.UP, -loop.tangents[i]), loop.points[i])
	area.body_entered.connect(func(body: Node3D) -> void: gate_entered.emit(g, body))
	_built.add_child(area)
	if g == 0:
		return
	# Two thin posts mark the gate for the player.
	for side: float in [1.0, -1.0]:
		var post := MeshInstance3D.new()
		var mesh := BoxMesh.new()
		mesh.size = Vector3(0.18, 3.2, 0.18)
		var paint := StandardMaterial3D.new()
		paint.albedo_color = Color(0.2, 0.85, 1.0)
		paint.emission_enabled = true
		paint.emission = Color(0.2, 0.85, 1.0)
		mesh.material = paint
		post.mesh = mesh
		post.position = Vector3(side * (box.size.x * 0.5 + 0.1), 1.6, 0.0)
		area.add_child(post)


## Placeholder surroundings. They give the eye something to measure speed against.
func _make_scenery() -> void:
	var plane := PlaneMesh.new()
	plane.size = Vector2(1200, 1200)
	plane.material = preload("res://data/grass.tres")
	var grass := MeshInstance3D.new()
	grass.mesh = plane
	grass.position.y = -0.03
	_built.add_child(grass)

	var random := RandomNumberGenerator.new()
	random.seed = 11
	var trees: Array[Transform3D] = []
	var blocks: Array[Transform3D] = []
	for i in range(0, main_loop.size(), 3):
		for side: float in [1.0, -1.0]:
			var far := main_loop.half_widths[i] + verge + random.randf_range(5.0, 26.0)
			var at := main_loop.points[i] + main_loop.lefts[i] * side * far
			if _clearance(at) < 5.0:
				continue
			var size := random.randf_range(0.8, 1.5)
			var turn := Basis(Vector3.UP, random.randf_range(0.0, TAU))
			if random.randf() < 0.8:
				trees.append(Transform3D(turn.scaled(Vector3.ONE * size), at + Vector3.UP * 2.6 * size))
			else:
				var tall := random.randf_range(4.0, 12.0)
				blocks.append(Transform3D(turn.scaled(Vector3(6.0, tall, 6.0)), at + Vector3.UP * tall * 0.5))
	var cone := CylinderMesh.new()
	cone.top_radius = 0.0
	cone.bottom_radius = 1.7
	cone.height = 5.2
	cone.radial_segments = 7
	cone.rings = 1
	_scatter(cone, Color(0.12, 0.34, 0.2), trees)
	_scatter(BoxMesh.new(), Color(0.42, 0.4, 0.46), blocks)
	_sign("Qisqa yo‘l", split_at - 22.0, short_loop, Color(0.98, 0.72, 0.15))


## Distance from a point to the nearest road edge, m.
func _clearance(at: Vector3) -> float:
	var least := INF
	for loop: TrackLoop in [main_loop, short_loop]:
		for i in range(0, loop.size(), 2):
			least = minf(least, at.distance_to(loop.points[i]) - loop.half_widths[i] - verge)
	return least


func _scatter(mesh: PrimitiveMesh, color: Color, places: Array[Transform3D]) -> void:
	var paint := StandardMaterial3D.new()
	paint.albedo_color = color
	paint.roughness = 1.0
	mesh.material = paint
	var many := MultiMesh.new()
	many.transform_format = MultiMesh.TRANSFORM_3D
	many.mesh = mesh
	many.instance_count = places.size()
	for i in places.size():
		many.set_instance_transform(i, places[i])
	var view := MultiMeshInstance3D.new()
	view.multimesh = many
	_built.add_child(view)


## Overhead board across the road, readable for oncoming cars.
func _sign(text: String, at: float, loop: TrackLoop, color: Color) -> void:
	var i := index_of(loop, at)
	var board := Label3D.new()
	board.text = text + "  \u2193"
	board.font_size = 220
	board.pixel_size = 0.008
	board.outline_size = 40
	board.modulate = color
	var side := signf((short_loop.points[index_of(short_loop, split_at + 45.0)] - loop.points[i]).dot(loop.lefts[i]))
	board.transform = Transform3D(Basis(-loop.lefts[i], Vector3.UP, -loop.tangents[i]), loop.points[i] + loop.lefts[i] * side * loop.half_widths[i] * 0.6 + Vector3.UP * 5.0)
	_built.add_child(board)


func _static_body(shape: Shape3D, layer: int, title: String) -> StaticBody3D:
	var body := StaticBody3D.new()
	body.name = title
	body.collision_layer = layer
	body.collision_mask = 0
	var holder := CollisionShape3D.new()
	holder.shape = shape
	body.add_child(holder)
	_built.add_child(body)
	return body
