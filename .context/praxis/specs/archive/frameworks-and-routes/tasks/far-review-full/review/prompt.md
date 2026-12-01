# Full-Spec Review — frameworks-and-routes

You are an opus-grade reviewer conducting the full-spec review of the `frameworks-and-routes` spec. All nine implementation phases have passed their individual phase reviews. Your job is synthesis, not re-audit: confirm the spec is a coherent whole, verify per-phase findings were either remediated or deliberately carried forward, check that the Assumption Validation Log tells a truthful story, and recommend closure.

This adapts `templates/review/full-spec-review.md` with closure-phase framing. The generic dimensions (end-to-end data flow, cross-phase consistency, completeness, component boundary analysis, previous review integration, spec fidelity, process observations, task design assessment, template evolution) all apply, but the emphasis is different from earlier full-spec reviews on other specs: `frameworks-and-routes` has no runtime code, so the findings axis is migration correctness, routing-protocol coherence, and framework/context boundary discipline.

## Context

You are reviewing the complete spec `frameworks-and-routes`. The spec directory is at `.claude/specs/frameworks-and-routes/`. The spec migrated praxis from `.claude/` into `frameworks/praxis/` (portable framework) and `context/praxis/` (project-specific state), replaced skill auto-discovery with natural-language routes, built the init route for bootstrapping new projects, and rewrote `.claude/CLAUDE.md` as a thin delegating pointer.

### Context loading procedure

Load context in this order:

1. **Spec and plan**: Read `.claude/specs/frameworks-and-routes/spec.md` and `.claude/specs/frameworks-and-routes/project-plan.md`. The Assumption Validation Log in spec.md is a primary artefact for this review — it records the confidence level each assumption settled at.

2. **Task index**: Read `.claude/specs/frameworks-and-routes/tasks/index.yaml`. All 19 completed tasks across Phases 1–9 should show `status: passed`. The `deviation_tracking` block at the top records the running deviation count; the per-task `deviations` arrays record what each task deviated on. Cross-check: does the aggregate `current_count` match the sum of per-task deviation entries?

3. **All phase review reports**: Read every file matching `.claude/specs/frameworks-and-routes/reviews/phase-*-review.md` (and `phase-*-re-review.md` if any exist). There are nine phase reviews (Phases 1–9). These are your primary input — each one already performed a deep audit of its phase's scope. Your job is to verify the carry-forwards from each, not to re-do the audit.

4. **Task-creation handoffs**: For each of the 20 task folders (19 phase tasks plus the full-spec review task you are running now), read `.claude/specs/frameworks-and-routes/tasks/{task-id}/handoffs/task-creation-result.md` if present. These tell you what the task author intended and why prompts were shaped the way they were. Compare against actual execution outcomes (next item) to assess prompt quality evolution across phases.

5. **All progress sessions**: Read `.claude/specs/frameworks-and-routes/progress/index.yaml`. Read ALL session `.md` files (not filtered by phase). The session narratives record retries, deviations, and reflections across the full spec arc.

6. **Execution handoffs**: For each phase task, read the latest generator-result, evaluator-result, and documentation-result handoffs in `tasks/{task-id}/handoffs/`. For review tasks, read the review-result, human-decision-result, and (if present) review-fix-result handoffs. These record what was actually done; the phase reviews already audited them, but you may need to cite specific quotes when discussing cross-phase patterns.

