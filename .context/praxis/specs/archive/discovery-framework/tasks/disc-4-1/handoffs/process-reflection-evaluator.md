agent_step: evaluator
tool_friction:
  - pattern: "git diff returned empty for new untracked file"
    detail: "Phase Q calls for running `git diff .frameworks/discovery/routes/discovery-identity/SKILL.md` to see the full diff. Because the SKILL.md is an untracked new file (not staged), `git diff` returned no output. Had to rely on direct file Read instead of diff review. No retry needed — the Read was already planned — but the prompt's Phase Q instruction to use git diff is not actionable for untracked files."
    count: 1
clean_runs:
  - "All Phase S, P, Po bash commands executed correctly on first attempt with the required `cd /data/projects/wp-component-editor/ &&` prefix."
  - "rg portability grep (Phase Po) returned zero matches on first invocation — no refinement needed."
  - "python3 yaml.safe_load validation for the skip-log fenced block ran cleanly first attempt."
  - "Read of SKILL.md, init SKILL.md, golden-circle.md, ikigai.md, and communication-style.md all loaded on first call without friction."
  - "All phase heading and gate-language grep patterns matched expected line locations on first invocation."
suggestions:
  - "Phase Q's git diff instruction could note that for untracked files (new deliverables that have not been staged), the evaluator should use a direct file Read in place of git diff. Adding a parenthetical — '(or `git diff --no-index /dev/null <file>` / direct Read if the file is untracked)' — would eliminate the ambiguity."
