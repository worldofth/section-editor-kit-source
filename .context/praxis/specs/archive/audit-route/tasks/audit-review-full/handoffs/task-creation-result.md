# Task Creation Result — audit-review-full

Task folder authored by `create-next-task` on 2026-05-12.

## Task overview

`audit-review-full` is the full-spec review task for `audit-route`. It is the spec's exit gate — a holistic cross-phase assessment of how all six implementation phases fit together as a coherent whole, plus a closure-time reality-test of the audit route itself via subagent dispatch. The review pipeline runs four steps: an Opus reviewer produces the structured report with three-section spine and an eight-dimension audit-route-specific appendix; a main-thread human-decision step walks the human through three sequential decision gates (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) plus the A9 closure verdict and the D8 reality-test verdict; an Opus review-fix step (conditional on REQUEST_CHANGES) applies inline remediation (A9 row update, follow-up.md authoring, lesson/template catalogue edits); a Haiku documentation step records the review outcome, updates task status, advances next_task to audit-final.

The task closes the spec after six implementation phases (1–6) plus the closure phase (999). It depends on audit-1-review through audit-6-review having all passed.

## Template catalogue patterns referenced

- **Review** (`templates/review/full-spec-review.md`, adapting). Direct precedent: `e2e-review-full` (the most recent full-spec review, with the strongest appendix-shaping discipline). The three-section spine (Section 1: Code Findings, Section 2: Lesson Recommendations, Section 3: Template Catalogue Recommendations) is preserved verbatim. The base template's nine holistic dimensions are loaded by reference (not re-stated). Audit-route-specific concerns appear as an appendix (`## Audit-Route-Specific Analyses`, H2-level peer to the three sections) after Section 3 and before the Recommendation, per the canonical worked-example pattern from `pa-review-full`, `e2e-review-full`, and Phase 4's phase-review.

  The appendix has eight dimensions D1–D8:
  - D1: Acceptance Criteria coverage against spec.md's ~10 criteria with per-criterion verdict
  - D2: Assumption Validation Log final-status sweep across A1–A10 (A9 is the only Pending row; explicit closure proposal required)
  - D3: Cumulative artefact inventory verification (~28 shipped artefacts)
  - D4: Reality-test outputs preservation (2026-05-12-1/ and 2026-05-12-2/ folder integrity)
  - D5: Three-section spine portability of audit overview.md
  - D6: Read-only-on-source invariant verification via git history inspection
  - D7: Predecessor-deviations review (5 deviations across audit-3-3 ×2 and audit-5-3 ×3, none budget-counted)
  - D8: **Audit Route Closure-Time Reality-Test via subagent dispatch** (LOAD-BEARING new dimension)

  D8 is the novel dimension specific to this spec — the reviewer dispatches a subagent to run the audit route end-to-end against a focused scope (src/lib/ or src/components/) as a closure-time smoke test. The subagent runs with auto-accept directives for the audit route's TWO internal human gates (Phase 2 step2-decision and Phase 7 synthesis-review) — without auto-accept, the subagent would halt and return mid-pipeline, forcing a restart. The auto-accept directive applies ONLY to the audit subagent's gates, NOT to this review pipeline's own three human-decision gates (which run with the human in the loop).

  The closure-time reality-test is a smoke test, not a re-validation of coverage. Phase 5's audit-5-3 already validated the full-codebase run (~114 min wall-clock, 55 agents); the closure smoke test exercises the route in ~20–30 minutes against a focused scope to confirm the route still runs cleanly given any changes since Phase 5 (none expected, but the smoke test is defence in depth).

  Working directory substituted with the literal `/data/projects/wp-component-editor` throughout the four prompts.

  Mechanical Verification at HEAD section names `npm run type-check`, `npm run lint`, `npm run build:free`, `npm run build:premium` per `.context/praxis/config/commands.json`. `npm run test --` and `make test` included with skip-justifiable rationale (audit route is praxis infrastructure with no runtime test surface) but the `test-failures-never-out-of-scope` lesson (weight 5) is anchor — green or BLOCK.

