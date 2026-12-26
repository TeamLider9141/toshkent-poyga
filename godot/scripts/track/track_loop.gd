class_name TrackLoop
extends RefCounted
## One complete way round the track, resampled at even steps: the main loop, or the loop through the short route.
## Holds the centre line, the widths, the racing line and the speed the line allows.

const STEP := 2.0

var points := PackedVector3Array()
var tangents := PackedVector3Array()
## Unit vector to the left of the direction of travel.
var lefts := PackedVector3Array()
var half_widths := PackedFloat32Array()
## Progress on the main loop, m. Equal on both loops where they share the road.
var progress := PackedFloat32Array()
## True where the sample lies on the short route.
var is_short := PackedByteArray()

## Smoothed curvature of the centre line, 1/m, positive to the left.
var road_curve := PackedFloat32Array()

var line := PackedVector3Array()
var line_offset := PackedFloat32Array()
## Signed curvature of the racing line, 1/m, positive to the left.
var line_curve := PackedFloat32Array()
var line_speed := PackedFloat32Array()


func size() -> int:
	return points.size()


func wrap_index(i: int) -> int:
	return posmod(i, points.size())


## Fills tangents and left vectors from the points.
func finish_shape() -> void:
	var n := points.size()
	tangents.resize(n)
	lefts.resize(n)
	for i in n:
		var t := (points[(i + 1) % n] - points[(i - 1 + n) % n])
		t.y = 0.0
		t = t.normalized()
		tangents[i] = t
		lefts[i] = Vector3.UP.cross(t)
	road_curve.resize(n)
	for i in n:
		road_curve[i] = tangents[(i - 4 + n) % n].signed_angle_to(tangents[(i + 4) % n], Vector3.UP) / (8.0 * STEP)


## Nearest sample. Looks near hint first and only searches everything when that is far off.
func nearest(at: Vector3, hint: int = -1) -> int:
	var n := points.size()
	if hint >= 0:
		var best := hint
		var best_distance := INF
		for k in range(-12, 13):
			var i := posmod(hint + k, n)
			var d := _flat(points[i], at)
			if d < best_distance:
				best_distance = d
				best = i
		if best_distance < 26.0 * 26.0 and absi(wrapi(best - hint, -n / 2, n / 2)) < 12:
			return best
	var found := 0
	var closest := INF
	for i in n:
		var d := _flat(points[i], at)
		if d < closest:
			closest = d
			found = i
	return found


func lateral(at: Vector3, i: int) -> float:
	return (at - points[i]).dot(lefts[i])


## Place along the loop as a fractional sample number.
func spot_of(at: Vector3, i: int) -> float:
	return i + clampf((at - points[i]).dot(tangents[i]) / STEP, -1.0, 1.0)


func point_at(spot: float, offset: float) -> Vector3:
	var i := wrap_index(floori(spot))
	var j := wrap_index(i + 1)
	var part := spot - floorf(spot)
	return points[i].lerp(points[j], part) + lefts[i].lerp(lefts[j], part) * offset


## Progress including the part between two samples.
func exact_progress(at: Vector3, i: int, main_length: float) -> float:
	var n := points.size()
	var along := clampf((at - points[i]).dot(tangents[i]) / STEP, -1.0, 1.0)
	var j := (i + 1) % n if along >= 0.0 else (i - 1 + n) % n
	var gap := wrapf(progress[j] - progress[i], -main_length * 0.5, main_length * 0.5)
	return fposmod(progress[i] + gap * absf(along), main_length)


## Smooth line with little bending inside the road (close to, not exactly, the fastest one), found by relaxing a chain of points.
func build_line(edge_margin: float, passes: int) -> void:
	var n := points.size()
	line_offset = PackedFloat32Array()
	line_offset.resize(n)
	line = points.duplicate()
	for stride: int in [40, 24, 14, 8, 4, 2, 1]:
		for p in passes:
			for i in n:
				var a := line[(i - stride + n) % n]
				var b := line[(i + stride) % n]
				# Aim slightly past the chord so that the line keeps bending evenly through long corners.
				var a2 := line[(i - 2 * stride + n) % n]
				var b2 := line[(i + 2 * stride) % n]
				var goal := (a + b) * (2.0 / 3.0) - (a2 + b2) / 6.0
				var room := maxf(0.0, half_widths[i] - edge_margin)
				var o := clampf((goal - points[i]).dot(lefts[i]), -room, room)
				line_offset[i] = lerpf(line_offset[i], o, 0.7)
				line[i] = points[i] + lefts[i] * line_offset[i]
	line_curve.resize(n)
	var raw := PackedFloat32Array()
	raw.resize(n)
	for i in n:
		var u := line[i] - line[(i - 3 + n) % n]
		var w := line[(i + 3) % n] - line[i]
		raw[i] = u.signed_angle_to(w, Vector3.UP) / maxf(0.1, (u.length() + w.length()) * 0.5)
	for i in n:
		var sum := 0.0
		for k in range(-3, 4):
			sum += raw[(i + k + n) % n]
		line_curve[i] = sum / 7.0


## Highest speed at each point for given cornering, braking and drive limits.
func build_speeds(side_accel: float, brake_accel: float, top_speed: float) -> PackedFloat32Array:
	var n := points.size()
	var speeds := PackedFloat32Array()
	speeds.resize(n)
	for i in n:
		speeds[i] = minf(top_speed, sqrt(side_accel / maxf(absf(line_curve[i]), 1e-4)))
	for turn in 2:
		for i in range(n - 1, -1, -1):
			var j := (i + 1) % n
			var ds := line[i].distance_to(line[j])
			speeds[i] = minf(speeds[i], sqrt(speeds[j] * speeds[j] + 2.0 * brake_accel * ds))
	return speeds


static func _flat(a: Vector3, b: Vector3) -> float:
	var x := a.x - b.x
	var z := a.z - b.z
	return x * x + z * z
