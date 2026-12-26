class_name PulseAbility
extends Ability
## Sends a slow, visible shot at the nearest rival ahead in sight. The target is warned the moment it is fired.

const SHOT := preload("res://scenes/pulse_shot.tscn")

@export_group("Targeting")
@export var max_range: float = 65.0
@export var min_range: float = 4.0
## Half angle of the aiming cone around the nose, degrees.
@export var cone: float = 50.0
@export_group("Flight")
## The shot never arrives sooner than this, so the target can always raise a Shield, s.
@export var warning_time: float = 1.3
## Closing speed on long shots, m/s.
@export var closing_speed: float = 42.0
@export_group("Hit")
## Sideways speed added, m/s.
@export var side_speed: float = 4.5
## Turn added, rad/s.
@export var twist: float = 0.6
## Share of the forward speed taken away, so that a hit also costs something on a straight.
@export_range(0.0, 0.5) var speed_loss: float = 0.2
@export var grip_factor: float = 0.5
@export var grip_time: float = 0.5


func can_use(user: Racer) -> bool:
	return find_target(user) != null


func execute(user: Racer) -> void:
	launch(user, find_target(user))


## The effect of an unblocked hit. side is +1 for left, -1 for right.
func strike(car: Car, side: float) -> void:
	car.shove(side, side_speed, twist, speed_loss, grip_factor, grip_time)


func launch(user: Racer, target: Racer) -> PulseShot:
	var shot: PulseShot = SHOT.instantiate()
	shot.setup(self, user, target)
	user.race.add_child(shot)
	return shot


## Nearest rival ahead, in the cone, in range and not hidden by a wall. Call from the physics step.
func find_target(user: Racer) -> Racer:
	var from := user.car.global_position + Vector3.UP * PulseShot.HEIGHT
	var nose := -user.car.global_basis.z
	var best: Racer = null
	var best_distance := max_range
	for other in user.race.racers:
		if other == user or other.finished or other.car.pulse_hit_age < 2.0 or other.abilities.incoming.size() > 0:
			continue
		var to := other.car.global_position + Vector3.UP * PulseShot.HEIGHT - from
		var distance := to.length()
		if distance < min_range or distance >= best_distance:
			continue
		if nose.angle_to(to) > deg_to_rad(cone):
			continue
		var ray := PhysicsRayQueryParameters3D.create(from, from + to, Car.LAYER_WALL)
		if not user.car.get_world_3d().direct_space_state.intersect_ray(ray).is_empty():
			continue
		best = other
		best_distance = distance
	return best
