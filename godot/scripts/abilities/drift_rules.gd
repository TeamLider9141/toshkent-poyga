class_name DriftRules
extends Resource
## When a drift earns energy and how much. Shared by the player and the bots.

@export_group("Pool")
@export var capacity: float = 100.0
@export var start_energy: float = 25.0
@export_group("Earning")
## Energy for every metre of new track covered while drifting at the full angle.
@export var energy_per_metre: float = 0.42
## Slip angle where earning starts, and where it reaches the full rate, degrees.
@export var min_angle: float = 14.0
@export var full_angle: float = 28.0
## Above this the car is spinning, not drifting.
@export var max_angle: float = 60.0
## Share of the full rate paid at min_angle.
@export_range(0.0, 1.0) var min_angle_share: float = 0.5
@export_group("Conditions")
@export var min_speed: float = 11.0
## Speed along the track direction, m/s. This is what "forward progress" means here.
@export var min_progress_speed: float = 9.0
## A slide must last this long before it pays.
@export var min_hold: float = 0.2
## More wheels than this on the grass stop the earning.
@export_range(0, 4) var max_grass_wheels: int = 1
## No energy for this long after touching a wall, another car, or being hit by a Pulse, s.
@export var wall_block: float = 0.8
@export var car_block: float = 0.3
@export var hit_block: float = 1.5
