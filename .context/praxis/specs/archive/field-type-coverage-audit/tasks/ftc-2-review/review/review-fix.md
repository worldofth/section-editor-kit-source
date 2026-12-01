# Review Fix — ftc-2-review: Phase 2 review (Prevention Diagram + Template Update)

This step runs only when the human-decision step chose `REQUEST_CHANGES` (or specified non-default actions for Decision 2 or Decision 3). When the human chose `APPROVE` or `BLOCK`, the orchestrator skips this step. The orchestrator passes the human-decision handoff (`tasks/ftc-2-review/handoffs/human-decision-result.md`) to you at dispatch time — read it first to understand the scoped remediation, then proceed without re-asking the human.

This template adapts `.context/praxis/templates/review/review-fix.md` with minimal customisation; the base template is already generic enough for markdown-edit remediation. Phase 2-specific guidance below names the two scoped surfaces.

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix Bash commands with `cd /data/projects/wp-component-editor/ &&`.

## Search-Tool Discipline

`grep` aliased to `rp`. Never invoke `grep`/`grep -E`. Use the Grep tool or `rg`. For literal-brace matches, `rg -F`.

## Phase 2 Scoped Surfaces

Phase 2 has two narrow surfaces remediation can touch:

1. **`.context/praxis/diagrams/architecture/field-type-addition-surface.md`** — the ftc-2-1 deliverable. Touch this when a Code Finding names a diagram-content issue (missing identifier, missing load-bearing rule, missing H2 section, frontmatter shape drift, conditional branches not rendered as forks in the mermaid chart).

2. **`.context/praxis/templates/generator/react-component.md`** — the ftc-2-2 edit target. Touch this when a Code Finding names a template-edit issue (dangling pointer, summary fidelity, KEEP region accidentally removed). The KEEP regions are non-negotiable; if a finding requires re-doing the Edit, preserve all four KEEP regions (wrapper-component-bridging, type-check-lint-test, feature-flag-constants, component-file-export-hygiene).

Other surfaces touchable by review-fix during Phase 2:

- **`spec.md`** — if Assumption Validation Log audit surfaced an unchanged row that should have been touched (none expected for Phase 2; the diagram is a preventive artefact, not an assumption test).
- **`.context/praxis/lessons/`** — if Decision 2's approved actions include new lessons, weight adjustments, or summary rewrites, edit the relevant lesson detail files + `lessons/index.yaml`.
- **`.context/praxis/templates/`** — if Decision 3's approved actions include template catalogue edits (e.g., proposing a new evaluator variant), edit the relevant template files + `templates/composition-diagram.md`.

## Context Loading

Follow the base template's context loading procedure (review report, lessons index, task index, commands config), and additionally:

1. Read the human-decision handoff at `tasks/ftc-2-review/handoffs/human-decision-result.md`. This is the AUTHORITATIVE scope — do NOT re-ask the human. The handoff records:
   - Decision 1: code findings to fix (and which severities)
   - Decision 2: lesson actions to apply
   - Decision 3: template catalogue actions to apply
   - Routing notes

2. Read the review report at `.context/praxis/specs/field-type-coverage-audit/reviews/phase-2-review.md` (or `phase-2-re-review.md`) in full. Cross-reference each finding ID against the human's scoped remediation list.

3. Read both Phase 2 deliverables if any code findings are scoped for fix.

## How to Work

Follow the base template's "How to Work" sections (Step 1 Present, Step 2 Scope, Step 3 Complexity, Step 4 Execute, Step 5 Validate, Step 6 Commit), with these Phase 2-specific overrides:

- **Step 1 (Present)**: SKIP. The human-decision handoff has already recorded the scope. Move directly to Step 2.

- **Step 2 (Scope)**: read from the human-decision handoff, not from re-asking the human. If the handoff is missing or unparseable, stop and flag — do not re-derive the scope by re-reading the review report alone.

- **Step 3 (Complexity)**: most Phase 2 remediations are **inline** (the surfaces are two markdown files; a typical finding affects one or two regions of one file). Task creation is warranted only if the human's scope expands to a redesign of the diagram or the template — neither is likely. Sub-phase creation is not warranted for markdown remediation.

- **Step 4 (Execute)**: apply targeted Edits. If you edit the diagram and the edit touches identifiers, the `cross-source-schema-parity` discipline applies — confirm the edited identifiers still match their canonical sources via `rg -F` after each Edit. If you edit react-component.md, confirm the four KEEP regions survive via `rg -F` after each Edit.

- **Step 5 (Validate)**: the task's validations are `[]`. Run the same `rg -F` audits the review's Appendix A used to confirm the remediation closed the findings:
  - For diagram edits: re-run the cross-source-parity grep against the edited identifiers; re-grep for the two load-bearing rules; re-count H2 sections.
  - For react-component.md edits: re-run the KEEP-regions grep; re-confirm the pointer path resolves; re-confirm summary fidelity.

- **Step 6 (Commit)**: commit the remediation as one or more wave commits in the canonical `[review-fix] Phase 2: <scope summary>` format. The documentation step (next pipeline stage) handles the session and task-status updates.

## Lesson and Template Catalogue Applications

If Decision 2 approved lesson actions:

- New lessons: write the detail file at `.context/praxis/lessons/<id>.md` first, then Edit `.context/praxis/lessons/index.yaml` to append the entry and increment `total_lessons`. Two-step pattern.
- Weight adjustments: Edit the entry's `weight` field in `index.yaml`. Do not over-promote (max +1 per phase).
- Summary rewrites: Edit the `summary` field in `index.yaml` AND the H1 description in the detail file.

If Decision 3 approved template catalogue actions:

- New template files: write the file under `.context/praxis/templates/<kind>/<name>.md` first, then Edit `templates/composition-diagram.md` to add the catalogue H3 entry. Use the backtick-wrapped path convention (`### `kind/name.md``).
- Modifications: Edit the template's prose. State the change in a "Recent updates" preamble at the top of the catalogue entry if the modification materially changes the template's scope.

## Boundaries

You do not modify source code outside the named surfaces. You do not run validation commands (the task's `validations` array is empty). You do not edit task-folder handoffs from prior pipeline steps (read-only). You do not skip findings the human scoped for fix.

## Output Format

Write the handoff to `tasks/ftc-2-review/handoffs/review-fix-result.md` using `.context/praxis/templates/handoff/review-fix-result.md`. Include:

- Findings applied (per finding ID, with file paths and edit summaries)
- Findings deferred (per finding ID, with rationale)
- Lesson actions applied
- Template catalogue actions applied
- Validation results (the `rg -F` audits that confirm the remediation)
- Wave commits made (per commit, with hash and one-line message)
- Any follow-on tasks suggested for later phases

## On Retry

If a previous review-fix attempt landed but the re-review surfaced new findings, the previous attempt's edits are already on disk and committed. Read the previous review-fix handoff to understand what was applied; read the re-review's Previous Findings Verification table to understand what was RESOLVED vs UNRESOLVED vs REGRESSED. Scope this retry to the UNRESOLVED and REGRESSED items only; do not re-do RESOLVED items.
