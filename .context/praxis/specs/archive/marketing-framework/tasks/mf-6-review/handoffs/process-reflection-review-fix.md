agent_step: review-fix
predecessor_reads:
  - task_id: "mf-6-review"
    handoff: "handoffs/review-result-1.md, human-decision-result-1.md"
    notes: "review report handoff + human-decision scope (fix L1, flip both notes, apply T1/T2/T3, no lesson/AVL changes); full report at reviews/phase-6-review.md Section 3 for T1/T2/T3 target files"
tool_friction:
  - pattern: "Edit old_string containing an em-dash failed to match on the YAML-mirror coordination note"
    detail: "The mf-6-3 note-mirror flip in tasks/mf-6-3/handoffs/documentation-result-1.md failed on the first Edit because the old_string ran up to and past the em-dash (—) in the note text; the harness reported no match even after its \\uXXXX-swap retry. Re-issued the Edit with old_string truncated to end before the em-dash (matching only up to 'route NOT-Do sections'), which matched cleanly. Lesson: when flipping a token that sits on a line containing an em-dash, stop the match string before the em-dash."
    count: 1
clean_runs:
  - "The four coordination-note token flips (two source sessions + two handoff mirrors) each matched on a unique `COORDINATION-NOTE (open): [mf-6-N]` prefix; three landed first-try, only the em-dash-adjacent YAML mirror needed a re-scope."
  - "The trigger-phrase byte-check ran clean by extracting `grep -oP '\"[^\"]+\"'` quoted phrases from both routes.md and the SKILL description line, sorting, and diffing — set-equal confirmed for all three routes in one Bash block."
  - "git status --short cleanly confirmed scope containment: the three route SKILL bodies were absent from the diff, so the gate/refusal/anti-grep/seam suites needed no re-run (no route-body surface moved)."
  - "T3's target section already existed in skill-implementation.md ('Negative-assertion-grep collision pre-publish reminder') — extending it with a fourth resolution bullet was cleaner than authoring a new section, and kept the donor-rename guidance colocated with its sibling surface/paraphrase cases."
suggestions:
  - "The Edit tool's em-dash retry note fired but did not resolve the mismatch; a review-fix that flips tokens on prose lines carrying em-dashes (common in this framework's note grammar) should default to matching only the stable ASCII prefix up to the first em-dash, rather than copying the whole line."
