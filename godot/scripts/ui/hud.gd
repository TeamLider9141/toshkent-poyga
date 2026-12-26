class_name Hud
extends CanvasLayer
## Race HUD. Reads the race and the player's racer, never changes them (except starting and restarting the race).

const KEYS := {&"pulse": "J", &"shield": "K", &"boost": "L"}
const PINK := Color(1.0, 0.25, 0.5)
const BLUE := Color(0.35, 0.88, 1.0)
const GOLD := Color(1.0, 0.82, 0.25)

@export var slot_scene: PackedScene

var race: RaceManager
var _slots: Array[AbilitySlot] = []
var _message_time := 0.0
var _glow := 0.0
var _count_time := 0.0

@onready var _race_info: Control = %RaceInfo
@onready var _place: Label = %Place
@onready var _place_total: Label = %PlaceTotal
@onready var _lap: Label = %Lap
@onready var _time: Label = %Time
@onready var _best: Label = %Best
@onready var _order: Label = %Order
@onready var _speed: Label = %Speed
@onready var _energy_text: Label = %EnergyText
@onready var _drift_text: Label = %DriftText
@onready var _bar: EnergyBar = %EnergyBar
@onready var _slot_row: HBoxContainer = %Slots
@onready var _power_box: Control = %PowerBox
@onready var _warning: Control = %Warning
@onready var _warning_text: Label = %WarningText
@onready var _warning_help: Label = %WarningHelp
@onready var _warning_bar: ProgressBar = %WarningBar
@onready var _message: Label = %Message
@onready var _count: Label = %Count
@onready var _edge: ColorRect = %Edge
@onready var _start_panel: Control = %StartPanel
@onready var _result_panel: Control = %ResultPanel
@onready var _result_title: Label = %ResultTitle
@onready var _result_rows: GridContainer = %ResultRows


func _ready() -> void:
	race = get_parent() as RaceManager
	await race.ready
	var player := race.player
	_power_box.visible = race.powerups
	_bar.capacity = race.drift_rules.capacity
	for ability in player.abilities.abilities:
		var slot: AbilitySlot = slot_scene.instantiate()
		_slot_row.add_child(slot)
		slot.setup(ability, KEYS[ability.id])
		_slots.append(slot)
		_bar.marks.append([ability.cost, ability.color])
	player.abilities.used.connect(_on_used)
	player.abilities.denied.connect(_on_denied)
	player.abilities.pulse_absorbed.connect(func(_shot: PulseShot) -> void: _say("Qalqon impulsni ushlab qoldi!", BLUE, 1.6, 0.8))
	player.abilities.pulse_taken.connect(func(_shot: PulseShot) -> void: _say("Impuls tegdi!", PINK, 1.6, 1.0))
	player.laps.lap_completed.connect(_on_lap)
	player.laps.gate_missed.connect(func(_gate: int) -> void: _say("Nazorat nuqtasi o‘tkazib yuborildi. Qaytish: R", GOLD, 4.0))
	race.countdown_step.connect(_on_countdown)
	race.state_changed.connect(_on_state)
	race.racer_finished.connect(func(_racer: Racer) -> void:
		if race.state == RaceManager.State.FINISHED:
			_fill_results())
	race.racer_reset.connect(func(racer: Racer) -> void:
		if racer == race.player:
			_say("Yo‘lga qaytarildi", Color.WHITE, 1.2))
	_on_state(race.state)
	_edge.material.set_shader_parameter(&"strength", 0.0)


func _unhandled_input(event: InputEvent) -> void:
	if race and event.is_action_pressed(&"start_race"):
		if race.state == RaceManager.State.READY:
			race.start()
		elif race.state == RaceManager.State.FINISHED:
			get_tree().reload_current_scene()


func _process(delta: float) -> void:
	if race == null or race.player == null or _slots.is_empty():
		return
	var player := race.player
	_place.text = str(player.place)
	_place_total.text = "/%d-o‘rin" % race.racers.size()
	_lap.text = "Aylana %d/%d" % [clampi(player.laps.lap, 1, race.laps), race.laps]
	_time.text = clock(player.finish_time if player.finished else race.race_time)
	_best.text = "Eng yaxshi aylana: " + (clock(player.laps.best_lap) if player.laps.best_lap > 0.0 else "—")
	var names := ""
	for racer in race.ranking:
		names += "%d. %s\n" % [racer.place, racer.car.driver_name]
	_order.text = names.strip_edges()
	_speed.text = str(roundi(player.car.speed * 3.6))
	_bar.amount = player.energy.amount
	_bar.earning = player.energy.earning
	_energy_text.text = "Energiya %d" % floori(player.energy.amount)
	_drift_text.text = _drift_state(player)
	_drift_text.modulate = GOLD if player.energy.earning else Color(1, 1, 1, 0.75)
	for slot in _slots:
		slot.refresh(player.abilities, delta)
	_show_warning(player)
	_message_time -= delta
	_message.modulate.a = clampf(_message_time * 3.0, 0.0, 1.0)
	_count_time -= delta
	_count.modulate.a = clampf(_count_time * 3.0, 0.0, 1.0)
	_glow = move_toward(_glow, 0.0, delta * 1.6)
	if not player.abilities.incoming.is_empty():
		_edge.material.set_shader_parameter(&"tint", PINK)
		_edge.material.set_shader_parameter(&"strength", 0.55 + 0.35 * sin(Time.get_ticks_msec() * 0.02))
	else:
		_edge.material.set_shader_parameter(&"strength", _glow)


