extends Node
## Placeholder sounds, built from sine waves and noise at start, and two pools of players for one-shots.
## Replace an entry of `sounds` with a real recording to swap a sound.

const RATE := 22050
const UI_VOICES := 6
const WORLD_VOICES := 10
## The same sound does not start twice within this time, s.
const REPEAT_GAP := 0.05

var sounds := {}

var _ui: Array[AudioStreamPlayer] = []
var _world: Array[AudioStreamPlayer3D] = []
var _next_ui := 0
var _next_world := 0
var _last_played := {}


func _ready() -> void:
	_build()
	for i in UI_VOICES:
		var voice := AudioStreamPlayer.new()
		voice.bus = &"UI"
		add_child(voice)
		_ui.append(voice)
	for i in WORLD_VOICES:
		var voice := AudioStreamPlayer3D.new()
		voice.bus = &"SFX"
		voice.attenuation_model = AudioStreamPlayer3D.ATTENUATION_INVERSE_DISTANCE
		voice.unit_size = 12.0
		voice.max_distance = 160.0
		add_child(voice)
		_world.append(voice)


func play(id: StringName, pitch: float = 1.0, volume_db: float = 0.0) -> void:
	if _too_soon(id):
		return
	var voice := _ui[_next_ui]
	_next_ui = (_next_ui + 1) % UI_VOICES
	voice.stream = sounds[id]
	voice.pitch_scale = pitch
	voice.volume_db = volume_db
	voice.play()


func play_at(id: StringName, at: Vector3, pitch: float = 1.0, volume_db: float = 0.0) -> void:
	if _too_soon(id):
		return
	var voice := _world[_next_world]
	_next_world = (_next_world + 1) % WORLD_VOICES
	voice.stream = sounds[id]
	voice.pitch_scale = pitch
	voice.volume_db = volume_db
	voice.global_position = at
	voice.play()


func _too_soon(id: StringName) -> bool:
	var now := Time.get_ticks_msec()
	if now - int(_last_played.get(id, -1000)) < REPEAT_GAP * 1000.0:
		return true
	_last_played[id] = now
	return false


func _build() -> void:
	sounds.engine = _loop(1.0, func(t: float) -> float:
		var v := 0.0
		for h: int in [1, 2, 3, 4, 6, 8]:
			v += sin(TAU * 60.0 * h * t + h * h) / pow(h, 0.8)
		return tanh(v * 0.9) * 0.55)
	var random := RandomNumberGenerator.new()
	random.seed = 7
	var smooth := [0.0, 0.0]
	sounds.skid = _loop(1.0, func(t: float) -> float:
		var white := random.randf_range(-1.0, 1.0)
		smooth[0] += (white - smooth[0]) * 0.45
		smooth[1] += (smooth[0] - smooth[1]) * 0.12
		return (smooth[0] - smooth[1]) * 0.6 + 0.16 * sin(TAU * 930.0 * t + 2.0 * sin(TAU * 13.0 * t)))
	sounds.warning = _shot(0.09, func(t: float) -> float: return signf(sin(TAU * 1180.0 * t)) * 0.35 + 0.3 * sin(TAU * 1770.0 * t))
	sounds.pulse_fire = _shot(0.45, func(t: float) -> float: return sin(TAU * (900.0 * t - 700.0 * t * t)) * 0.7)
	sounds.pulse_hit = _shot(0.6, func(t: float) -> float: return (random.randf_range(-1.0, 1.0) * 0.55 + sin(TAU * (170.0 * t - 110.0 * t * t))) * 0.8)
	sounds.shield_up = _shot(0.35, func(t: float) -> float: return (sin(TAU * (320.0 * t + 900.0 * t * t)) + 0.4 * sin(TAU * (640.0 * t + 1800.0 * t * t))) * 0.5)
	sounds.shield_absorb = _shot(0.8, func(t: float) -> float:
		return (sin(TAU * 1320.0 * t) + 0.7 * sin(TAU * 1987.0 * t) + 0.5 * sin(TAU * 2810.0 * t)) * 0.3 * exp(-t * 4.0) + sin(TAU * 95.0 * t) * 0.6 * exp(-t * 14.0))
	sounds.boost = _shot(1.1, func(t: float) -> float:
		var white := random.randf_range(-1.0, 1.0)
		smooth[0] += (white - smooth[0]) * (0.08 + 0.3 * minf(1.0, t * 4.0))
		return smooth[0] * 1.3 + sin(TAU * (70.0 * t + 60.0 * t * t)) * 0.25)
	sounds.thud = _shot(0.28, func(t: float) -> float: return (sin(TAU * (120.0 * t - 130.0 * t * t)) + random.randf_range(-0.6, 0.6) * exp(-t * 30.0)) * 0.8)
	sounds.count = _shot(0.18, func(t: float) -> float: return sin(TAU * 440.0 * t) * 0.6)
	sounds.go = _shot(0.5, func(t: float) -> float: return (sin(TAU * 880.0 * t) + 0.4 * sin(TAU * 1320.0 * t)) * 0.5)
	sounds.denied = _shot(0.14, func(t: float) -> float: return signf(sin(TAU * 150.0 * t)) * 0.3)
	sounds.lap = _shot(0.5, func(t: float) -> float: return sin(TAU * (660.0 if t < 0.14 else 990.0) * t) * 0.5)


## One-shot with a fast start and a smooth end.
func _shot(length: float, wave: Callable) -> AudioStreamWAV:
	return _render(length, func(t: float) -> float: return wave.call(t) * minf(1.0, t * 200.0) * pow(1.0 - t / length, 1.5), false)


func _loop(length: float, wave: Callable) -> AudioStreamWAV:
	return _render(length, wave, true)


func _render(length: float, wave: Callable, looped: bool) -> AudioStreamWAV:
	var count := int(length * RATE)
	var data := PackedByteArray()
	data.resize(count * 2)
	for i in count:
		data.encode_s16(i * 2, int(clampf(wave.call(float(i) / RATE), -1.0, 1.0) * 32000.0))
	var stream := AudioStreamWAV.new()
	stream.format = AudioStreamWAV.FORMAT_16_BITS
	stream.mix_rate = RATE
	stream.data = data
	if looped:
		stream.loop_mode = AudioStreamWAV.LOOP_FORWARD
		stream.loop_end = count
	return stream
