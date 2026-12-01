```yaml
agent_step: evaluator   # full-spec review runs as the review/evaluator role for phase 999
predecessor_reads:
  - task_id: "cg-1-review through cg-7-review"
    handoff: "reviews/phase-{1..7}-review.md"
    notes: "all seven canonical phase reviews read in full; verdict surfaces (REQUEST_CHANGES on 1/2/5, APPROVE on 3/4/6/7) plus their Section-1/Appendix findings were the starting map for the closure re-affirmation"
  - task_id: "cg-1-1 / cg-1-2"
    handoff: "live deliverables (task-folder-schema.md, co-authoring-pipeline.yaml, work-next/SKILL.md, both framework diagrams)"
    notes: "read current-state files, not the review text, to confirm the phase-1 M1/L1/L2/L3 remediations actually landed"
  - task_id: "cg-5-1"
    handoff: "live derivative-generation.md"
    notes: "confirmed cg-5-review M1 (line-38 prohibition-vs-frontmatter contradiction) is resolved in the shipped file, not just claimed"
tool_friction:
  - pattern: "composition-diagram.md exceeds the Read 256 KB cap"
    detail: "Registration-surface verification had to go through rg -n anchor greps rather than a full Read of the 1200+-line catalogue — the same friction every registration task in the spec hit; mitigated by targeting `^### .generator/<file>` patterns directly."
    count: 1
  - pattern: "leading-dash / brace-metacharacter patterns in rg"
    detail: "Verifying the log-grammar and AVL rows needed rg -F and anchored `^\\| A[1-5] \\|` forms so `- key:` list items and `|` table cells were read as literal text, per the project's grep-aliased-to-rp constraint."
    count: 2
clean_runs:
  - "The dual-write sweep (test -f loop over phases 1–7) and the open-coordination-note sweep both ran first-try and returned decisive results (7/7 OK; zero live open notes)."
  - "The Appendix D bleed grep and the Appendix B.1/B.3 parity greps each ran once and classified cleanly — no re-runs needed."
suggestions:
  - "The full-spec-review prompt's Appendix B (schema self-consistency across schema-doc / pipeline-YAML / work-next / diagram) was re-affirmable at closure scale ONLY because I re-read all four live touchpoints; the phase-1-review's Appendix B parity table was a good map but not a substitute — a closure reviewer must re-open the live files, since a phase review's recorded PASS cannot certify that a later phase or a review-fix did not perturb the surface. Worth stating in the closure-review prompt that Appendix B verdicts must come from live re-reads, not from transcribing the phase-1 parity table."
  - "Appendix E (the AVL closure disposition) was the one place a phase review's verdict surface was structurally insufficient at closure scale: every phase review correctly kept A3/A5 Pending and explicitly deferred the terminal-status call to cg-review-full, so there was no inherited verdict to re-affirm — the two-reading framing had to be built from the spec's own Acceptance Criteria + How-We'll-Learn + Review Triggers read against the empty ./content/ tree. The prompt handled this well by pre-structuring the two readings; without that scaffolding a reviewer could have defaulted to the sibling-marketing 'Pending rows are fine' framing the prompt explicitly warned against."
```
