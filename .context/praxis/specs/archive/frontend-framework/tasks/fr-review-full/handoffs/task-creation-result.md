# Task Creation Result — fr-review-full

## Task overview

fr-review-full is the closure-phase full-spec review of the frontend-framework spec — the fifth
sibling praxis framework (discovery → brand → marketing → frontend). It runs the review pipeline
(review → human-decision → review-fix → documentation) as a cross-phase holistic pass over all seven
implementation phases, verifying the framework is coherent as a whole: the sitemap → wireframe →
design → pin → library descent data flow, cross-phase consistency, completeness against the eight
Acceptance Criteria, clean route boundaries, that the seven passed phase reviews left nothing
dangling, that `.frameworks/frontend/` remains portable for cross-subject reuse, and that the
Assumption Validation Log closes honestly. Its passing crosses the 7 → 999 phase boundary and routes
to fr-final, which moves the spec from active.yaml to completed.yaml and writes the closure
disposition.

## Template catalogue patterns referenced

Base pipeline: `review-pipeline.yaml` (review → human-decision → review-fix → documentation). The
structural precedent is the marketing sibling's `mf-review-full` (the most recent
full-spec-review of a from-scratch sibling framework) — its five-appendix shape, its N/A-rendering
discipline, and its AVL-closure-disposition appendix map almost directly onto frontend. Model
settings per the review-pipeline shape: review `opus`, human-decision no `model` field (main-thread
live dialogue), review-fix `opus` with `dynamic: handoffs: from:review` (the frontend-spec settled
convention carried fr-2-review through fr-7-review; the orchestrator also passes the human-decision
handoff at dispatch), documentation overridden haiku → `sonnet`.

- `review/prompt.md` **adapts** `templates/review/full-spec-review.md`. The three-section spine
  (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue
  Recommendations) is preserved verbatim, with five Phase-999-specific appendices layered under a
  single `## Phase 999-Specific Analyses` header after Section 3: A (dual-write sweep phases 1–7), B
  (framework schema self-consistency — the four-way pin-schema parity, route-archetype/gate-polarity,
  playground-infra self-consistency, design-only boundary), C (AC1–AC8 closure re-affirmation), D
  (portability residue over `.frameworks/frontend/` + dispatch SKILL with the infra-driving-route
  carve-out), E (AVL closure disposition).
- `review/human-decision.md` **adapts** `templates/review/human-decision.md`; the three decision
  gates are intact, with presenter notes routing the five appendices into Decision 1, framing
  A1/A2/A4/A6/A7-remaining-Partial as the expected outcome, surfacing the diagram-flip warrant, and
  explicitly marking the Live-Regression Closure Sidebar NOT APPLICABLE.
- `review/review-fix.md` **adapts** `templates/review/review-fix.md`; carries the semantic-drift
  compensation (scoping owned by human-decision) plus four closure-time boundaries (Phase-6 evidence
  and AVL rows are load-bearing history; no fabricated subject/target deliverables; architectural /
  theme-build concerns escalate; pin-schema/archetype fixes align the consumer to the canonical
  source).
- `documentation/prompt.md` **adapts** `templates/documentation/review.md`; advances current_phase
  7 → 999, recomputes next_task → fr-final, records the AVL closure disposition, and OWNS the
  `/mermaid-diagram update-status … implemented` flip of the prescriptive architecture diagram.

## Validations rationale

`validations: []` on the review task itself — the deliverable is the review report, which is markdown.
There is no task-level mechanical gate. The distinctive frontend divergence from the marketing
precedent is that the review's OWN Validation Results table is NOT rendered N/A: frontend shipped real
runtime code in Phase 2 (`playground/vite.config.ts`, `scripts/generate-playground-nav.mjs`,
`playground/*.css`, the `package.json` `design:dev` script), so the review runs `npm run type-check`
/ `lint` / `build` / `test` at HEAD as the closure evidence for Acceptance Criterion 8 ("all
validation gates green at each phase close; no baseline-red pass-through"). That code-gate re-run is a
review action recorded in the report's Validation Results surface, not a `validations` array entry on
the task. The browser surface (playground render + design visual gate) is recorded as validated in
Phases 2/6, not re-run at closure.

## Prompt design choices

The review prompt is optimised for a closure pass over a framework that is mostly markdown/YAML but
carries one runtime-code phase and one prescriptive diagram — the two facts that distinguish it from
the pure-markdown marketing sibling. It carries three load-bearing frontend specifics. First, the
**four-way pin-schema parity** (Appendix B.1) is the culmination of the spec's `cross-source-schema-parity`
thread — a per-element table reconciling the pin templates, the design SKILL's Element 4, the library
SKILL's read contract, and spec Data Models, with the underscored-variant anti-grep run
independently; this is the AC7 evidence surface. Second, the **two-archetype conformance** check
(Appendix B.2) is two-sided: the three workshop routes (sitemap/wireframe/design) must carry the
verbatim gate sentence, and the suggestion-driven library route and deterministic init route must NOT
— a fabricated gate is as much a finding as a missing one, disambiguated against negation prose.
Third, the **AVL closure disposition** (Appendix E) records the honest split: A3 and A5 Confirmed;
A1/A2/A4/A6/A7 Partial/Pending by design, because none can close without a real non-fixture dogfood
descent (scheduled by the spec's Review Triggers) and A6's port half awaits the downstream theme-build
spec. The portability appendix (D) applies the infra-driving-route carve-out so the design route's
`playground` / `design:dev` / `agent-browser` references are read as permitted framework infra, not
leaks — the reviewer is told this explicitly to prevent a false-positive scrub. The diagram-flip is
split correctly across the pipeline: the review verifies the diagram accurately depicts the shipped
flow (warranting the flip), and the documentation step performs the `update-status … implemented`
action at closure. No static context files were staged: the review prompt's Context Loading Procedure
names every source path (spec, plan, task index, progress sessions, phase reviews, framework
deliverables, playground infra, the diagram), and the review agent reads them live — the canonical
sources are more current than any frozen snapshot.

## Concerns and risks

The chief risk is **format drift in the review report** — a full-spec-review subagent pattern-matching
on the marketing precedent and either rendering the Validation Results table N/A (wrong here — Phase 2
shipped real code) or importing marketing's five-appendix content verbatim without re-targeting B to
the pin-schema/archetype/playground surface. The prompt guards this by stating the runtime-code
divergence explicitly and by specifying each appendix's frontend content. The second risk is an
**over-claimed AVL** — a documentation or review step flipping A1/A2/A4/A6/A7 to Confirmed on
authoring-only fixture evidence; guarded by the Appendix E disposition prose, the review-fix Boundary
1, and the documentation Step 4a `git diff -- spec.md` verification. The third is a **false-positive
portability scrub** of the design route's permitted infra tokens; guarded by the Appendix D
infra-driving-route carve-out. The fourth is the **diagram-flip ownership seam** — the flip is a
documentation-step closure action gated on the review confirming diagram accuracy and the
human-decision authorising it; if the review finds the diagram inaccurate the flip is withheld until a
review-fix corrects it. The pin-schema parity was already certified four-of-four at fr-7-review, so
Appendix B.1 is a backstop re-verification rather than a first pass — the risk there is a reviewer
trusting the fr-7-review verdict instead of independently re-running the greps, which the prompt
explicitly forbids.
