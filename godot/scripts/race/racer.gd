class_name Racer
extends RefCounted
## Everything that belongs to one participant of the race.

var race: RaceManager
var car: Car
var progress: TrackProgress
var laps: LapTracker
var energy: EnergyPool
var abilities: AbilityManager
var bot: AiDriver
var player: PlayerDriver
var place := 1
var finished := false
var finish_time := 0.0


## Distance used for the ranking. It stops at a gate that has not been crossed.
func ranking() -> float:
	var length := progress.track.length
	var cap := INF
	if laps.lap == 0:
		cap = 0.0
	else:
		var gate := laps.next_gate
		cap = (laps.lap - 1) * length + (length if gate == 0 else progress.track.gates[gate]) + 3.0
	return minf(progress.total, cap)
