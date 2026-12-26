class_name BoostAbility
extends Ability
## Short burst of speed.

## Extra forward acceleration, m/s^2.
@export var accel: float = 9.0
## The push fades out near this speed, m/s.
@export var top_speed: float = 66.0
@export var duration: float = 1.5


func execute(user: Racer) -> void:
	user.car.start_boost(accel, top_speed, duration)