func _drift_state(player: Racer) -> String:
	if player.energy.earning:
		return "Drift: energiya yig‘ilmoqda"
	if player.car.is_drifting():
		match player.energy.blocked_by:
			&"wall": return "Devorga tegdi: energiya yo‘q"
			&"grass": return "Yo‘ldan chiqdi: energiya yo‘q"
			&"speed", &"progress": return "Oldinga yurmayapti: energiya yo‘q"
			&"full": return "Energiya to‘la"
	return ""


func _show_warning(player: Racer) -> void:
	var next: PulseShot = null
	for shot in player.abilities.incoming:
		if next == null or shot.time_left < next.time_left:
			next = shot
	_warning.visible = next != null
	if next == null:
		return
	_warning_bar.max_value = next.flight_time
	_warning_bar.value = next.time_left
	var shield := player.abilities.find(&"shield")
	if player.abilities.shield_active():
		_warning_text.text = "Qalqon yoqilgan"
		_warning_help.text = "Impuls qaytariladi"
	elif player.energy.can_pay(shield.cost):
		_warning_text.text = "Impuls kelmoqda!"
		_warning_help.text = "Qalqonni yoqing: %s" % KEYS[&"shield"]
	else:
		_warning_text.text = "Impuls kelmoqda!"
		_warning_help.text = "Qalqonga energiya yetmaydi"


func _on_used(ability: Ability) -> void:
	for slot in _slots:
		if slot.ability == ability:
			slot.flash()
	if ability.id != &"pulse":
		return
	# Tell the player how the shot ended.
	for racer in race.racers:
		for shot in racer.abilities.incoming:
			if shot.user == race.player:
				shot.finished.connect(_on_own_shot.bind(racer.car.driver_name))


func _on_own_shot(result: StringName, target: String) -> void:
	match result:
		&"hit": _say("Impuls tegdi: " + target, GOLD, 1.6)
		&"absorbed": _say(target + " qalqon bilan himoyalandi", BLUE, 1.6)
		&"wall": _say("Impuls devorga urildi", Color.WHITE, 1.6)


func _on_denied(ability: Ability, reason: StringName) -> void:
	Sfx.play(&"denied")
	match reason:
		&"energy": _say("%s uchun energiya yetmaydi" % ability.title, Color.WHITE, 1.0)
		&"condition": _say("Oldinda nishon yo‘q" if ability.id == &"pulse" else "Qalqon yoqilgan", Color.WHITE, 1.0)


func _on_lap(lap: int, time: float) -> void:
	Sfx.play(&"lap")
	if lap < race.laps:
		_say("%d-aylana: %s" % [lap, clock(time)], Color.WHITE, 2.0)


func _on_countdown(left: int) -> void:
	_count.text = str(left) if left > 0 else "Olg‘a!"
	_count_time = 1.0
	Sfx.play(&"count" if left > 0 else &"go")


func _on_state(state: RaceManager.State) -> void:
	_start_panel.visible = state == RaceManager.State.READY
	_race_info.visible = state != RaceManager.State.READY
	_result_panel.visible = state == RaceManager.State.FINISHED
	if state == RaceManager.State.FINISHED:
		_fill_results()


func _fill_results() -> void:
	_result_title.text = "%d-o‘rin" % race.player.place if race.player.finished else "Poyga tugadi"
	for child in _result_rows.get_children():
		child.queue_free()
	for racer in race.ranking:
		var cells: Array[String] = [
			str(racer.place), racer.car.driver_name,
			clock(racer.finish_time) if racer.finished else "yo‘lda",
			clock(racer.laps.best_lap) if racer.laps.best_lap > 0.0 else "—"]
		for i in cells.size():
			var label := Label.new()
			label.text = cells[i]
			label.size_flags_horizontal = Control.SIZE_EXPAND_FILL if i == 1 else Control.SIZE_FILL
			if racer == race.player:
				label.modulate = GOLD
			_result_rows.add_child(label)


func _say(text: String, color: Color, time: float, glow: float = 0.0) -> void:
	_message.text = text
	_message.self_modulate = color
	_message_time = time
	if glow > 0.0:
		_edge.material.set_shader_parameter(&"tint", color)
		_glow = glow


static func clock(time: float) -> String:
	return "%d:%05.2f" % [int(time) / 60, fmod(time, 60.0)]
