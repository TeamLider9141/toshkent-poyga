class_name CarStats
extends Resource
## Every handling number of a car. One .tres is shared by the player and the bots.

@export_group("Body")
@export var mass: float = 1200.0
## Pitch, yaw and roll inertia, kg*m^2.
@export var inertia: Vector3 = Vector3(1900.0, 1900.0, 620.0)
@export var com_height: float = 0.42
## Distance from the centre of mass to the front and rear axle, m.
@export var front_axle: float = 1.28
@export var rear_axle: float = 1.32
@export var track_width: float = 1.62
@export var wheel_radius: float = 0.34

@export_group("Suspension")
## Natural bounce frequency, Hz. Higher is stiffer.
@export var spring_hz: float = 2.3
@export_range(0.1, 1.5) var damping_ratio: float = 0.5
## Share of one corner spring added against body roll.
@export var anti_roll: float = 0.5
@export var wheel_travel: float = 0.16
## 1 = tyre force acts at the ground (full body roll), 0 = at the centre of mass (no roll).
@export_range(0.0, 1.0) var roll_influence: float = 0.55

@export_group("Tyres")
@export var grip: float = 1.45
## Above 1 the rear holds better than the front, which keeps the car stable.
@export var rear_grip_bias: float = 1.08
## Slip ratio and slip angle (tangent) where grip peaks.
@export var peak_slip_ratio: float = 0.11
@export var peak_slip_angle: float = 0.14
## Shape of the curve after the peak. Larger C drops off harder.
@export var curve_c: float = 1.38
@export var curve_e: float = 0.1
@export var load_sensitivity: float = 0.08
@export var grass_grip: float = 0.68
@export var grass_drag: float = 0.05
@export var rolling_drag: float = 0.013

@export_group("Drive and brakes")
@export var power_kw: float = 330.0
## Drive force limit at low speed, N.
@export var max_drive_force: float = 13500.0
@export_range(0.0, 1.0) var front_drive_share: float = 0.35
@export var drag: float = 1.85
@export var downforce: float = 1.1
@export var reverse_speed: float = 10.0
## Brake torque relative to what the tyre can hold.
@export var brake_strength: float = 1.12
## 1 = ABS and traction control fully on, 0 = off.
@export_range(0.0, 1.0) var slip_control: float = 1.0
@export var engine_braking: float = 1200.0

@export_group("Steering")
@export var max_steer_deg: float = 35.0
## Extra lock above what the tyres can hold at speed, rad. More makes the nose sharper and less stable.
@export var steer_margin: float = 0.02
@export var steer_rate: float = 3.4
@export var steer_return_rate: float = 5.0

@export_group("Stability")
## Damps the swing between the nose and the direction of travel, 1/s. 0 lets the yaw rate overshoot at speed.
@export var yaw_damping: float = 6.0
## Yaw damping when the rear slides without the drift button.
@export var stability_gain: float = 40.0
@export var stability_max: float = 7.0

@export_group("Drift")
@export var drift_min_speed: float = 9.0
## Rear grip while the drift button is held, relative to normal. The slide itself already costs grip.
@export_range(0.2, 1.2) var drift_rear_grip: float = 1.0
@export var drift_angle_deg: float = 36.0
## How hard the car is pulled to the drift angle (1/s^2) and how much the swing is damped (1/s).
@export var drift_stiffness: float = 45.0
@export var drift_damping: float = 11.0
@export var drift_enter_time: float = 0.12
@export var drift_release_time: float = 0.35

@export_group("Wall recovery")
## Levels the car while fewer than three wheels touch the ground, 1/s^2.
@export var upright: float = 30.0
@export var upright_damping: float = 6.0
## Turns the nose along the wall after contact, 1/s^2.
@export var wall_align: float = 14.0
@export var wall_align_damping: float = 5.0
## Hits steeper than this are not aligned.
@export var wall_align_max_deg: float = 65.0
