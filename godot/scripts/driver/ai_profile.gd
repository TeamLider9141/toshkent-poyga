class_name AiProfile
extends Resource
## Character of one bot. The car and the ability rules are the same for everybody.

@export var bot_name: String = "Bot"
@export var color: Color = Color(0.2, 0.6, 1.0)
@export_group("Driving")
## Share of the possible corner speed the bot uses.
@export_range(0.7, 1.05) var pace: float = 0.97
## How readily it pulls out to pass and how close it goes.
@export_range(0.0, 1.0) var aggression: float = 0.5
## Chance of taking the short route when nothing else speaks for or against it.
@export_range(0.0, 1.0) var risk: float = 0.4
## Drifts for energy while it has less than this.
@export_range(0.0, 100.0) var drift_until: float = 80.0
@export_group("Abilities")
@export var use_pulse: bool = true
@export var use_shield: bool = true
@export var use_boost: bool = true
## Seconds between a warning and the answer to it.
@export var reaction_min: float = 0.35
@export var reaction_max: float = 0.8
## Chance of answering a warning at all.
@export_range(0.0, 1.0) var shield_skill: float = 0.8
## Energy kept back for a shield while a rival behind could attack.
@export_range(0.0, 100.0) var reserve: float = 20.0
## Above 0.5 prefers Pulse, below prefers Boost, when both make sense.
@export_range(0.0, 1.0) var pulse_preference: float = 0.5
