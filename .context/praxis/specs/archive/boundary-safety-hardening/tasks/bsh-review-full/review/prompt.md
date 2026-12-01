# Review — bsh-review-full: Full-spec holistic review, boundary-safety-hardening

Conduct a cross-phase holistic review of the entire `boundary-safety-hardening` spec — not the three
phases as isolated diffs (each already passed its own phase review), but how they fit together as one
coherent closure of the 2026-06-12-1 audit's five highs plus one co-located medium. The spec's governing
principle is *no undocumented swallow, no undeclared precondition*: every catch site makes a deliberate,
documented classification, and every runtime precondition is also declared in the route's `args` schema.
Your job is to verify that principle held uniformly across all three independent phases, that the
over-surfacing guardrail was never breached, that the carved-out scope stayed carved out, and that the
spec's three assumptions all closed cleanly. Produce a structured full-spec review report as the handoff
artifact.

The spec name is `boundary-safety-hardening`; the spec path is
`.context/praxis/specs/boundary-safety-hardening`.

## Read the base methodology — do not re-derive it

Read `.context/praxis/templates/review/full-spec-review.md` in full before you begin. It defines the
holistic review methodology (the Context Loading Procedure, the nine holistic Analysis Dimensions
including End-to-End Data Flow, Cross-Phase Consistency, Completeness, the Dual-Write Retroactive Sweep at
§5a, Spec Fidelity, Process Observations, Task Design Assessment, and Template Evolution Analysis) AND the
exact Output Format you must produce. This prompt does NOT restate that methodology — restating it would
compete with the base template the reviewer is meant to follow. Follow the base template's Output Format
verbatim and layer this spec's specific focus areas on top of it as described below.

## The three-section spine — non-negotiable

The base template's report has three equally prominent sections, in this order, followed by the final
decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical `C{n}` / High `H{n}` / Medium `M{n}` /
   Low `L{n}`), with the base template's analysis subsections (End-to-End Data Flow, Cross-Phase
   Consistency, Completeness Check, Component Boundary Analysis, Previous Review Integration, Spec
   Fidelity, Process Observations).
2. **Section 2 — Lesson Recommendations** (Prescribed vs Applied Analysis + Suggested Actions — or a
   stated null result; the section still appears).
3. **Section 3 — Template Catalogue Recommendations** (Task Design Assessment, Manifest Summary table,
   Cross-Phase Template Usage, Customisation Frequency, Composition Diagram Accuracy, Specific
   Recommendations).

Do not collapse these into a flat numbered list, do not subordinate Section 2 or 3 under Section 1, and do
not omit a section because it is empty (an empty section keeps its heading and states the null result).
The pre-spine headers, in order before Section 1, are also mandatory: `## Executive Summary`,
`## Changes Overview` (file table), `## What's Good`.

## Context loading

Load context in the order the base template's Context Loading Procedure prescribes, with these spec
specifics:

1. `spec.md` — the Problem Statement, the governing principle, the Epistemic Humility section, the
   **Assumption Validation Log** (A1, A2, A3 — all three are in scope this review), Requirements,
   Architecture Overview (the over-surfacing guardrail and the **carved-out `sectionPath`/`PreviewFailure`
   scope**), Testing Strategy, and Acceptance Criteria.
2. `project-plan.md` — the three independent phases, the per-phase task descriptions and gotchas, the
   Diagram Impact section (an explicit no-touch verdict), the Deviation Budget (expected ≈ 1), and the
   Codebase Patterns Identified (the named in-repo sibling references for each idiom).
3. `tasks/index.yaml` — all eight task entries (statuses, `lessons` arrays, `deviations`, dependencies,
   `meta.deviation_tracking`). All three implementation tasks (`bsh-1-1`, `bsh-2-1`, `bsh-3-1`) and three
   phase reviews (`bsh-1-review`, `bsh-2-review`, `bsh-3-review`) are `passed`.
4. `tasks/{task-id}/handoffs/task-creation-result.md` for every task — the task author's intent, to assess
   cross-phase task-design evolution.
