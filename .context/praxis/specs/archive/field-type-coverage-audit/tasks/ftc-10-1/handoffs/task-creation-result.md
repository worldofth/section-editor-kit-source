# Task Creation Result — ftc-10-1

## Task Overview

- **Task ID**: ftc-10-1
- **Title**: Two-pass audit + update coverage table to final state
- **Phase**: 10 (final substantive phase before review + spec closure)
- **What it accomplishes**: Re-walks the field-type coverage table authored in Phase 1 (ftc-1-1) and partially updated in Phase 7.5 (ftc-7.5-1), confirms every previously-❌ cell is now ✅ or annotated, optionally touches the addition-surface diagram if a new touchpoint emerged, and appends a changelog entry recording the audit closure. The deliverable is markdown-only; no source code, no fixtures, no build profiles changed.

## Template Catalogue Patterns Referenced

- **Base pipeline**: `templates/base/standard-pipeline.yaml` — three-step generator/evaluator/documentation flow.
- **Generator**: `templates/generator/general.md` — adapted with two-pass audit discipline as the prompt's core spine. The project-plan named this template. No more-specific catalogue entry fits (the existing `generator/audit.md` and `generator/audit-procedure-template.md` are for snapshot-mutate-diff-restore audits, not for static-read closure verification).
- **Evaluator**: `templates/evaluator/prompt-markdown-only.md` — the task's `validations` array is `[]` and the deliverable is markdown. Phase Po skipped with documented project-bound rationale. Phase A (Two-Pass Acceptance Audit) runs because `two-pass-acceptance-audit` is prescribed.
- **Documentation**: `templates/documentation/standard.md` — Phase 10 has a tight prescription with minimal generator latitude (the contract is "every ❌ cell closes or carries an annotation"), so `standard` is the right variant. `deviation.md` would only apply if the generator had significant authoring latitude, which it does not.

## How They Were Adapted / Combined / Departed

