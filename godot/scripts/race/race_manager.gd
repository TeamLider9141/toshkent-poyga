class_name RaceManager
extends Node3D
## Puts the cars on the grid, runs the countdown, ranks the racers and ends the race.
## Options after "--" on the command line: --autostart, --autopilot, --laps=N, --seed=N, --no-powerups, --quit-at-end

signal state_changed(state: State)
signal countdown_step(left: int)
signal racer_finished(racer: Racer)
signal racer_reset(racer: Racer)

enum State { READY, COUNTDOWN, RACING, FINISHED }

@export var car_scene: PackedScene
@export var pulse: Ability
@export var shield: Ability
@export var boost: Ability
@export var drift_rules: DriftRules
@export_group("Race")
@export_range(1, 20) var laps: int = 3
@export var bots: Array[AiProfile] = []
## Grid position of the player, 0 is the front.
@export var player_slot: int = 3
@export var player_name: String = "Siz"
@export var player_color: Color = Color(0.95, 0.22, 0.28)
## Off: pure driving, no energy and no abilities.
@export var powerups: bool = true
## 0 picks a new seed each race.
@export var random_seed: int = 0

var state := State.READY
var racers: Array[Racer] = []
var player: Racer
## All racers, first place first.
var ranking: Array[Racer] = []
var race_time := 0.0
var countdown := 0.0
var autopilot := false
var quit_at_end := false

## How long a car may be off the road (over a wall or on its roof) before it is put back, s.
@export var lost_time: float = 0.7

var _lost := {}

@onready var track: Track = $Track


func _ready() -> void:
	var autostart := false
	for arg in OS.get_cmdline_user_args():
		var value := arg.get_slice("=", 1)
		match arg.get_slice("=", 0):
			"--autostart": autostart = true
			"--autopilot": autopilot = true
			"--laps": laps = int(value)
			"--seed": random_seed = int(value)
			"--no-powerups": powerups = false
			"--quit-at-end": quit_at_end = true
	if random_seed == 0:
		random_seed = randi()
	track.gate_entered.connect(_on_gate_entered)
	_fill_grid()
	if autostart:
		start()


## Starts the countdown.
func start() -> void:
	if state != State.READY:
		return
	countdown = 3.0
	_set_state(State.COUNTDOWN)
	countdown_step.emit(3)


func _fill_grid() -> void:
	var slot := 0
	for profile: AiProfile in bots:
		if slot == player_slot:
			slot += 1
		_add_racer(slot, profile, false)
		slot += 1
	var pilot: AiProfile = null
	if autopilot:
		pilot = AiProfile.new()
		pilot.bot_name = player_name
		pilot.color = player_color
	player = _add_racer(mini(player_slot, bots.size()), pilot, true)
	ranking = racers.duplicate()


func _add_racer(slot: int, profile: AiProfile, is_player: bool) -> Racer:
	var racer := Racer.new()
	racer.race = self
	racers.append(racer)
	var car: Car = car_scene.instantiate()
	racer.car = car
	car.driver_name = player_name if is_player else profile.bot_name
	car.body_color = player_color if is_player else profile.color
	car.name = "PlayerCar" if is_player else "Bot%d" % slot
	car.engine_on = false
	$Cars.add_child(car)
	car.place(track.grid_slot(slot))

	racer.progress = TrackProgress.new()
	racer.laps = LapTracker.new()
	racer.energy = EnergyPool.new()
	racer.energy.rules = drift_rules
	racer.abilities = AbilityManager.new()
	racer.abilities.abilities = [pulse, shield, boost]
	for part: Node in [racer.progress, racer.laps, racer.energy, racer.abilities]:
		car.add_child(part)
	racer.progress.setup(car, track)
	racer.laps.setup(car, track.gate_count())
	racer.abilities.setup(racer)
	if powerups:
		racer.energy.setup(car, racer.progress)
	if profile:
		racer.bot = AiDriver.new()
		racer.bot.profile = profile
		car.add_child(racer.bot)
		racer.bot.setup(racer, random_seed * 31 + slot)
		if powerups:
			var tactics := AiTactics.new()
			car.add_child(tactics)
			tactics.setup(racer, racer.bot, random_seed * 57 + slot)
	else:
		racer.player = PlayerDriver.new()
		racer.player.racer = racer
		car.add_child(racer.player)
	for node in car.find_children("*", "", true):
		if node.has_method(&"attach"):
			node.attach(racer)
	return racer


