# Process reflection: documentation, psl-6-4

Friction points:

1. The first flip run failed on every call. The script held the file list in a zsh string variable (`F=$(rg -l …)`) and passed `$F` to `sed -i`, so zsh did not word-split it and `sed` read one path containing newlines ("can't read ./session-033.md\n./session-038.md…"), and the script then printed an empty closed count. The shell-hazards file covers command and path lists held in strings (hazard 2), but I read the rule as being about commands and fixed lists. The fix was an array, `F=(${(f)"$(rg -l …)"})` with `"${F[@]}"`, and the second run flipped all 93 copies. No file changed in the failed run, so nothing was left half-flipped.
2. The template's bare per-owner sed (one pattern per owner) cannot close notes to different items when one tag covers several bodies (`psl-3-review → psl-6-4` is three notes, `psl-6-3 → psl-6-4` is two). I grouped by tag plus the first 60 characters of the body with `uniq -c` first, which summed to exactly 93 and gave a body-anchored lead for each flip. The `rg -N -o` form with `.{0,60}` did that in one call.
3. Appending the re-carried lines took one loop of `sed -n '<n>p' >> session-041.md`, which worked; the Write tool was used for the prose part first as the template requires.
