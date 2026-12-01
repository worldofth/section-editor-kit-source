# Full-Spec Review — audit-remediation (closure review)

You are conducting a holistic full-spec review of the `audit-remediation` spec. Spec path:
`.context/praxis/specs/audit-remediation/`. All five implementation phases are complete and have each
been individually phase-reviewed (`reviews/phase-1-review.md` … `reviews/phase-5-review.md` all exist).
This is the closure review: assess the spec as a coherent whole — end-to-end consistency, cross-phase
drift, spec fidelity, and whether the spec's central promises held — then produce a structured review
report as the handoff artifact. Save it to `.context/praxis/specs/audit-remediation/reviews/full-spec-review.md`.

This prompt adapts `.context/praxis/templates/review/full-spec-review.md`. That template is loaded into
your context via this reference — read it for the full methodology, the nine holistic analysis dimensions,
the severity definitions, and the exact Output Format scaffold. Do not re-author the report shape from
scratch and do not re-state what the base template already prescribes (severity categories, finding
numbering, recommendation values); this prompt adds only audit-remediation's closure-specific focus areas.

## What this spec was — read this before analysing

`audit-remediation` is a **verify-then-act cleanup** of the 2026-06-12-1 audit's medium/low backlog (the
five highs were owned by `boundary-safety-hardening`, completed 2026-06-29). Its organising principle is
that an audit holds an outside view and lacks decision context, so each finding is a hypothesis to be
confirmed, reclassified, or rejected before any edit lands — and the *earned non-goals* are as much a
deliverable as the fixes. Five independent phases:

- **Phase 1 (ar-1-1)** — test-suite subprocess hygiene: uniform `execSync → execFileSync` across the two
  premium e2e specs; container names from `shared/docker-config.ts`; lesson folding (weight bump + new
  test-docker-exec lesson).
- **Phase 2 (ar-2-1)** — error-surfacing consistency: `ShortcodeField`, `ButtonGroupField`, `ColorField`
  mirror `IconField`'s error/loading surfacing; per-field Vitest. Advanced AVL row A3.
- **Phase 3 (ar-3-1)** — `sectionPath`/`PreviewFailure` contract hygiene: two distinctly-named types
  replace the overloaded `Path`; `PreviewFailure` gains `postId`/`postTitle`/`editUrl`; a populated-path
  cross-runner parity case (Vitest + PHPUnit). Carried in from the boundary-safety-hardening scope carve.
- **Phase 4 (ar-4-1)** — dead-artefact removal: the `Popover{Header,Title,Description}` trio, the
  `themeStylesheetUrl` three-layer artefact, `WCE_QUERY_NAMESPACE`, plus the stale `AssetLoader` comment
  correction.
- **Phase 5 (ar-5-1 + ar-5-2)** — export-visibility narrowing (scope-optional): a dual-build
  `findReferences` verdict table (audit, no edits), then narrowing confirmed over-scoped type-only exports
  and authoring the TS-export-discipline lesson. Advanced AVL rows A1/A2.

## The spine and pre-spine headers are non-negotiable

Honour the base template's Output Format verbatim. The report opens with `## Executive Summary`,
`## Changes Overview`, and `## What's Good`, then the three equally prominent spine sections in order —
`## Section 1: Code Findings` (with `### Critical/High/Medium/Low` and the holistic sub-analyses the base
template prescribes: End-to-End Data Flow, Cross-Phase Consistency, Completeness Check, Component Boundary
Analysis, Previous Review Integration, Spec Fidelity, Process Observations), `## Section 2: Lesson
Recommendations`, `## Section 3: Template Catalogue Recommendations` (with Task Design Assessment, Manifest
Summary, Cross-Phase Template Usage, Customisation Frequency, Composition Diagram Accuracy, Specific
Recommendations) — followed by `## Phase 999-Specific Analyses` and then the final `## Recommendation`.
Section 2 and Section 3 keep their headings even if a sub-section's content is "none recommended, with
rationale." Findings use the `C1/H1/M1/L1` severity-prefix numbering.