5. `progress/index.yaml` and ALL `progress/session-*.md` files (sessions 1–6) — the full arc, including
   the A1 reality-test (session 1), the H3 admin-notice round-trip (session 3), and the A2 road-test
   verdict (session 5) and its Phase 3 review-fix (session 6).
6. `reviews/phase-1-review.md`, `reviews/phase-2-review.md`, `reviews/phase-3-review.md` — what each phase
   review already caught and how it resolved; carry-forward items to confirm closed.
7. `tasks/{task-id}/manifest.yaml` for every task — for the Manifest Summary table and Template Evolution
   Analysis.
8. The changed source files in their current state. Use `git log --oneline` to find the spec's commit
   range, then `git diff <first-spec-commit>~1..HEAD --name-only`. The three production files are
   `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` (H1/H2/H5/XOR),
   `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` (H3), and
   `src/admin/mass-migration/MassMigrationPage.tsx` (H4), plus their test files.
9. `tasks/{task-id}/handoffs/process-reflection-*.md` across all tasks — aggregate into Process
   Observations.
10. `.context/praxis/lessons/index.yaml` plus the detail files for any lesson prescribed in the phases'
    tasks (the union across `bsh-1-1`, `bsh-2-1`, `bsh-3-1`).
11. `.context/praxis/config/commands.json` — validation commands.

## How to work

You are the review step and you run as a subagent — independent of the main conversation thread (only the
later human-decision step runs in the main thread). Executing the validation gates and producing the review
report is your job here, not a downstream step's.

Run the holistic analysis across all nine dimensions from the base template. Run the validation gate from
`config/commands.json` and record results in the Changes Overview / a validation note: `make test` (both
free + premium PHPUnit suites, for the H1/H2/H5/XOR and H3 changes) and the full TS gate (`type-check`,
`lint`, `test`, `build:free` + `build:premium`, for the H4 change). A red gate is a finding, never a pass,
regardless of cause (lesson `test-failures-never-out-of-scope`, weight 5).

### Spec-specific focus — layer these on top of the spine

Route these explicitly; do NOT list them as top-level peers of the three sections.

The following are **Section 1 subsections** (severity-categorised findings where they fail, a one-line
"verified clean" note where they pass) — fold them into the base template's Section 1 analysis subsections
where they fit naturally (Cross-Phase Consistency, Spec Fidelity, Component Boundary Analysis):

- **Governing-principle coherence.** The principle *no undocumented swallow, no undeclared precondition*
  must read consistently across all three phases. Confirm: every H1 write-handler catch logs via
  `error_log('[WCE] …')` before returning its existing generic `WP_Error` (and the delete handler's catch
  is capturing); the H2 `post_id` rejects `< 1` at the schema layer and `section_path` (H5) + the
  preview `section`/`content-type` XOR are declared in `args`; the three `ConfigFileManager` sites (H3)
  raise an admin notice instead of a silent `return`/`continue`; the H4 background re-fetch catch logs via
  `console.error`. A site that still swallows silently, or a precondition enforced at runtime but absent
  from the `args` schema, is a finding against the principle.
- **Over-surfacing guardrail held cross-phase.** Independently confirm the correction never became
  "surface everything." Full diagnostic detail goes ONLY to `error_log` (server) / `console.error`
  (console); no wire response, admin notice, or DOM surface carries raw `$wpdb->last_error`, SQL
  fragments, or absolute paths. The H1 wire messages stay byte-generic; the H3 notices stay
  `basename`-scoped and `esc_html`'d; the H4 failure adds no toast/banner. A new user-facing leak is a
  High finding; a notice that discloses an absolute path rather than a basename is a High finding.
