agent_step: generator
tool_friction:
  - pattern: "Regex character escaping in Bash rg command"
    detail: "First rg search for namespace-prefixed handles used pipe-separated terms inside a character class — returned hits from the YAML files being deleted rather than the live PHP. Needed a separate check on ConfigTransformer.php to confirm the one legitimate historical comment."
    count: 1
clean_runs:
  - "File deletion via Bash rm + rmdir worked cleanly on first attempt."
  - "All four Edit calls succeeded on first try — files were read before editing."
  - "Final verification grep confirmed no orphaned configs/meta references remain."
  - "Distinguishing stale comments (old approach described as active) from legitimate contrast comments (old approach named for historical clarity) was straightforward given the task's explicit criteria."
suggestions:
  - "For the regex friction: prompt could note that rg pipe-separated alternatives inside bracket expressions don't work as expected — use alternation syntax (a|b|c) outside brackets instead."
