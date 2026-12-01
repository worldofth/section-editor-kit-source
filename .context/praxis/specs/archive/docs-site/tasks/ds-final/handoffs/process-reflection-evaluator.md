agent_step: evaluator
predecessor_reads:
  - task_id: "ds-final"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing for Pass 1 (Acceptance Reasoning substantiveness check) and for locating the exact summary text to re-verify in Pass 2"
tool_friction:
  - pattern: "git diff --stat HEAD showed a third modified file not anticipated by the prompt's carve-out"
    detail: "The prompt's scope-containment carve-out only anticipated ds-review-full's uncommitted review-fix changes bleeding into git diff --stat. The actual third file (tasks/ds-final/handoffs/index.yaml) was a different case — the task's own handoff-registration ledger. Resolved by spot-checking five other tasks' handoffs/index.yaml (ds-11-review, ds-4-2, ds-1-1, ds-9.5-2, ds-6-review) to confirm this write is a universal per-step framework pattern, not generator scope creep, before concluding it wasn't a Critical finding."
    count: 1
clean_runs:
  - "YAML parse verification (python3 -c 'import yaml...') on both files — single command each, no retries."
  - "rg -n '^- name: ' completed.yaml gave a clean full-file entry list in one call, making the precedent-format comparison (starterkit-themes, frontend-framework, frontend-flow-restructure, frontend-quality-floor-and-budgets) a straightforward set of targeted Read offsets."
  - "Cross-referencing the full-spec review's Netlify/A3 language against spec.md's AVL row and follow-up.md's item 2 in three parallel rg/Read calls converged quickly on a consistent, well-evidenced picture — no dead ends."
suggestions:
  - "Phase A criterion 6's scope-containment carve-out could name the per-task handoffs/index.yaml registration write explicitly as an expected non-violating third file, the same way it names ds-review-full's uncommitted changes — would save the spot-check-five-other-tasks detour this run needed to confirm the pattern was universal rather than task-specific."
  - "The prompt's Claim-1 authoring guidance (in the generator prompt, not this evaluator prompt) itself contains the phrase 'deployed to Netlify' verbatim, which the generator partly inherited. A future revision of that guidance sentence to already say 'Netlify deploy pipeline configured' would remove the seed of the High finding at the source rather than relying on the evaluator to catch it downstream."
