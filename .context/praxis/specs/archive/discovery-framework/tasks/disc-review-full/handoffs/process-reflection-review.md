agent_step: review
tool_friction:
  - pattern: "Phase reviews directory missing one expected file"
    detail: "Globbed for phase-*-review.md and found phase-1, 2, 3, 4, 6, 7, 8 only. Phase 5 review is recorded as passed in session-020 with review-fix artefacts inside the disc-5-review task folder, but no phase-5-review.md was deposited under reviews/. Surfaced as L2 (precedent gap) in the report rather than treated as missing context."
    count: 1
  - pattern: "Two carried-forward phase findings turned out to be already-addressed on closer inspection"
    detail: "Phase 7 review M1 (A6 row update) and Phase 3 review M2 (routes.md positioning framework list) both appeared on first read as standing items but were resolved earlier in the spec by review-fix work. Required reading the current spec.md and routes.md to confirm. Withdrew both inline with reasoning preserved."
    count: 2
clean_runs:
  - "Front-loaded parallel batch reads of spec.md, project-plan.md, tasks/index.yaml, full-spec-review.md template at task start — single round resolved all four with no rereads required."
  - "Parallel reads of phase reviews 1/2/3/4 and then 6/7/8 in two batches matched the in-memory budget cleanly without truncation."
  - "Portability grep across `.frameworks/discovery/` returned only the expected Peter Docker false positives — no surprise leaks at the corpus-scale verification gate."
  - "Schema parity verification via grep on the five hyphenated appendix keys across all SKILL.md files confirmed parity in a single pass (94 hits across 7 files; zero hits on the underscore anti-grep)."
  - "Eight-H2 verification across all eight non-init authored skills via single ripgrep call resolved structurally on first read."
suggestions:
  - "The full-spec-review.md template's Context Loading Procedure (steps 1-13) is dense — consider adding a recommended parallel-batching strategy comment so future reviewers know which reads can be issued in a single batch versus which depend on earlier reads. Reference: phase-1-review's effective-pattern note about Phase 2-4 batching."
  - "When a finding from a predecessor phase review appears in the carried-forward list, the template could direct the reviewer to verify the finding's current state against on-disk evidence before treating it as standing — this would prevent the Withdrawn-on-closer-read pattern from happening twice in this review (M3, M4). Consider adding to the Previous Review Integration dimension: 'For each carried-forward finding, verify the current file state via Read or Grep before classifying as standing.'"