func _physics_process(delta: float) -> void:
	_rank()
	match state:
		State.COUNTDOWN:
			var before := ceili(countdown)
			countdown -= delta
			if countdown <= 0.0:
				_go()
			elif ceili(countdown) != before:
				countdown_step.emit(ceili(countdown))
		State.RACING, State.FINISHED:
			race_time += delta
			_rescue(delta)


func _go() -> void:
	for racer in racers:
		racer.car.engine_on = true
		racer.abilities.active = powerups
		if racer.bot:
			racer.bot.active = true
		else:
			racer.player.active = true
	countdown_step.emit(0)
	_set_state(State.RACING)


## Puts back cars that left the road or landed on the roof, so nobody can get stuck outside.
func _rescue(delta: float) -> void:
	for racer in racers:
		var progress := racer.progress
		var limit := progress.loop.half_widths[progress.index] + track.verge + 2.0
		var lost := absf(progress.offset) > limit or racer.car.global_basis.y.y < 0.3 or racer.car.global_position.y < -2.0
		_lost[racer] = _lost.get(racer, 0.0) + delta if lost else 0.0
		if _lost[racer] > lost_time:
			_lost[racer] = 0.0
			respawn(racer)


func _rank() -> void:
	ranking.sort_custom(func(a: Racer, b: Racer) -> bool:
		if a.finished != b.finished:
			return a.finished
		if a.finished:
			return a.finish_time < b.finish_time
		return a.ranking() > b.ranking() if a.laps.lap + b.laps.lap > 0 else a.progress.total > b.progress.total)
	for i in ranking.size():
		ranking[i].place = i + 1


func _on_gate_entered(gate: int, body: Node3D) -> void:
	for racer in racers:
		if racer.car != body or racer.finished:
			continue
		var before := racer.laps.laps_done
		racer.laps.enter_gate(gate, racer.progress.loop.tangents[racer.progress.index])
		if racer.laps.laps_done > before and racer.laps.laps_done >= laps:
			_finish(racer)


func _finish(racer: Racer) -> void:
	racer.finished = true
	racer.finish_time = race_time
	racer.abilities.active = false
	if racer.player:
		racer.player.active = false
		racer.car.steer_input = 0.0
		racer.car.throttle_input = 0.0
		racer.car.drift_input = false
		racer.car.brake_input = 0.35
	else:
		racer.bot.finish()
	racer_finished.emit(racer)
	_rank()
	var all_done := racers.all(func(other: Racer) -> bool: return other.finished)
	if racer == player or all_done:
		_set_state(State.FINISHED)
	if all_done and quit_at_end:
		get_tree().quit()


## Puts a car back on the road, standing still. After a missed gate it returns to the last valid one.
func respawn(racer: Racer) -> void:
	if state != State.RACING or racer.finished:
		return
	var progress := racer.progress
	var at := progress.at
	var short := progress.on_short
	if racer.laps.missed:
		at = track.gates[maxi(racer.laps.last_gate, 0)] + 4.0
		short = false
	var best := track.pose_at(at, 0.0, short)
	for offset: float in [0.0, 2.6, -2.6]:
		var pose := track.pose_at(at, offset, short)
		var free := racers.all(func(other: Racer) -> bool:
			return other == racer or other.car.global_position.distance_to(pose.origin) > 5.0)
		if free:
			best = pose
			break
	racer.car.place(best)
	racer_reset.emit(racer)


func _set_state(next: State) -> void:
	if state == next:
		return
	state = next
	state_changed.emit(state)