The three sections are the structural contract the downstream `human-decision.md` is built around (three
sequential decision gates, one per section). Do not collapse them into a flat numbered list and do not
route the Phase 999-specific analyses into the spine as top-level peers — they live in the appendix after
Section 3.

## Context loading

Follow the base template's context-loading order over the whole spec: `spec.md` and `project-plan.md`;
`tasks/index.yaml` (all thirteen task entries — statuses, dependencies, `lessons` arrays, `deviations`,
and `meta.deviation_tracking`); every `tasks/{task-id}/handoffs/task-creation-result.md`; `progress/index.yaml`
and ALL session `.md` files (sessions 001–012, the full arc); all five `reviews/phase-{1..5}-review.md`;
every task's `manifest.yaml`; every `process-reflection-*.md` across all task handoff directories;
`lessons/index.yaml` plus the detail files for lessons prescribed across the phases AND the two lessons the
spec authored (`test-docker-exec` discipline in Phase 1 and `ts-export-visibility-discipline` in Phase 5);
`config/commands.json`. Then `git log --oneline` to find the full spec commit range and `git diff
[first-spec-commit]~1..HEAD --name-only` for the complete changed-file set; read each changed file in its
current state.

Run the validation commands that apply to the spec's landed source (`type-check`, `lint`, `build`, `test`,
and the PHP suite `make test` where reachable) and record results in the Changes Overview / a validation
note — the closure review is the last gate before the spec leaves `active.yaml`, so a red gate at HEAD is a
finding. Where Docker/PHP is unreachable in your environment, say so explicitly rather than asserting a
green PHP suite you did not run.

## audit-remediation closure focus (layer these onto the spine — do not let them displace it)

Most closure signal for THIS spec lives in Spec Fidelity, Cross-Phase Consistency, and the Phase
999-Specific Analyses appendix. Validate these specifically:

- **The verify-then-act contract held end to end.** The spec's thesis is that every touched audit finding
  gets a recorded verdict before any edit, and the *non-actionable* findings are documented as
  decided-to-keep rather than silently skipped. Confirm this across all five phases: Phase 5's
  `export-verdict-table.md` is the most explicit instance, but Phases 1–4 also rested on pre-classified
  verdicts. A finding that was edited without a recorded verdict, or a non-actionable finding silently
  dropped, is a **High** finding.

- **Cross-phase data-shape consistency for the sectionPath cluster.** Phase 3 renamed the overloaded
  `Path` into two distinct types and extended `PreviewFailure`; `boundary-safety-hardening` deliberately
  carved this cluster to this spec (its A3). Trace the two failure channels end to end (the TS edit-time
  failure buffer drained by `useMigrationFailureDrain`, and the PHP mass-migration `PreviewFailure`
  breadcrumb consumed by `MassMigrationPage.tsx`) and confirm the TS↔PHP key set stayed byte-symmetric and
  the populated-path parity case is live under both runners. A drift here is **High**.

- **The two authored lessons are registered and coherent.** Phase 1 authored the test-docker-exec
  discipline lesson (and bumped `subprocess-injection-via-args-array` to weight 3); Phase 5 authored
  `ts-export-visibility-discipline`. Confirm both exist as `lessons/{id}.md`, both carry matching
  `lessons/index.yaml` entries, and `total_lessons` reflects both additions with no double-count. Assess
  their substance in Section 2.

## Phase 999-Specific Analyses (appendix after Section 3, before the Recommendation)

Render these under a single `## Phase 999-Specific Analyses` heading. Each is a closure-gate check specific
to this spec; none is a peer of the three spine sections.