- **Human-decision** (`templates/review/human-decision.md`, adapting). Three-decision spine preserved verbatim. Decision 1 includes an A1–A10 per-row verdict template, with A9 specifically requiring explicit verdict (Carried-forward-to-post-v1 / Refined-with-deferred-validation / Confirmed). Defaults framed for spec-closure scale: APPROVE if all spec acceptance criteria met and D8 clean; REQUEST_CHANGES with inline scope for A9 closure + follow-up.md authoring + lesson/template updates; BLOCK reserved for D8 subagent reality-test failure OR mechanical verification gates red.

  Phase 999.5 carve-out is FORBIDDEN per project-memory's review-driven carve-out conservatism. Any architectural questions surface as either follow-up.md note OR flag-for-human create-spec invocation.

  Explicit scope-clarification: the review pipeline's THREE human-decision gates (Decision 1 / 2 / 3) run with the human in the loop. The auto-accept directive applies ONLY to the audit route's TWO internal gates dispatched inside the D8 subagent — preventing the subagent from halting and forcing a restart.

- **Review-fix** (`templates/review/review-fix.md`, adapting). Spec-closure scope adaptation focuses the in-scope/out-of-scope boundary:

  In-scope: spec.md A1–A10 row updates per Decision 1 / D2 (especially A9 closure); reviews/follow-up.md authoring per the review's proposed stub content; Phase 7 Closure Note in spec.md (if approved); inline lesson detail file edits per Decision 2; template catalogue file edits per Decision 3 with composition-diagram.md sync mandatory if templates change.

  Out-of-scope: modify active.yaml/completed.yaml (audit-final's exclusive scope); scaffold Phase 999.5; autonomously invoke create-spec; modify any phase-N-review.md or task handoff (audit-trail preservation); modify source code under src/ or tests/; modify the audit route's SKILL.md or any audit template in a way that alters runtime behaviour (closure-time-frozen-code invariant).

  Critical-finding vs inline-fixable boundary load-bearing — D8 subagent reality-test failure, mechanical verification red at HEAD, read-only-on-source invariant violation at D6, carry-forward in already-passed task handoffs are NOT inline-fixable; route to BLOCK escalation or follow-up.md.

- **Documentation** (`templates/documentation/review.md`, adapting). Closure-specific routing: dual-write verification for both review report paths (reviews/full-spec-review.md AND tasks/audit-review-full/handoffs/review-result-1.md); next_task advances to audit-final on APPROVE; current_phase stays at 999; Step 3a Assumption Validation Log audit at full-spec scope (verification-only — confirms review-fix applied A9 closure correctly); Step 3b deviation meta-counter (D8 subagent may surface a deviation); Step 4 diagram evaluation skipped (`diagrams: []`).

The four prompts each substitute the literal absolute working directory `/data/projects/wp-component-editor` throughout, per the create-next-task SKILL.md mandate.

## Validations rationale

The task's `validations` array is `[]` because the deliverable is markdown — the review report and any spec.md/lessons/templates edits review-fix may apply. The canonical type-check / lint / build gates are run as part of the review's Mechanical Verification at HEAD section (acceptance criterion); they're not the task's primary deliverable.

`npm run type-check` and `npm run lint` and `npm run build:free` / `build:premium` are mandatory in the review prompt. `npm run test --` and `make test` are skip-justifiable (audit route has no runtime test surface) but the `test-failures-never-out-of-scope` lesson is anchor — green or BLOCK.

## Prompt design choices

The review prompt is optimised for two failure modes:

1. **Spine collapse**: the base template's three-section spine being collapsed into a flat severity-only report at adaptation time. The prompt explicitly names the spine, includes verbatim section headings, requires empty subsections to keep their headings, and lists the appendix structure separately so the three-section spine cannot be conflated with the eight-dimension appendix.

2. **D8 subagent halt-and-return**: the audit route's two internal human gates would cause the subagent to halt mid-pipeline without explicit auto-accept directives. The prompt names the directives, mandates writing rationale to the gate files (so the audit's own audit trail records what happened), and scopes the auto-accept ONLY to the audit subagent (not to this review pipeline's own three gates).

The A9 closure structure is anchored explicitly: three options (a / b / c), each with verbatim Outcome text, so the review's proposal and the human's verdict map cleanly to a review-fix edit. The most likely closure is (a) Carried-forward-to-post-v1 — A9's planned validation method is "After 1–2 real audits run by the user in practice", which is post-v1 by construction.

The Acceptance Reasoning load-bearing pattern from Phase 8 of automated-e2e-tests is replicated: the manifest's 13 acceptance criteria are concrete and verifiable from the resulting report. The review's D1 (Acceptance Criteria coverage) and D3 (Cumulative artefact inventory) are the two dimensions that map mechanically to per-criterion evidence; the rest are qualitative dimensions with structured outputs.

The dual-write discipline is hard-coded into the prompt's "Dual-Write Discipline" section — both paths required, both must contain identical content (or near-identical with a one-line header on the handoff path). The documentation step verifies this.

## Concerns and risks

- **D8 subagent invocation friction**: the audit route is a praxis route invoked through natural language ("run an audit", "audit `src/lib/`"), not a CLI. The subagent must follow `.frameworks/praxis/routes/audit/SKILL.md` end-to-end. The prompt embeds the dispatch directive but the subagent's actual invocation mechanism is "spawn an Explore subagent with the audit directive as its prompt". If the subagent type doesn't have permission to read/write under `.context/praxis/audit/` (audit folder creation), the run will fail. Mitigation: the audit route's SKILL.md should be self-sufficient for any subagent type with full Read/Write/Bash permissions. The reviewer should pick the appropriate subagent type; default to `general-purpose` (full tool set).

- **Auto-accept rationale recording**: the prompt mandates writing auto-accept rationale to the audit's `gates/step2-decision.md` and `gates/synthesis-review.md` files. If the subagent forgets to write the rationale, the audit's own audit trail is incomplete. Mitigation: D8's gate-file integrity check explicitly verifies the rationale text is present; absence is a finding.

- **Focused-scope choice**: the prompt offers `src/lib/` or `src/components/` as the default focused scope but lets the subagent choose. If the subagent picks a scope that doesn't exercise enough categories (e.g., `src/lib/utils.ts` alone), the smoke test under-validates. Mitigation: the prompt's rationale-choice clause requires the subagent to state the scope and rationale up-front, and the reviewer reads the rationale before accepting D8's verdict.

- **Wall-clock anomaly**: Phase 5's full-codebase run took ~114 min; a focused-scope run should be ~20–30 min. If the subagent reports substantially over-budget (>60 min for a focused scope), that's a Medium performance finding. The prompt names this anomaly explicitly so the reviewer can route it correctly.

- **A9 closure ambiguity**: A9's three closure options are well-scoped, but the underlying judgement (does the 2026-05-12-2 overview's lesson-candidates section meet the quality bar?) is subjective. Mitigation: the prompt anchors (c) Confirmed on actually reading the overview's Section 2 — if the section is empty or thin, (c) is not defensible and (a) Carried-forward becomes the natural default.

