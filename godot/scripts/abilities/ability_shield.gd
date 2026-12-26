class_name ShieldAbility
extends Ability
## Protects from exactly one Pulse, or runs out.

@export var duration: float = 2.5


func can_use(user: Racer) -> bool:
	return not user.abilities.shield_active()


func execute(user: Racer) -> void:
	user.abilities.raise_shield(duration)
