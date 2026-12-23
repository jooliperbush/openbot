OUT="$1"; WIN="$2"; mkdir -p "$OUT"; T="$RUNNER_TEMP/app"; mkdir -p "$T"
curl -fsSL -o "$T/OpenBot-0.93.0-arm64.zip" https://github.com/openbot-hub/openbot/releases/download/v0.93.0/OpenBot-0.93.0-arm64.zip && ditto -xk "$T/OpenBot-0.93.0-arm64.zip" "$T/x"
APP="$T/x/OpenBot.app"; open -a "$APP"
for i in $(seq 40); do PID=$(pgrep -x OpenBot | head -1); [ -n "$PID" ] && [ "$("$WIN" "$PID" | grep -c '"layer":0')" -gt 0 ] && break; sleep 1; done
sleep 6; "$WIN" "$PID" > "$OUT/app-baseline.json"; screencapture -x "$OUT/app-start.png"
AX='tell application "System Events" to tell process "OpenBot"'
osascript -e "$AX to get {name, size, subrole} of windows" > "$OUT/app-ax.txt" 2>&1
"$WIN" sample "$PID" 4500 > "$OUT/app-sample.json" & S=$!
osascript -e 'tell application "System Events" to tell process "OpenBot"' -e 'set w to first window whose subrole is "AXStandardWindow"' -e 'set value of attribute "AXFullScreen" of w to true' -e 'delay 2' -e 'set r to value of attribute "AXFullScreen" of w' -e 'set value of attribute "AXFullScreen" of w to false' -e 'return r' -e 'end tell' > "$OUT/app-full.txt" 2>&1; wait $S; sleep 1
END=$((SECONDS+110)); n=0
while [ $SECONDS -lt $END ]; do n=$((n+1)); D=0.$((RANDOM%8+1)); M=$([ $((n%2)) = 1 ] && echo close || echo toggle)
 if [ $M = close ]; then A='perform action "AXPress" of (value of attribute "AXCloseButton" of w)'; else A='set value of attribute "AXFullScreen" of w to false'; fi
 R=$(osascript -e 'tell application "System Events" to tell process "OpenBot"' -e 'set w to first window whose subrole is "AXStandardWindow"' -e 'set value of attribute "AXFullScreen" of w to true' -e "delay $D" -e "$A" -e 'end tell' 2>&1 | tr '"\n' "' ")
 sleep 3.5; W=$("$WIN" "$PID"); echo "{\"mode\":\"$M\",\"delay\":\"$D\",\"result\":\"$R\",\"windows\":$W}" >> "$OUT/app-cycles.jsonl"
 [ $n -le 4 ] && screencapture -x "$OUT/app-$n-$M.png"
 open -a "$APP"; sleep 1.2; W=$("$WIN" "$PID"); echo "{\"mode\":\"$M-reopened\",\"windows\":$W}" >> "$OUT/app-cycles.jsonl"
 [ $n -le 4 ] && screencapture -x "$OUT/app-$n-$M-reopened.png"
 osascript -e 'tell application "System Events" to set visible of process "OpenBot" to false' >/dev/null 2>&1; sleep .5; open -a "$APP"; sleep 1
 osascript -e 'tell application "System Events" to tell process "OpenBot" to set value of attribute "AXFullScreen" of (first window whose subrole is "AXStandardWindow") to false' >/dev/null 2>&1; sleep 1.2
done
kill "$PID"; true