- **Carved-out-scope integrity.** The `sectionPath`/`PreviewFailure` contract cluster (audit finding
  `lib-migrations-bcd-1`, assumption A3) was deliberately excluded and handed to the `audit-remediation`
  spec. Confirm no phase touched the two disjoint channels (the TS edit-time failure buffer in
  `src/lib/migrations/runner.ts` drained by `useMigrationFailureDrain`; the PHP mass-migration
  `PreviewFailure` breadcrumb consumed by `MassMigrationPage.tsx`). A change that crossed or modified
  either channel re-opens A3 and is a finding; verify the carve-out is recorded as remediation-spec
  material (it is in `active.yaml`'s `audit-remediation` summary), not silently dropped.
- **Idiom fidelity.** Each fix was supposed to land inside a named in-repo sibling idiom rather than
  invent a new mechanism (`error_log` at `RestController.php:2251`; the `minimum`/`validate_callback`/
  `sanitize_callback` args triad at `RestController.php:172-190`; `ConfigLoader::addAdminNotice()` at
  `ConfigLoader.php:467-472`). Confirm the landed code mirrors its sibling rather than diverging.

The Dual-Write Retroactive Sweep (base template §5a) runs as part of Previous Review Integration: confirm
`reviews/phase-1-review.md`, `reviews/phase-2-review.md`, and `reviews/phase-3-review.md` all exist
canonically (they do at authoring time). A missing canonical phase-review is a High finding per the
dual-write discipline.

### The Assumption-Log Closure appendix — phase-999-specific

The spine does not otherwise surface a holistic assumption-closure check, so render it as a single
appendix titled `## Phase 999-Specific Analyses — Assumption-Log Closure`, placed **after Section 3 and
before the Recommendation**. Walk all three AVL rows in `spec.md`:

- **A1** (`error_log` with `[WCE]` prefix is the correct diagnostic sink for H1) — reality-tested in
  Phase 1; should read `Confirmed`.
- **A2** (the H4 background-refetch failure is useful to log, not noise) — reality-tested in Phase 3 via
  the agent-browser road-test; should read `Confirmed`.
- **A3** (the carved-out `sectionPath`/`PreviewFailure` cluster has no live safety impact) — verified in
  spec authoring; should read `Confirmed`.

For each row, render the closure verdict (`Confirmed` / `Refined` / `Challenged`) with the evidence cited
from the progress sessions and the current source. A row left at `Pending`, `Assumed`, or carrying an
`Outcome` unsupported by the landed evidence is a Medium finding (the AVL is the spec's contract; a
now-resolved assumption left un-advanced is a documented miss). If the documentation step already advanced
all three (it should have), confirm the advancements are consistent and well-grounded.

### Task design and template evolution

Run the base template's Task Design Assessment and Template Evolution Analysis across all six task folders.
Populate the Manifest Summary table from each `manifest.yaml`. Assess whether the template selections fit
the task shapes (the `coordinated-fix` generator for the four-finding Phase 1, `general` for Phase 2,
`react-component` for Phase 3, and the three phase-review adaptations), whether prompt quality evolved
across phases, and whether the create-next-tasks review loop caught issues pre-execution (Phase 2 and
Phase 3 each ran a REQUEST_CHANGES review-fix — assess what they caught). Surface lesson recommendations
in Section 2 and template-catalogue recommendations in Section 3, each with evidence (task ID + phase +
specific observation) and priority.

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and a rationale.

- **APPROVE** — the spec is coherent and complete: the governing principle held across all three phases,
  the over-surfacing guardrail was never breached, the carve-out stayed carved out, all three AVL rows are
  Confirmed, and the dual-write sweep is clean. Minor issues are deferrable to future work.
- **REQUEST_CHANGES** — cross-phase inconsistencies or completeness gaps need fixing before closing the
  spec (a missing canonical phase-review copy, an un-advanced AVL row, a stale carve-out cross-reference,
  a guardrail leak).
- **BLOCK** — a fundamental problem undermines the spec's goals (a silent-swallow site that was never
  fixed, a guardrail breach leaking SQL to the wire, or a carve-out channel that was crossed re-opening a
  safety hole). Name the most relevant task to mark `failed`.

## Output

Save the report to `.context/praxis/specs/boundary-safety-hardening/reviews/full-spec-review.md` — a
separate file that does NOT overwrite the phase reviews (per the base template's Output Format). If a prior
full-spec review exists (a re-review after remediation), save to `full-spec-re-review.md` and preserve the
original. Then write a brief process reflection to `handoffs/process-reflection-review.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
