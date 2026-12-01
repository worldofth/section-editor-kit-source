agent_step: review-fix
predecessor_reads:
  - task_id: "lpl-5-review"
    handoff: "handoffs/review-result-1.md"
    notes: "review handoff — sourced the L1 location (lines 76/126) and the two named verdicts, plus Section 2/3 outcomes"
  - task_id: "lpl-5-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "authorisation contract — Decision 1 fix-all (L1), Decision 2 approve (nothing to apply), Decision 3 approve all three T-recs"
  - task_id: "lpl-5-1"
    handoff: "(cited indirectly via review handoff; no re-read needed)"
    notes: "L1 fix verified against live PreviewController.php, not against lpl-5-1 handoff prose"
tool_friction:
  - pattern: "Wrong initial path for the phase-5 review report"
    detail: "First `sed`/`awk` attempt targeted `.context/praxis/reviews/phase-5-review.md`; the report actually lives under the spec at `.context/praxis/specs/live-preview-lifecycle/reviews/phase-5-review.md`. One `find` resolved it."
    count: 1
  - pattern: "Mermaid-cli exit code masked by pipe"
    detail: "First mermaid check piped through `tail`, so `$?` reflected tail not mmdc; re-ran with stdout redirected to a file to capture the true exit code (0)."
    count: 1
clean_runs:
  - "All three template-catalogue Edits and the diagram Edits landed first-try — each old_string was unique after reading the target region."
  - "Mermaid parse self-check on the edited diagram passed on the first render (exit 0), confirming the plain-word phrasing avoided the lexer-breakers the new T-rec-1 discipline names."
  - "Two-step progress registration (write session-013.md, then Edit progress/index.yaml header + append entry) applied cleanly."
suggestions:
  - "The review-fix prompt's Context-loading list points at `{spec_path}/reviews/phase-5-review.md`; making the spec-relative reviews path explicit (it is under the spec folder, not a top-level `.context/praxis/reviews/`) would save the one-off find. (Addresses tool_friction #1.)"
  - "The new T-rec-1 mermaid self-check discipline in generator/general.md should note that piping mmdc through `tail`/`head` masks its exit code — redirect stdout to a file and read `$?` directly. (Addresses tool_friction #2; folds into the discipline I just authored.)"
