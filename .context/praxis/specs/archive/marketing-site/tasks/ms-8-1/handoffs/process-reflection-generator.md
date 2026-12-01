agent_step: generator
predecessor_reads:
  - task_id: "ms-1-2"
    handoff: "marketing-site/src/styles/global.css (live file; its generator-result handoff was not opened)"
    notes: "The local-import pattern was confirmed from the live global.css header comment, and the prompt's Predecessor Output section was treated as the handoff summary."
tool_friction:
  - pattern: "zsh PIPESTATUS case"
    detail: "Used bash-style ${PIPESTATUS[0]} after piping build/test through tail; under zsh it printed empty, so the exit code was not captured. Re-ran both without a pipe, redirecting to a log file, and read $? directly."
    count: 1
  - pattern: "Truncated lessons index read"
    detail: "The lessons index Read was capped at 327 of 521 lines. The prescribed lessons (schema-generation-invariant, test-failures-never-out-of-scope, handoff-runtime-read) were all in the first page, so the remainder was not paged."
    count: 1
  - pattern: "ls -A printed nothing"
    detail: "ls -A inside docs-site produced no output in one call (likely an alias); switched to targeted checks."
    count: 1
clean_runs:
  - "cp plus diff fidelity proof, and the python-scripted comment/path edits, worked first time."
  - "The isolated-copy build with a guarded mktemp scratch directory and real npm ci succeeded in one Bash call."
  - "rg sweeps with a positive control gave a fully classifiable hit list."
suggestions:
  - "Prompt Verify section: say 'read $? directly, do not pipe to tail' and note that zsh uses lowercase pipestatus, or recommend redirecting output to a log file and then tailing it."
