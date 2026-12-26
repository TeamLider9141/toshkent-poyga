class_name EnergyPool
extends Node
## Energy of one car. Every ability is paid from here and only controlled drifting fills it.

signal spent(cost: float)
signal refused(cost: float)

@export var rules: DriftRules

var amount := 0.0
## True while a drift is paying.
var earning := false
## Why the last tick earned nothing: angle, speed, progress, wall, contact, hit, grass, hold or full.
var blocked_by: StringName = &"angle"
var total_earned := 0.0
var total_spent := 0.0

var _car: Car
var _progress: TrackProgress
var _hold := 0.0


func setup(car: Car, progress: TrackProgress) -> void:
	_car = car
	_progress = progress
	amount = rules.start_energy


func can_pay(cost: float) -> bool:
	return amount >= cost


## The only way to take energy out. Never goes below zero.
func try_spend(cost: float) -> bool:
	if cost < 0.0 or amount < cost:
		refused.emit(cost)
		return false
	amount -= cost
	total_spent += cost
	spent.emit(cost)
	return true


func _physics_process(delta: float) -> void:
	if _car == null:
		return
	blocked_by = _obstacle()
	if blocked_by != &"":
		_hold = 0.0
		earning = false
		return
	_hold += delta
	if _hold < rules.min_hold:
		blocked_by = &"hold"
		earning = false
		return
	var angle := rad_to_deg(absf(_car.slip_angle))
	var share := lerpf(rules.min_angle_share, 1.0, clampf(inverse_lerp(rules.min_angle, rules.full_angle, angle), 0.0, 1.0))
	var gain := minf(_progress.gained * rules.energy_per_metre * share, rules.capacity - amount)
	amount += gain
	total_earned += gain
	earning = true


func _obstacle() -> StringName:
	var angle := rad_to_deg(absf(_car.slip_angle))
	if angle < rules.min_angle or angle > rules.max_angle:
		return &"angle"
	if _car.speed < rules.min_speed:
		return &"speed"
	if _car.wall_contact_age < rules.wall_block:
		return &"wall"
	if _car.car_contact_age < rules.car_block:
		return &"contact"
	if _car.pulse_hit_age < rules.hit_block:
		return &"hit"
	if _car.grounded_wheels < 3 or _car.wheels_on_grass > rules.max_grass_wheels:
		return &"grass"
	if _progress.speed_along < rules.min_progress_speed or _progress.gained <= 0.0:
		return &"progress"
	if amount >= rules.capacity:
		return &"full"
	return &""
