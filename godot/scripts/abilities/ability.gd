class_name Ability
extends Resource
## Base of all abilities: price, cooldown and one effect. Subclasses override can_use and execute.

@export var id: StringName
@export var title: String
@export var color: Color = Color.WHITE
@export var cost: float = 30.0
@export var cooldown: float = 1.0


## Extra conditions besides energy and cooldown, for example a target in sight.
func can_use(_user: Racer) -> bool:
	return true


func execute(_user: Racer) -> void:
	pass
