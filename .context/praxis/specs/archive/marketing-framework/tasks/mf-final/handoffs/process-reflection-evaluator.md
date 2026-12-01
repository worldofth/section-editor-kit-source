agent_step: evaluator
predecessor_reads:
  - task_id: "mf-final"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing — named the reference completed.yaml entry, the files changed, and the verification commands run"
  - task_id: "mf-review-full"
    handoff: "reviews/full-spec-review.md, handoffs/human-decision-result-1.md, handoffs/review-fix-result-1.md, progress/session-034.md"
    notes: "load-bearing for Phase Q groundedness spot-checks (Appendix E AVL disposition, Appendix C AC re-affirmation, deviation count, session total, literal REQUEST_CHANGES recommendation line)"
tool_friction:
  - pattern: "Reference-entry identification mismatch"
    detail: "The generator's handoff named sek-brand-application (completed.yaml:694) as the pattern-parity reference, but an independent rg scan for '^- name:' showed live-preview-lifecycle (line 782) is the actually-most-recent entry. Required reading both entries in full to confirm the shape (five keys, `>-` folded scalar) is identical either way, so the parity verdict was unaffected — but it cost an extra Read call to reconcile."
    count: 1
clean_runs:
  - "All four Phase S structural greps (rg -F on completed.yaml/active.yaml/spec.md, git status) returned exactly the expected shapes on first try — no leading-dash or brace escaping needed since patterns were plain identifiers."
  - "git diff -- spec.md rendered a clean pure-append diff (all + lines) with no need for manual hunk-boundary reasoning."
  - "Cross-checking meta.deviation_tracking and progress/index.yaml total_sessions against the completed.yaml summary's quantitative claims was a direct two-file read with an exact match, no iteration needed."
suggestions:
  - "Phase P's 'most recent full-shape entry' instruction could name the entry by an rg-derived rule (e.g. 'last `- name:` block in the file') rather than relying on the generator's self-reported reference, since the generator picked an entry two positions back from the true most-recent one. In this case it was harmless because both entries share the same shape, but a future spec with a shape-drifted intermediate entry could produce a silently-wrong parity comparison if the evaluator trusted the generator's named reference without independently re-deriving it."