7. **Git history**: Run `git log --oneline main` (or the equivalent to see all commits from the spec's first commit to HEAD). Confirm commit messages follow the `[task-id]` prefix convention and no uncommitted or stray commits exist.

8. **Changed files (spot checks)**: You do not need to read every file changed by every phase — the phase reviews already did that. Read specific files only when a cross-phase question requires it (e.g., verifying that a route file's frontmatter description aligns with its entry in `routes.md`, or checking that `context/praxis/lessons/index.yaml` weight adjustments from Phase 9 survived and are consistent with lesson detail files).

9. **Lessons**: Read `context/praxis/lessons/index.yaml` for lesson summaries. Read detail files for any lesson whose prescription is cited across multiple phases (sweep-table-in-handoff, fix-all-errors, handoff-runtime-read, acceptance-criteria, out-of-scope-validation, refactors-replace). These are the lessons most likely to surface in cross-phase patterns.

10. **Config**: Read `context/praxis/config/commands.json` for validation commands — though Phase 999 has no runtime validation to run, the review may cite commands when discussing what was available to phase evaluators.

## Closure-phase focus areas

The generic full-spec-review analysis dimensions apply. The closure-phase-specific focus areas below carry the primary signal for this review.

### Focus area 1: Assumption Validation Log coherence

`spec.md`'s Assumption Validation Log has eight rows (A1–A8). Each should reflect the evidence Phases 1–9 generated. Audit the current state:

- **A1** (natural-language routing resolves the CLAUDE.md → frameworks/README.md → routes.md → route file chain reliably) — Phase 8 exercise claims "Partially validated (Phase 8)". Confirm this is accurate: the Phase 8 review's own handoff established the chain structurally but acknowledged live-session proof belongs to post-spec use. If the row overclaims ("Validated") or underclaims ("Pending") that is a Medium finding.
- **A2** (Claude-Code-specific frontmatter fields are inert but harmless in routes) — Phase 2 migrated frontmatter byte-identical across 13 routes. Phase 8 exercised the create-spec route end-to-end. Confirm the row captures both signals. Per the Phase 2 review's M2 finding, this row may have needed an update that review-fix applied — verify the current text.
- **A3** (worktree scripts in frameworks/praxis/scripts/ is acceptable despite WP-specific bleed) — this was explicitly flagged as pending the next spec. Confirm the row still says "Pending" with the "Future spec that ports praxis to a non-WordPress project" validation-when text. Any change to this row within this spec would be a Medium finding (the assumption was deliberately left open).
- **A4** (path-rewrite sweep catches all reference forms) — should show "Validated (Phase 2 route shape + Phase 6 context shape)" per the Phase 6 review's M1 finding. If still "Partially validated (Phase 2)" that is a Medium finding carried forward into closure.
- **A5** (init produces a complete and correct scaffold) — should show "Validated" with Phase 5 evidence per the Phase 5 review's M1 finding. If still "Pending" that is a Medium finding carried forward into closure.
- **A6, A7, A8** (config/commands.json placement, context-populated-after-init ordering, frameworks/README.md carries routing protocol) — all three were user-corrections confirmed pre-implementation. They should show "Confirmed" as both initial and current status. Phase 4's review flagged A6 as a Low/Medium optional-polish finding (implementation evidence could be appended). Confirm whether that was addressed or left.

For any row whose status does not match the evidence Phases 1–9 generated, surface as a Medium finding. A row that overclaims (says Validated when evidence is only Partial) is more serious than one that underclaims.

### Focus area 2: Carry-forward audit

Each phase review produced findings. Many were Medium-severity documentation or polish items that the phase's review-fix step either addressed or deliberately deferred. Walk every phase review report and classify its findings as:

- **Resolved**: remediation landed in the phase's review-fix commit or was folded into a later phase's work
- **Deferred within spec**: explicitly scheduled for a later phase (e.g., Phase 6's M1 asking Phase 6 to update A4 — which the Phase 6 review should itself have resolved)
- **Deferred post-spec**: explicitly out of scope for this spec, to be handled by a future spec or manual cleanup
- **Stale**: finding that was neither resolved nor explicitly deferred and has effectively been forgotten

The stale category is the concerning one. Any finding in that category is a Medium finding at closure — not because the original finding was critical, but because spec closure is the boundary where we commit to either resolving or explicitly deferring. Silently leaving it unresolved violates the closure contract.

Specific carry-forwards to verify from the phase reviews (per the session's briefing):
- Phase 1 M1 (manifest Section F count 46 vs actual 27 templates): resolved or deferred?
- Phase 1 M2/M3 (scout/ rationale, stale `.claude/worktrees/` comments in scripts): resolved or deferred?
- Phase 2 M1 (work-next sweep table "14 script refs" vs actual 12): resolved (docs-only fix) or deferred?
- Phase 2 M2, Phase 5 M1, Phase 6 M1: Assumption Validation Log updates — this is the same concern reappearing across three phase reviews; verify the current spec.md state matches expectation
- Phase 4 M1 (A6 implementation-evidence polish): resolved or deferred?
- Phase 6 M2 (handoff-claim-fidelity lesson candidate): landed as a new lesson or deferred?
- Phase 8 M1 (pipeline-order inversion observation, not blocking) and R1–R4 (evaluator-first framing, Phase 1 replacement, generator/general.md additions): the Phase 9 review explicitly verified R1–R4 were carried out of Phase 9's scope per user direction. At closure, surface whether R1–R4 land in a follow-on spec, a post-spec backport task, or remain open questions.
- Phase 9: any findings from the Phase 9 review's report — read and classify.

### Focus area 3: Routing protocol coherence

The spec's central architectural claim is that the CLAUDE.md → frameworks/README.md → frameworks/praxis/routes.md → route-file chain resolves natural-language intent correctly. Phase 8 structurally validated this via evidence-based traversal. At closure, audit:

- Read `.claude/CLAUDE.md` as it stands today. Confirm it points at `frameworks/README.md` and retains project-specific content (tool aliases, pointer to `context/praxis/config/commands.json`).
- Read `frameworks/README.md`. Confirm it registers praxis, teaches the four-case disambiguation protocol (framework+operation, framework-only, operation-only, no-signal) that Phase 7 authored, and points at `frameworks/praxis/routes.md`.
- Read `frameworks/praxis/routes.md`. Confirm it has 6 groups with preambles (Authoring, Execution, Maintenance, Reflection, Diagrams, Bootstrap), 14 route entries (13 live + init), and a preamble explaining the lazy-loading contract.
- Spot-check three route files — one from each of three different groups — and confirm their frontmatter descriptions and trigger phrases align with their `routes.md` entries. If the `routes.md` description trigger-phrases don't match the route file's own `description` field, that is a Medium finding (disambiguation signal diverges from route's self-introduction).

### Focus area 4: Framework/context boundary discipline

The three-tree split (.claude/ harness, frameworks/praxis/ portable framework, context/praxis/ project state) is the spec's architectural spine. Audit the boundary:

- Run `rg --pcre2 '\.claude/(lessons|templates|config|references|specs(?!/archive)|diagrams/praxis|diagrams/architecture|diagrams/preview|scripts|context/research|skills)' frameworks/praxis/ context/praxis/`. Expected: zero hits aside from the one documented intentional preserve at `frameworks/praxis/templates/generator/skill-implementation.md:33` flagged in the Phase 1 review. Any other hit is a Medium finding — path-rewrite leakage that survived nine phase reviews.
- Spot-check project-bleed templates in `context/praxis/templates/generator/` — confirm the three WP-specific generators (`add-field-type-yaml.md`, `test-values.md`, `browser-procedure.md`) and the three browser-testing scenario templates landed in context, not framework.
- Confirm the `frameworks/praxis/scripts/` directory contains all nine worktree scripts including the WP-specific ones (A3 acknowledges this as deliberate imperfection).
- Spot-check `context/praxis/lessons/` — confirm the 30 lesson files plus `index.yaml` live in context per the plan.

### Focus area 5: Deviation-tracking consistency

`tasks/index.yaml` has a top-level `deviation_tracking` block with `expected_per_10_tasks: 3`, `current_count: 0`, and `tasks_with_deviations: []`. Each task has its own `deviations` array that tracks per-task deviations. Audit:

- Walk every task's `deviations` array. Count the entries that represent actual scope or approach deviations (not trivial refinements).
- Compare against the top-level `current_count: 0`. If any task has non-empty deviations but the top-level count is 0, the bookkeeping is inconsistent — Low finding.
- Note that `far-2-1` has four deviations listed (terminology updates, mermaid-diagram frontmatter rewrite, pause route example path argument, create-next-task line 244 host-layer prose preserve). Confirm these are captured in the top-level count or explicitly marked as "not counted" (e.g., because they were path-family rewrite adaptations rather than scope deviations).

### Focus area 6: Closure readiness

The concluding question: is the spec ready to move from `context/praxis/specs/active.yaml` to `context/praxis/specs/completed.yaml`? Specifically:

- All 19 phase tasks show `status: passed`.
- No residual findings block completion (any that do should trigger REQUEST_CHANGES at Decision 1).
- The Assumption Validation Log tells a coherent story (any overclaims or underclaims must be fixed before closure — Medium).
- No post-spec follow-on work is so urgent it should be folded into this spec rather than a successor.

The expected outcome at closure is APPROVE. REQUEST_CHANGES is appropriate when the Assumption Validation Log has inaccuracies, when stale findings exist, or when the framework/context boundary has leakage. BLOCK is unlikely unless a cross-phase architectural defect surfaces (e.g., routing chain doesn't resolve, init is non-idempotent in ways Phase 5's evaluator missed).

## Running validation

The task's `validations` array is empty. No type-check, lint, test, or build commands apply to the full-spec review. Substitute with these authoritative checks:

1. **Path-rewrite residual sweep** (Focus area 4):
   ```
   rg --pcre2 '\.claude/(lessons|templates|config|references|specs(?!/archive)|diagrams/praxis|diagrams/architecture|diagrams/preview|scripts|context/research|skills)' frameworks/praxis/ context/praxis/
   ```
   Record verbatim output in Validation Results.

2. **Parity diffs** (inherited from Phase 9):
   ```
   diff -qr .claude/lessons/ context/praxis/lessons/
   diff -qr .claude/templates/ frameworks/praxis/templates/
   ```
   These should match the Phase 9 review's expected post-backport residuals. If any new divergence appeared after Phase 9 review-fix, surface as a Medium finding (something drifted post-review).

3. **Task index coherence**:
   ```
   rg "status: (passed|pending|failed)" .claude/specs/frameworks-and-routes/tasks/index.yaml
   ```
   Expected: 19 passed, 2 pending (far-review-full, far-final). Anything else is a finding.

4. **Route file inventory**:
   ```
   ls frameworks/praxis/routes/
   ```
   Expected: 13 route directories (create-spec, create-plan, create-tasks, create-next-task, work-next, review-spec, review-progress, manage-progress, manage-tasks, compact-lessons, mermaid-diagram, generate-diagram, pause) plus `init/`. Fourteen total.

Capture verbatim output in the Validation Results section.

## Process observations

Read all `process-reflection-*.md` files across all nine phases' task folders. Aggregate:

- **Systemic friction points**: issues appearing across multiple phases
- **Phase-over-phase improvement**: did reflections show improving patterns in later phases?
- **Step-specific patterns**: generator reflections vs evaluator reflections
- **Prompt improvement recommendations**: concrete changes with evidence from multiple phases

Process observations inform the Prompt Improvement Recommendations subsection of the report.

## Template evolution analysis

Read every task's `manifest.yaml` across Phases 1–9. Build the cross-phase picture:

- Which templates were used multiple times? (Expected heavy users: `generator/general.md`, `generator/skill-implementation.md`, `generator/coordinated-fix.md`, `evaluator/prompt.md`, `documentation/standard.md`, plus every review task using `review/phase-review.md` and `review/human-decision.md` and `review/review-fix.md`.)
- For each template used in 2+ tasks, compare adaptations. Did later phases copy customisations from earlier phases (learning effect) or apply similar customisations independently (signal the customisation should be absorbed into the template)?
- Read the `customisations` arrays across manifests. Which customisations repeated 3+ times? Those are candidates for template-level changes.
- Note systematic misselections if any surfaced in phase reviews: the Phase 8 review flagged a pipeline-order inversion in far-8-1 that the generator pivoted around — this is a template-level signal (the evaluator-first framing inside standard pipeline should become a catalogue pattern).
- The Phase 8 review's R1–R4 recommendations (deferred from Phase 9 by user direction) are template-catalogue-level recommendations this review may re-surface. Decision 3 at the human-decision step resolves whether to land them now or defer to post-spec.

## Severity categories

Standard severity categories apply: Critical (C), High (H), Medium (M), Low (L). Number findings sequentially within each severity.

Expected severity distribution for a closure review of a clean spec:
- Critical / High: likely zero. A High at closure would be a cross-phase architectural defect the phase reviews missed.
- Medium: the most likely category — Assumption Validation Log inaccuracies, stale phase-review findings, minor framework/context boundary leaks.
- Low: style inconsistencies in route descriptions, deviation-tracking bookkeeping, polish opportunities.

## Re-review verification

If a previous `full-spec-review.md` or `full-spec-re-review.md` exists in `.claude/specs/frameworks-and-routes/reviews/`, this is a re-review. Perform the RESOLVED/PARTIALLY_RESOLVED/UNRESOLVED/REGRESSED verification per the standard phase-review template. Scope the git diff analysis to commits since the previous review's review-fix.

## Lesson alignment verification

Across all 19 phase tasks, the prescribed lessons were (from the task index):

- `fix-all-errors`, `sweep-table-in-handoff` (far-1-1, far-6-1, far-9-1)
- `handoff-runtime-read` (far-2-1, far-8-1, far-9-1)
- `acceptance-criteria` (far-3-1, far-4-1, far-5-1, far-5-review, far-7-1)
- `out-of-scope-validation` (far-5-1, far-5-review, far-8-1)

For each lesson that was prescribed across any phase task, aggregate across phases:
- **What was prescribed**: the task IDs where the lesson appears in the `lessons` array
- **What was self-reported**: cross-reference session narratives and `lessons_applied` fields in progress/index.yaml
- **What the code evidence shows**: was the lesson's guidance reflected in the actual output?

Flag discrepancies: lessons prescribed but not evidenced, or lessons evidenced but not claimed. Cross-phase patterns (e.g., `sweep-table-in-handoff` used three times — does its weight reflect that density?) inform Section 2 recommendations.

## Recommendation decision

After analysis, recommend one of:

- **APPROVE**: The spec is a coherent whole. All nine phase reviews passed. The Assumption Validation Log is accurate. No stale findings. Path-rewrite residuals match the Phase 9 expected set. The spec is ready to move to `completed.yaml`. Any residual template catalogue recommendations (including Phase 8 R1–R4 re-surfacings) should be captured as post-spec work in a follow-on spec rather than blocking closure.
- **REQUEST_CHANGES**: Cross-phase issues exist that should be resolved before closure. Typical at this level: Assumption Validation Log inaccuracies, stale findings, minor boundary leaks. User runs review-fix to apply inline edits (spec.md Assumption Log updates, small content corrections).
- **BLOCK**: Cross-phase architectural defect invalidating a core claim (e.g., routing chain doesn't actually resolve, or the framework/context split has structural contamination). Unlikely given nine clean phase reviews, but if surfaced, far-review-full is marked `status: failed` and closure is gated until a remediation spec lands.

## Output format

Save the report to `.claude/specs/frameworks-and-routes/reviews/full-spec-review.md`. This is a separate file from the nine phase reviews and does not overwrite them. For re-reviews, save to `full-spec-re-review.md`.

Use the full-spec-review template's output structure (Executive Summary, Changes Overview, What's Good, Section 1: Code Findings, Section 2: Lesson Recommendations, Section 3: Template Catalogue Recommendations, final Recommendation). The three sections are equally prominent — do not subordinate any of them.

Within Section 1, include these subsections per the template (all required): End-to-End Data Flow Analysis (adapted: for this spec it is "Routing-Chain Traversal Analysis" — trace CLAUDE.md → README → routes.md → specific route); Cross-Phase Consistency; Completeness Check; Component Boundary Analysis (framework/context/harness three-tree boundaries); Previous Review Integration (the explicit carry-forward audit from Focus area 2); Spec Fidelity; Process Observations (with the four subsections: Systemic Friction Points, Phase-over-Phase Improvement, Step-Specific Patterns, Prompt Improvement Recommendations).

Section 3 should explicitly surface the Phase 8 R1–R4 deferral decision: whether this review approves landing them now (Decision 3 at human-decision), defers to post-spec (the baseline direction per Phase 9 review), or surfaces modified versions of them based on what Phase 9's own execution revealed.

Keep the report focused. Earlier phase reviews already did the deep per-phase audits — this review is synthesis and closure, not re-audit. If you find yourself repeating a phase review's findings verbatim, cite the phase review and summarise the carry-forward status; do not restate the entire finding.
