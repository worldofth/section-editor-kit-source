```yaml
agent_step: review-fix
predecessor_reads:
  - task_id: "ftc-9-review"
    handoff: "handoffs/review-result-1.md"
    notes: "Primary scope source — reviewer findings (M1/M2/L1/L2), Section 2 actions, Section 3 R1–R4."
  - task_id: "ftc-9-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "Scope-constraining artefact — all four code-side findings marked skip; lessons + templates approved. Read this BEFORE doing any work to avoid drafting remediations that the human declined."
  - task_id: "ftc-9-review"
    handoff: "reviews/phase-9-review.md"
    notes: "Full review report — read for the verbatim recommendation details on R1 four pre-flights, R2 amendment protocol, R3 combined template extraction, R4 three evaluator rules. The handoff summary alone is insufficient — the review report has the named files, named line ranges, and named worked examples that need to be carried into the template edits."
  - task_id: "ftc-8-review"
    handoff: "handoffs/review-fix-result-1.md"
    notes: "Format reference — Phase 8 review-fix established the format-and-tone precedent for this step. Read to align the handoff structure (Scope / Findings Out of Scope table / Remediations per action / Validation / Cleanup / Cross-Source Parity / Carry-Forward / Summary)."
  - task_id: "ftc-9-1"
    handoff: "(implicit) tasks/ftc-9-1/generator/predecessor-output.md"
    notes: "Read to understand the M1 scope-statement that the review flagged (the 'No edits to committed fixtures' / 'No new fixtures' boundary lines 105-111). Not directly edited because human-decision skipped M1; but reading it was necessary to understand WHY R2's amendment protocol section needs to exist."
tool_friction:
  - pattern: "Large evaluator template requires offset/limit Read calls"
    detail: "templates/evaluator/prompt.md is 730 lines (27097 tokens) — exceeds Read's 25000-token cap. Had to use offset+limit to read it in 250-line chunks across two Read calls to locate the right insertion points for R1's #5 entry and R4's three new sub-sections. Standard pattern when editing very-long template files."
    count: 2
  - pattern: "Per-CLAUDE.md, grep is aliased — must use Grep tool / rg"
    detail: "No friction occurred; the project pointer in CLAUDE.md flagged this up front. Used Grep tool throughout for `recipe-file-staleness-vs-runtime-read` cross-spec search and the index.yaml entry locator. Recorded here as a friction-prevented case."
    count: 0
clean_runs:
  - "Lessons index.yaml edits — three weight bumps + summary extensions applied via Edit with unique old_string anchors; no replace-all needed, no ambiguity."
  - "Detail file edit for cross-spec-test-helper-duplication-silent-drift.md — Edit's unique-substring discipline worked cleanly because the 'Threshold' section heading is unique in the file."
  - "Predecessor-output.md scope-statement amendment protocol — Edit insertion just before 'Field-type Options interfaces' subsection; the subsection heading is unique anchor in the file."
  - "New file creation for playwright-spec-with-mu-plugin.md — Write tool single-shot; no pre-existing file to read, no conflicts."
  - "Validation chain (type-check / lint / test / build) — all four gates passed clean exit 0 on first invocation; no flakes, no re-runs. Bundle hash main-ZP979-eQ.js matches iter-6 baseline confirming structural integrity."
  - "Cleanup invariant verification — git status site/web/app/mu-plugins/ clean on first check; git diff tests/e2e/fixtures/ empty on first check."
suggestions:
  - "Future review-fix prompts for human-decision-skips-all-code-findings scope: explicitly name in the prompt 'do NOT amend any task-deliverable file (predecessor-output.md, tasks/index.yaml, fixtures, specs) — only lessons + templates'. The ftc-9-review review-fix prompt does cover this in the 'What You Do NOT Do' section, but the scope-clarity could be reinforced at the top of the prompt's Scoping section so it's seen immediately rather than late in the prompt."
  - "When a review identifies a queued lesson from a prior phase (Section 2 Action 4 here — Phase 8's queued recipe-file-staleness lesson) for validation against a new phase's findings, the review-fix step's correct action is to record the validation result in the handoff and defer the lesson authoring to next compact-lessons cycle. This pattern recurred cleanly here AND in ftc-8-review review-fix; consider codifying it explicitly in the review-fix template prompt under a 'Lesson Validation vs Authoring' sub-section so the next review-fix doesn't re-derive the deferral discipline."
  - "The R3 'combined template extraction' pattern (extracting a single new template that covers BOTH Phase 8 R3 spot-check-with-mu-plugin and Phase 9 R3 kitchen-sink-with-mu-plugin shapes as a unified composable template) is a non-obvious extraction strategy worth codifying. Future R-recommendations that overlap across phases should be evaluated for unified extraction at review-fix time rather than producing two near-duplicate templates."
```