- **D8 subagent reality-test failure cascade**: if D8 fails (route broken at closure), the prompt routes to BLOCK with successor-spec recommendation. The risk is the failure surfaces a known-issue-with-known-fix that should be inline-fixable. Mitigation: the prompt's Critical-finding vs inline-fixable boundary explicitly addresses this — runtime-behaviour edits to the route are out-of-scope per the frozen-code invariant; trivial inline fixes (typos in prompts, missing template references) are acceptable. Apply judgement at human-decision time.

- **Mechanical verification red at HEAD**: the spec ran a Phase 5 reality-test producing a known-clean state, plus a Phase 6 audit confirming the inventory is intact. If the current HEAD has accumulated red gates from unrelated work since closure (unlikely in auto-mode, but possible), the `test-failures-never-out-of-scope` lesson routes to BLOCK. Mitigation: the review prompt's skip-justifiable framing for `npm run test --` and `make test` handles the case where the failures are baseline-not-audit-related.

- **Predecessor deviation text duplication risk**: D7 surfaces a possible text duplication between audit-5-3's deviation 1 and audit-3-3's deviation 1 (the recorded text quotes audit-3-3's deviation verbatim, which may be a transcription error). The prompt directs the reviewer to read the tasks/index.yaml entry carefully and flag the duplication as Medium audit-trail-hygiene if confirmed. The deviation array is the source-of-truth; the duplication may be a real recording error worth correcting via review-fix amendment, or it may be intentional restatement worth confirming.

## Post-review amendments (2026-05-12)

After the phase review subagent returned APPROVE with one MEDIUM finding (M1: backtick-aware rg pattern in D3 referenced but not shown literally), the review/prompt.md D3 section was amended to (a) drop the implicit reference to "the catalogue's H3 path convention" and (b) inline a short paragraph explaining why the regex uses `.` to match the leading backtick character (composition-diagram.md's H3 backtick-path convention). The literal grep command `rg -c '^### .generator/audit-' .context/praxis/templates/composition-diagram.md` is now self-documenting alongside its own explanation, removing the need for the reviewer to consult composition-diagram.md to learn the convention before running the grep. Acceptance criteria, manifest customisations, and other prompts unchanged.
