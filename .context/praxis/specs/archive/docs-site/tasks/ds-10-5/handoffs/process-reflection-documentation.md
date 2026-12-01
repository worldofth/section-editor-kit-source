---
agent_step: documentation
predecessor_reads:
  - task_id: "ds-10-5"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing: generator reported 3 deviations (metadata corrections + new selector literal), 2 coordination notes (production bug, PHP deprecation), and complete reconcile table with all 26 records reconciled."
  - task_id: "ds-10-5"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "Load-bearing: evaluator verified all Phase Br sub-checks (recrops landed, artifact fixed, clipboard shot added, two-way index clean, determinism + fixture isolation confirmed). Verdict: pass."

tool_friction:
  - pattern: "AVL preflight check required — spec.md read to confirm Assumption Validation Log presence before recording disposition"
    detail: "Template mandates running `rg -n 'Assumption Validation Log' spec.md` to confirm section exists before claiming 'no AVL'. Read confirmed A1–A5 present at offset 108. Audit-trail discipline: a false 'no AVL section' claim without reading is a documentation-quality defect that propagates downstream (happened in sek-brand-application sba-7-review, both iter-1 and iter-2)."
    count: 1
  - pattern: "Coordination-note grep verification required"
    detail: "Template mandates running `rg -n 'COORDINATION-NOTE \\(open\\)' session-038.md` after writing to confirm all open notes are greppable literal tokens, not prose. Two notes (Section-Usage rebuild bug, free showcase PHP deprecation) required explicit per-item token lines; prose-only or bulleted re-carry is invisible to downstream closure sweep."
    count: 1
  - pattern: "Deviation completeness table walk required"
    detail: "Template mandates walking each generator-reported deviation against the task-level `deviations:` array in tasks/index.yaml to confirm all are recorded with `description`, `pre_approved`, and `budget_counted` fields. All 3 deviations (selector discrepancy fix, description correction, viewport literal) were recorded."
    count: 1

clean_runs:
  - "Progress session written (session-038.md) with deviation/disposition sections, AVL audit, coordination notes, and file-change summary in one pass without retries."
  - "Progress index updated (total_sessions/last_session incremented, new session entry appended with correct format)."
  - "Task index updated (status changed from pending to passed, failure_count left at 0, deviations array populated with 3 entries, next_task advanced to ds-10-6)."
  - "Coordination notes landed as greppable literal `COORDINATION-NOTE (open):` tokens at line start; `rg` grep returned 2 hits as expected."

suggestions:
  - "Consider adding a template sub-step in the documentation prompt reminding that AVL audit requires reading spec.md with explicit preflight before any 'no AVL section' claim — the origin misses (sba-7-review sessions 027–028) suggest the visual pattern-match to 'AVL present somewhere' is easy to assume without running the grep."
  - "Consider a note in the prompt that coordination-note re-carries must reproduce origin sessions' exact descriptions and origin tags (with integrity-check boxes in the template), not paraphrased fresh — the infrastructure to prevent a re-carry from silently drifting into a different note's content is in the template but easy to skip when carrying forward unchanged content."
