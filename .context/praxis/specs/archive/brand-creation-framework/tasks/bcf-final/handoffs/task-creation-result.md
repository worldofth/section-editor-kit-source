# Task Creation Result — bcf-final

## Task Overview

- **ID**: bcf-final
- **Title**: Spec completion — remove from active, add to completed
- **Phase**: 999 (Spec closure)
- **What it accomplishes**: The final closure step of the brand-creation-framework spec. After bcf-review-full has APPROVED, bcf-final performs the mechanical bookkeeping that moves the spec from active to completed status: append a completion entry to `.context/praxis/specs/completed.yaml` with the canonical recent-completion shape (name / path / status / completed / summary), then remove the entry from `.context/praxis/specs/active.yaml`. No code changes, no SKILL edits, no brand-subject artefact edits. Two YAML file edits, one progress session, one chore-typed commit, and the spec is closed. `next_task` advances to `null`.

## Template Catalogue Patterns Referenced

### Generator: `templates/generator/general.md` — ADAPTED (closure-admin shape)

The general-purpose generator template is the canonical fit for small data-file admin tasks (the composition-diagram.md cites it for "static markdown/YAML data files, no skill prompt logic" tasks, which fits closure admin precisely). Adaptations:

- **Two-step file edit instruction**: explicit ordering (write completion entry first, then remove active entry) so a partial failure leaves the spec discoverable in at least one index.
- **Canonical shape reference named explicitly**: the discovery-framework-v2 entry around line 360+ of `completed.yaml` is the canonical recent-completion reference shape. The prompt names it explicitly so the generator does not invent a shape from older archived entries (which use a sparser two-key form: name + path only).
- **Source files for summary grounding**: the prompt names six source files the generator should read to ground the summary block in spec outcomes (spec.md, project-plan.md, seven phase reviews, full-spec review, tasks/index.yaml, progress/index.yaml). This guards against boilerplate summary prose.
- **Summary-content checklist**: the prompt names seven content categories the summary should cover (architecture, anchor, phases, behavioural validation, AVL closure, quantitative deliverables, full-spec review outcome, lessons / template catalogue impact). Each is grounded in a specific source.
- **Path correction**: explicit instruction NOT to move the spec directory to `.context/praxis/specs/archive/` — recent completions stay in-place per the discovery-framework-v2 precedent. Older archived entries use the archive path; this one does not.
- **What-not-to-do scope boundary**: explicit list of files the generator MUST NOT touch (anything under `.frameworks/brand/`, `.context/brand/`, the spec's own tasks/progress/reviews tree), plus the standard `git add` / `git commit` prohibition (orchestrator owns commits).

### Evaluator: `templates/evaluator/prompt-markdown-only.md` — ADAPTED (closure-admin S+Po1+Q phase set)

The markdown-only evaluator variant is the canonical fit because the deliverable is YAML edits with no automated test coverage; `validations: []`. Adaptations:

- **Phase set**: S (Structural Verification), Po1 (Portability Grep — narrow cross-yaml exclusivity check), Q (Qualitative Review). Drop Phase C (no spec-assumption-verification lesson), Phase A (no acceptance-criteria lesson), Phase R (no reality_test flag).
- **Phase S sub-checks scoped to the two YAML edits**: S1 (entry present in completed.yaml), S2 (entry absent from active.yaml), S3 (shape parity with canonical discovery-framework-v2 entry), S4 (spec directory intact, not moved), S5 (YAML well-formedness), S6 (git status reflects only the two YAML files + task-folder bookkeeping).
- **Phase Po reframed as Po1 (cross-yaml exclusivity)**: rather than the standard portability grep checking for project-bound identifiers leaking out, Po1 verifies the spec identifier lands in completed.yaml and is absent from active.yaml. The mutually-exclusive contract (a spec is either active or completed, never both) is the closure-time invariant.
- **Phase Po2 documented skip**: the standard project-bound-identifier grep is irrelevant for a YAML index admin task. Documented per the seventeen-recurrence skip-by-default codification in the base template.
- **Phase Q rubric scoped to summary block prose**: Q1 (summary content grounded in spec outcomes via specific cross-references to spec.md / project-plan.md / reviews / tasks index), Q2 (style adherence — folded-block YAML scalar, multi-paragraph prose, no bullet lists), Q3 (internal coherence — cross-reference consistency), Q4 (concrete > exhaustive — grounded specificity per the discovery-framework-v2 reference shape).
- **Quantitative-deliverable cross-checks named explicitly**: 8 routes / 24 frameworks / 24 question corpora / 9 bundle files at the wp-component-editor system path / total sessions ≥ 25 / deviation count 1 with `tasks_with_deviations: [bcf-6-1, bcf-7-1]`. Each is cross-checkable via a single `ls | wc -l` or `rg` against a specific path. Inaccurate counts are findings.

### Documentation: `templates/documentation/standard.md` — ADAPTED (closure-admin shape)

Standard documentation template (not deviation, not review) because bcf-final is a standard implementation task with no expected deviation surface and is not a review task. Closure-specific adaptations:

- **Commit type**: `chore` (administrative bookkeeping, no production code change). Per the base template's commit type selector, `chore` is correct for "internal-only tooling, build-script, or housekeeping changes."
- **current_phase stays at 999**: the spec is already at the closure phase; bcf-final does not advance current_phase further.
- **next_task to null**: bcf-final is the last task in the spec; no further tasks remain. Set `next_task: null` explicitly.
- **Skipped optional steps named explicitly**: Step 3a AVL audit (AVL was closed at Phase 7, re-affirmed at Phase 999; no new evidence at bcf-final), Step 3b deviation meta-counter (empty deviations array), Step 3c not-git-tracked addendum (deliverable is in-repo YAML edits), Step 4 diagram evaluation (no diagrams affected per spec.md Diagram Impact).
- **Two commit-message variants**: a passed-closure variant and a failed-closure variant (the latter for the rare case where YAML edits cannot be made structurally correct across three iterations).
- **No audit_summary block**: this is administrative, not an audit-style task; the optional `audit_summary` field in the documentation-result handoff is null.

## Validations Rationale

`validations: []`

The deliverable is YAML edits to two index files with no automated test coverage. No type-check / lint / test / build applies. The evaluator's markdown-only variant handles structural verification + cross-yaml exclusivity grep + qualitative review of the summary block prose without any mechanical-check phase.

`.context/praxis/config/commands.json` exposes `type-check`, `lint`, `test`, `build`, etc. — none apply to a YAML-only admin task. The empty validations array is correct.

## Prompt Design Choices

### Generator Prompt — Specific Source Grounding

The generator prompt names six source files explicitly (spec.md, project-plan.md, the seven phase reviews, full-spec review, tasks/index.yaml meta block, progress/index.yaml `total_sessions`). This is to prevent the canonical failure mode of summary-block authoring: composing a plausible-sounding summary from the prompt's narrative rather than from the spec's actual outcomes. The grounded shape produces a summary that survives the evaluator's Q1 / Q3 / Q4 cross-checks.

The canonical reference (discovery-framework-v2 entry) is named with a line number (~360+) so the generator can find it by location, not by guess. The discovery-framework-v2 entry's density and shape sets the bar for the brand entry.

### Generator Prompt — Two-Step File Edit Ordering

The prompt is explicit that the completion entry write goes first, the active removal goes second. The rationale: a partial failure at the boundary should leave the spec discoverable in at least one index. If the active removal happened first and then the completion entry write failed, the spec would be invisible in both files until manual recovery; the prescribed order avoids this. (This is defensive; the failure is unlikely on a simple two-step edit, but the ordering carries it for free.)

### Evaluator Prompt — Phase Po Reframed as Cross-Yaml Exclusivity

The standard Phase Po check (scan for project-bound identifiers leaking into portable framework prose) is irrelevant for this task. The cross-yaml exclusivity check (Po1) reframes Phase Po to a closure-time invariant: a spec is either active or completed, never both. The check is a backstop on the generator's S1+S2 verification — if the generator missed either edit, Po1 catches it via the cross-yaml grep.

The standard `wp-component-editor` / `npm run` / `make` / `docker` portability grep is skipped per Po2 with the seventeen-recurrence codified rationale. The deliverable is YAML index admin authored AT this project FOR this project's spec-tracking workflow; no portability promise applies.

### Evaluator Prompt — Quantitative Cross-Checks Named Explicitly

Q1 names the specific quantitative cross-checks for the summary block: counts that can be verified via `ls | wc -l` or `rg` against specific paths. This makes the qualitative review mechanical at the count-checking level — the generator's claim "24 frameworks" can be verified in one `ls` against `.frameworks/brand/templates/frameworks/`. Inaccurate counts are concrete findings, not "the prose feels off."

### Documentation Prompt — Skipped Steps Named Explicitly

Step 3a (AVL audit), Step 3b (deviation counter), Step 3c (not-git-tracked), Step 4 (diagrams) are all skipped at bcf-final. The documentation prompt names each skip explicitly with its rationale rather than silently omitting them. This guards against the failure mode where a documentation step accidentally runs an optional pass it should not (e.g., trying to advance the AVL on a closure-admin task that produces no AVL-bearing evidence).

### Working-Directory Literal Substitution

The literal absolute path `/data/projects/wp-component-editor/` is substituted throughout the generator, evaluator, and documentation prompts (no `{working-directory}` placeholders remain).

## Context Files Chosen

`context: []` for all three pipeline steps. The dynamic context (`lessons: path` + `progress: path` on the generator; `handoffs: from:generator` on the evaluator; `handoffs: all` + `progress: path` on the documentation) provides everything each step needs.

Static context files were considered but not added: the generator's prompt names every source file it should read at runtime (spec.md, project-plan.md, reviews, tasks/index.yaml, progress/index.yaml, completed.yaml for the canonical reference shape, active.yaml for the entry to remove). Adding any of these as a static context file would be redundant — the prompt instructions are sufficient.

## Predecessor Deviations

bcf-final's only predecessor is bcf-review-full (the closure review). bcf-review-full's deviations array is empty (review tasks do not typically deviate; the four-appendix layered pattern is canonical). No predecessor deviations affect bcf-final's structure.

The spec-wide deviation count (`meta.deviation_tracking.current_count: 1` from bcf-7-1's System category minimal-stub) is documented in the spec's task index. bcf-final's documentation step does not increment this count (bcf-final's own deviations array is empty).

## Concerns and Risks

### Summary Block Authoring Quality

The most likely friction surface for bcf-final is composing a summary block that is grounded, specific, and traceable to spec artefacts. The discovery-framework-v2 reference is the calibration target (~50-70 lines of folded prose, naming specific deliverables / lesson IDs / route counts / AVL refinements with rationale). If the generator's summary is shorter or more abstract, the evaluator's Q1 / Q4 checks will surface findings.

The mitigation: the generator prompt names the six source files to ground the summary explicitly. The evaluator's Q1 cross-checks each of the seven content categories. The risk is well-managed.

### Cross-Yaml Edit Atomicity

The two-step file edit (completion entry write + active removal) is not literally atomic — if the orchestrator crashes between the two edits, the spec could appear in both files briefly. The Po1 cross-yaml exclusivity check is the backstop; the evaluator catches any non-mutually-exclusive state. The generator's prompt names the ordering (write first, remove second) so the worst-case partial state has the spec discoverable in completed.yaml even if active.yaml removal failed.

### Path Convention Drift

Older archived entries in `completed.yaml` use the archive path (`.context/praxis/specs/archive/<name>`); the recent discovery-framework-v2 entry uses the in-place path (`.context/praxis/specs/<name>`). The generator must pick the in-place path for brand-creation-framework (recent convention). The prompt names this distinction explicitly: "Do NOT move the spec directory to `.context/praxis/specs/archive/` — recent completions stay in-place." The S3+S4 evaluator checks verify the path is correct AND the directory still exists in-place.

### Iteration Recovery on Three-Iteration Failure

If the YAML edits cannot be made structurally correct across three iterations (extremely unlikely on a simple two-file edit), the failed-closure commit message variant flags the inconsistent state for human intervention. The orchestrator handles failure routing per the standard pipeline; bcf-final's failure mode is well-defined.

## New Template Catalogue Patterns Identified

No new templates proposed. The closure-admin shape is small enough that the existing `generator/general.md` + `evaluator/prompt-markdown-only.md` + `documentation/standard.md` set handles it cleanly. The cross-yaml exclusivity check (Po1) is task-specific; a future template recommendation could generalise it as a "Cross-index exclusivity" sub-check pattern in the markdown-only evaluator template, but the recurrence count is too small (one application at brand-creation-framework close) to justify a template-level codification.

A potential refinement (Section 3 recommendation for the bcf-review-full reviewer) is to add bcf-final as a worked example of the closure-admin shape in `composition-diagram.md`'s evaluator template subsection — it demonstrates the prompt-markdown-only.md variant applied to a non-praxis-infrastructure YAML admin task. This is a documentation refinement, not a new template.