**Adapted (generator)**: The general template is the structural backbone. Task-specific guidance inlines the two-pass discipline as concrete Steps 2 and 3 (Pass 1 reads the predecessor briefing static-context; Pass 2 runs the recipes from the verification-recipes static-context). The "Boundaries" section is task-specific: NO source code changes, NO in-scope fixes for discovered gaps (a Phase-10 specific constraint from spec.md's Gotchas).

**Adapted (evaluator)**: The markdown-only template is the spine. Phase Po is explicitly skipped with the five-element documented rationale (project-bound diagram; the field-type coverage table names this project's handles, file paths, and WordPress identifiers by design). Phase A is task-tuned: Pass 1 substantiveness checks specifically for the per-cell mapping the generator handoff is expected to produce; Pass 2 verification samples 8–10 cells and runs the corresponding recipe to confirm.

**Adapted (documentation)**: The standard template's Step 3a (Assumption Validation Log Audit) is explicitly walked as a no-op — all 7 assumption rows are already Confirmed from earlier phases. Step 3c (Not-Git-Tracked Deliverable Addendum) is explicitly skipped (the coverage table is git-tracked). The commit-type selector resolves to `docs` (markdown-only deliverable).

**Not departed**: All three prompts are derived from existing catalogue templates. No new pattern is proposed at this task's creation; the existing patterns suffice.

## Validations Rationale

The task's `validations` array is `[]`. Rationale:

- **type-check / lint / test / build**: not applicable — the deliverable is markdown. No TypeScript / PHP / build pipeline interaction.
- **browser**: not applicable — no UI changes.
- **lint-config-field-types**: not applicable — no field-type YAMLs are added or modified.

The empty validations array is consistent with `evaluator/prompt-markdown-only.md`'s use case. The Phase A (Two-Pass Acceptance Audit) replaces the mechanical-check phase as the load-bearing evaluation discipline.

`.context/praxis/config/commands.json` was not consulted for this task because there are no mechanical checks to run.

## Prompt Design Choices

### Why static context files (predecessor-output.md + verification-recipes.md)?

The generator needs predecessor briefings at runtime AND per-touchpoint verification commands. Both could be derived at runtime (by reading every handoff in `.context/praxis/specs/field-type-coverage-audit/tasks/*/handoffs/`), but that consumes generator context budget heavily and re-derives work the create-next-tasks skill already did during context loading.

`predecessor-output.md` materialises the six-task briefing the create-next-tasks skill produced via the research subagent, including verbatim deviation quotes. The generator reads it as Pass-1 input.

`verification-recipes.md` materialises the per-touchpoint commands the generator would otherwise need to derive case-by-case (the FieldType union line range, the FIELD_GROUPS source line, the build-profile group keys, the kitchen-sink `type:` grep pattern, the YAML directory listings). Materialising them up front lets Pass 2 run mechanically rather than reverse-engineering each recipe.

### Why two static context files instead of one?

Pass 1 input (predecessor briefing) and Pass 2 input (verification recipes) serve different audit phases and have different shapes. Keeping them in separate files makes the prompt's reading-order explicit: Step 2 reads predecessor-output.md, Step 3 reads verification-recipes.md. A combined file would conflate the two inputs and weaken the discipline.

### Why is the prompt optimised for two-pass discipline?

The prescribed lesson (`two-pass-acceptance-audit`) is the load-bearing one. The lesson's failure mode is "plausible-sounding handoff prose that does not match what the file actually contains" — the canonical example from far-3-1 and far-4-1 in frameworks-and-routes. The prompt's Step 2 vs Step 3 separation, combined with the evaluator's Phase A Pass 1 vs Pass 2, encodes the two-pass shape end-to-end.

### Why the explicit "do not fix discovered gaps in scope" boundary?

Spec.md's Phase 10 Gotchas explicitly say: "This phase is NOT a place to do new implementation work. If Pass 2 surfaces a missing migration or a malformed YAML, raise as a deviation requiring a back-to-Phase-N retry, not an in-Phase-10 fix." This conflicts with the project's `test-failures-never-out-of-scope` discipline (weight 5) — which says "the change needed to get this to work is always in scope". The conflict is resolved by the spec's local Phase 10 framing: the test the audit is closing is the coverage table itself, not a downstream test suite, so the "fix in scope" discipline does not extend to fixing the source code Phase 5/6/7/8 was meant to land. The prompt names this explicitly under Step 3 and the Boundaries section.

## Concerns and Risks

- **Risk 1 — Predecessor handoff drift.** The predecessor briefing (predecessor-output.md) is a snapshot at task-creation time. If a predecessor task is iterated or re-run between task creation and task execution, the briefing could go stale. Mitigation: the static context names the predecessor task IDs explicitly, and the generator is instructed in Step 3 to run the verification recipes against the actual files at runtime (Pass 2 is the freshness guard).

- **Risk 2 — Coverage table row drift.** If the `FieldType` union has grown or shrunk between task creation and task execution, the table's 43-row contract drifts. Mitigation: the generator's Step 2 reading list includes `src/types/index.ts`; the evaluator's Phase P explicitly counts table rows against the union member count. A drift surfaces as a Phase P finding.

- **Risk 3 — The addition-surface diagram touch could escalate.** The spec authorises a "targeted touchpoint patch" only. A generator that interprets this as license to rewrite the diagram is out of scope. Mitigation: Step 6 of the generator prompt explicitly says "do not rewrite the diagram; only patch the specific stale or missing element"; the documentation step's Step 4 will flag the diagram as `outdated` if it spots a stale reference, which surfaces as a follow-on issue rather than allowing in-scope creep.

- **Risk 4 — Intentional ❌ cells could be silently flipped to ✅.** A generator that mis-reads the four system fields (auto-uuid, migration-path, section-picker, tab) and tries to "close" their cells by flipping to ✅ would violate the spec's design intent. Mitigation: Step 4 of the generator prompt explicitly names these four handles and instructs the generator to retain their ❌ with inline annotations. The evaluator's Phase A Pass 2 spot-check includes confirming each of the four carries an annotation.

- **Risk 5 — Thin validation coverage.** With `validations: []`, the verification surface is entirely Phase A. A boilerplate Phase A handoff that the evaluator does not catch could pass-through a defective closure. Mitigation: the evaluator prompt's Phase A explicitly lists the substantiveness checks (per-cell mapping, all six predecessors cited, Pass 2 commands cited) — a boilerplate handoff would fail multiple of these. The evaluator's Pass 2 spot-check (8–10 cells) is the independent re-read.

## Catalogue Pattern Observations

This task does NOT propose a new catalogue pattern. The combination of `generator/general.md` + `evaluator/prompt-markdown-only.md` + `documentation/standard.md` is the established pattern for markdown-only audit-closure tasks. The two-pass discipline is encoded in the prescribed lesson and operationalised by `evaluator/prompt-markdown-only.md`'s conditional Phase A.

If a future spec runs a similar closure phase (re-walk a Phase-1 baseline table; confirm later phases closed the ❌ cells), the same three-template combination should apply with task-specific adaptations. This is not yet a recurrence worth a catalogue entry (one instance), but if a second spec exhibits the same shape, the create-next-tasks skill could surface "audit-closure" as a generator-template proposal.
