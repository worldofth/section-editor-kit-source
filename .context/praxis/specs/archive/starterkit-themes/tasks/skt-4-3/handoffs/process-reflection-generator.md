agent_step: generator
predecessor_reads:
  - task_id: "skt-4-1"
    handoff: "vocabulary/fieldwork-vocabulary.md"
    notes: "Not a handoffs/ file (this task's prompt names it directly as the canonical field map alongside content-hierarchy.md). Read it because skt-4-1 was present; it superseded content-hierarchy.md's raw block-3/4/5 prose with exact field handles, placeholder attachment ids (101, 201-206, 208, 301, 401-403), and dimensions/aspect intent (e.g. showreel posterImage as a 16:9 reel-poster shape), which the manifest.yaml roles cite directly."
tool_friction:
  - pattern: "zsh array-length expansion syntax mismatch"
    detail: "First attempt to loop over parallel bash arrays used bash's `${!NAMES[@]}` index-expansion syntax directly in an inline Bash tool command; the shell here is zsh, which rejected it with 'bad substitution'. Rewrote as a script file with `#!/usr/bin/env bash` shebang and pipe-delimited single-array entries (`name|id|w|h` + IFS read), then invoked via `bash script.sh` instead of relying on the ambient zsh."
    count: 1
clean_runs:
  - "curl -fsSL -o <dest> <picsum-url> succeeded on the first attempt for all 12 pinned /id/{id}/{w}/{h}.jpg URLs — no retries, no HTTP errors, no network blockage."
  - "file -b <path> plus stat -c%s <path> cleanly confirmed all 12 downloads as real progressive JPEGs at the exact requested pixel dimensions with non-trivial byte sizes (14 KB-262 KB range), no 0-byte files or HTML error bodies."
suggestions:
  - "For the zsh array-loop friction: task prompts that ask for batch curl fetches in this environment could note upfront that inline Bash-tool array expansions should use zsh-safe syntax or be written to a script file with an explicit bash shebang, saving the one-shot discovery retry."