1. **Dual-Write Retroactive Sweep.** Cross-reference `reviews/` against `tasks/index.yaml`'s `meta.phases`.
   For every non-`999` phase entry (1, 2, 3, 4, 5), confirm a canonical `reviews/phase-{N}-review.md`
   exists. At task-creation time all five were present, so the expected disposition is **OK** — but
   re-run the sweep yourself (`for p in 1 2 3 4 5; do test -f reviews/phase-${p}-review.md || echo
   "MISSING: phase-${p}-review.md"; done`, or the equivalent), do not take it on trust. A canonical review
   doc that is absent while its per-task `handoffs/review-result-1.md` exists is a **High** finding (the
   dual-write discipline; review-fix propagates the missing doc by copying the per-task handoff).

2. **Verify-then-act contract re-affirmation.** State explicitly, per phase, that every edited finding
   carried a recorded verdict and every non-actionable finding is documented as decided-to-keep. Cite the
   verdict surfaces (Phase 5's verdict table; the pre-classified buckets Phases 1–4 leaned on).

3. **Non-goal preservation across the whole spec.** The spec's central promise is that every declared
   non-goal is demonstrably untouched. Confirm — with evidence from the current tree, not from the plan —
   that the following were NOT modified: the vendored shadcn primitives (only the project-authored
   `Popover{Header,Title,Description}` trio was removed in Phase 4); the three `permission_callback`
   idioms in the pro `RestController.php`; the `renderEnvelope` docblock and the `wce_extension_registry`
   comment; `ConfigFileManager` (safety-spec H3 owns it); any test-only / intentional / dynamic / vendored
   export (Phase 5 narrowed only confirmed over-scoped type-only symbols); and that the PHP-REST-error-
   surfacing lesson the audit proposed was NOT authored here (it belongs to the safety spec's H1). A
   touched non-goal is a **High** finding.

4. **AVL closure re-affirmation.** Read `spec.md`'s Assumption Validation Log. Confirm each row reached a
   terminal, non-`Pending` state grounded in the phase that validated it: A1 and A2 advanced at Phase 5
   (ar-5-1) with dual-build evidence (Refined / Confirmed); A3 Refined at Phase 2 (ar-2-1); A4 (land after
   `boundary-safety-hardening` to avoid shared-file merge conflict) — that spec completed 2026-06-29, so
   A4's scheduling condition is now resolvable to a terminal state rather than `Pending`. A row still
   reading `Pending` / `Assumed` at closure, when its validating phase has landed clean evidence, is a
   **Medium** finding. A `Refined`/`Invalidated` outcome recording a materially-different-from-sample split
   (A1) is a CORRECT result the plan's Deviation Budget anticipated — do not flag it as a defect.

5. **Acceptance-criteria closure re-walk.** Walk `spec.md`'s Acceptance Criteria list (and the plan's
   Success Criteria). For each, mark MET / PARTIALLY MET / UNMET with concrete evidence from the current
   tree. An UNMET or silently-dropped criterion is a **High** finding.

## No live-regression closure verification applies

Unlike specs with live-site reproduction work (named DO-NOT-REVERT posts, an `agent-browser` browser-gate),
`audit-remediation` has NO such tasks. Its validation surface is Vitest + PHPUnit + the TS gate; there is
no deferred live-verification note for the human-decision step to resolve. Do not manufacture a
live-regression deferral; the closure gate here is the mechanical suite plus this holistic read.

## Output

Save the report to `.context/praxis/specs/audit-remediation/reviews/full-spec-review.md` (a separate file
from the phase reviews; do not overwrite them). End with
`## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and its rationale — APPROVE if the spec is coherent,
every declared non-goal is untouched, the AVL is terminal, and all ACs are met; REQUEST_CHANGES if the
dual-write sweep, non-goal preservation, AVL closure, or an AC re-walk surfaces a fixable gap; BLOCK only
for a fundamental problem undermining the spec's goals. After writing the report, write a brief process
reflection to `handoffs/process-reflection-review.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only, not review content.
