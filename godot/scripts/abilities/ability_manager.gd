class_name AbilityManager
extends Node
## Uses abilities for one car. The player and the bots both call try_use, nothing else spends energy.

signal used(ability: Ability)
## reason: energy, cooldown, condition or inactive.
signal denied(ability: Ability, reason: StringName)
signal warned(shot: PulseShot)
signal pulse_absorbed(shot: PulseShot)
signal pulse_taken(shot: PulseShot)

@export var abilities: Array[Ability] = []
## Short lock after any ability, s.
@export var shared_cooldown: float = 0.35

var racer: Racer
var active := false
## Shots on their way to this car.
var incoming: Array[PulseShot] = []
var shield_time := 0.0
var uses := {}
var absorbed := 0
var hits_taken := 0

var _cooldowns := {}
var _shared := 0.0


func setup(new_racer: Racer) -> void:
	racer = new_racer
	for ability in abilities:
		_cooldowns[ability.id] = 0.0
		uses[ability.id] = 0


func _physics_process(delta: float) -> void:
	_shared = maxf(0.0, _shared - delta)
	shield_time = maxf(0.0, shield_time - delta)
	for id: StringName in _cooldowns:
		_cooldowns[id] = maxf(0.0, _cooldowns[id] - delta)


func find(id: StringName) -> Ability:
	for ability in abilities:
		if ability.id == id:
			return ability
	return null


func cooldown_left(id: StringName) -> float:
	return _cooldowns.get(id, 0.0)


## Empty when the ability can be used now, otherwise the reason why not.
func obstacle(ability: Ability) -> StringName:
	if not active:
		return &"inactive"
	if _shared > 0.0 or _cooldowns[ability.id] > 0.0:
		return &"cooldown"
	if not racer.energy.can_pay(ability.cost):
		return &"energy"
	if not ability.can_use(racer):
		return &"condition"
	return &""


func try_use(id: StringName) -> bool:
	var ability := find(id)
	if ability == null:
		return false
	var reason := obstacle(ability)
	if reason != &"":
		denied.emit(ability, reason)
		return false
	if not racer.energy.try_spend(ability.cost):
		return false
	_cooldowns[id] = ability.cooldown
	_shared = shared_cooldown
	uses[id] += 1
	ability.execute(racer)
	used.emit(ability)
	return true


func shield_active() -> bool:
	return shield_time > 0.0


func raise_shield(duration: float) -> void:
	shield_time = duration


func warn(shot: PulseShot) -> void:
	incoming.append(shot)
	warned.emit(shot)


## Called by the shot when it arrives. Returns true when a shield took it; the shield is gone after that.
func receive_pulse(shot: PulseShot) -> bool:
	if shield_active():
		shield_time = 0.0
		absorbed += 1
		pulse_absorbed.emit(shot)
		return true
	hits_taken += 1
	pulse_taken.emit(shot)
	return false
