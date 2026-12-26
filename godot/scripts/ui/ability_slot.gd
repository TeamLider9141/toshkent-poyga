class_name AbilitySlot
extends PanelContainer
## One ability on the HUD: name, key, price, and whether it can be used now and if not, why.

const REASONS := {
	&"energy": "Energiya kam",
	&"cooldown": "Kuting",
	&"inactive": "",
}

var ability: Ability
var _style: StyleBoxFlat
var _flash := 0.0

@onready var _title: Label = %Title
@onready var _key: Label = %Key
@onready var _cost: Label = %Cost
@onready var _state: Label = %State


func setup(new_ability: Ability, key: String) -> void:
	ability = new_ability
	_title.text = ability.title
	_key.text = key
	_cost.text = str(int(ability.cost))
	_style = get_theme_stylebox(&"panel").duplicate()
	add_theme_stylebox_override(&"panel", _style)


func flash() -> void:
	_flash = 1.0


func refresh(manager: AbilityManager, delta: float) -> void:
	_flash = move_toward(_flash, 0.0, delta * 3.0)
	var reason := manager.obstacle(ability)
	var ready_now := reason == &""
	var text := "Tayyor"
	var active := ability.id == &"shield" and manager.shield_active()
	if active:
		text = "Yoqilgan %.1f" % manager.shield_time
	elif reason == &"condition":
		text = "Nishon yo‘q" if ability.id == &"pulse" else "Yoqilgan"
	elif not ready_now:
		text = REASONS[reason]
	_state.text = text
	var lit := ready_now or active
	_style.border_color = ability.color if lit else Color(1, 1, 1, 0.15)
	_style.bg_color = Color(0.03, 0.04, 0.08, 0.78).lerp(ability.color, _flash * 0.7 + (0.22 if lit else 0.0))
	_title.modulate = Color.WHITE if lit else Color(1, 1, 1, 0.5)
	_state.modulate = ability.color.lightened(0.3) if lit else Color(1, 1, 1, 0.6)
	_cost.modulate = Color(1.0, 0.82, 0.25) if manager.racer.energy.can_pay(ability.cost) else Color(1.0, 0.4, 0.35)
