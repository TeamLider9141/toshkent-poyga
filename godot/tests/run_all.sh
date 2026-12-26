#!/bin/bash
# Runs the headless checks in parallel, at low priority. Usage: tests/run_all.sh [name ...]
# "balance" is not in the default list: it only prints statistics and takes longer.
cd "$(dirname "$0")/.." || exit 2
godot=${GODOT:-$(ls .asboblar/Godot_v4*_linux.x86_64 | head -1)}
checks=("$@")
[ ${#checks[@]} -eq 0 ] && checks=(handling energy laps abilities recovery race player)
mkdir -p tests/out
"$godot" --headless --path . --import > tests/out/import.log 2>&1
pids=()
for name in "${checks[@]}"; do
	nice -n 10 timeout 180 "$godot" --headless --fixed-fps 120 --path . "res://tests/$name.tscn" > "tests/out/$name.log" 2>&1 &
	pids+=($!)
done
failed=0
for i in "${!pids[@]}"; do
	wait "${pids[$i]}" || failed=1
	log="tests/out/${checks[$i]}.log"
	echo "== ${checks[$i]}"
	grep -E "^(OK|FAIL|      )|checks passed|FAILED" "$log"
	# A script error does not change the exit code of Godot, so look for it here.
	if grep -E "SCRIPT ERROR|Parse Error|^ERROR" "$log"; then failed=1; fi
done
exit $failed
