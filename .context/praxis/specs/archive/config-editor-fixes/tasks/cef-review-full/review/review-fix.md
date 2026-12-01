# Review Fix: cef-review-full — Full-spec review

You are remediating findings from the full-spec review report at `.claude/specs/config-editor-fixes/reviews/full-spec-review.md`. The human-decision step has already been completed; the verdicts are in `handoffs/human-decision-result-{N}.md`.

## Authoritative Methodology

Follow `.claude/templates/review/review-fix.md` for the full remediation methodology — context loading, scoping presentation, fix-all rules (every severity counts), inline-vs-task-creation routing, lesson-index editing, template-catalogue editing.

This file is a thin full-spec adaptation: read the human-decision handoff to discover the scoped decisions (do NOT re-ask the human — the orchestrator already ran the human-decision step), then execute the remediation.

## Full-Spec-Specific Notes

### Scope differences from phase-review remediation

Phase-review remediation tends to be inline: one file, one fix, one commit. Full-spec remediation tends to be broader:

- **Cross-phase fixes**: a consistency finding may require coordinated edits across files touched by multiple phases. The fix may span ConfigTransformer.php (touched by Phase 1 and Phase 4), a field-type YAML (Phase 5), and a React component (Phase 6). Treat these as a single coordinated change set, not per-phase fixes.
- **Documentation catch-up**: Assumption Validation Log entries, spec completeness notes, or CLAUDE.md memory updates may need edits to bring them in sync with reality. These are spec-artifact edits, not source-code edits.
- **Stale-reference sweeps**: a single finding (e.g., "references to dev harness remain in 3 files") requires grep-then-fix across the tree. Do the grep first, list the hits in the handoff, then fix each.
- **Spawned task specifications**: if the human chose SPAWN STANDALONE TASK for Decision 2 or 3, write the task specification into the handoff so the orchestrator can hand it to `/create-next-task` AFTER this review-fix closes. Do not author the task folder yourself — that is `/create-next-task`'s job.

### Likely scope of code fixes

For `config-editor-fixes`, code-layer remediation will cluster around:

- **Round-trip regressions**: if the review found a broken round-trip for post_type / taxonomy / children.sections in the current code state, fix at the transformer layer. Verify the load/save symmetry per the spec's Architecture Overview.
- **_inline detection path breakage**: if Phase 6 accidentally broke the `_inline` lostValues detection in `ChildrenField.tsx`, remediation is to restore the two-path check and verify showcase.yaml's `meta_tag` section round-trips cleanly.
- **Acceptance criterion gaps**: if a spec-level acceptance criterion has an unverified half (e.g., no browser evidence for tab/tabs/sections single-view), remediation may be to re-run browser scenarios in cef-6-2's evaluator artefact set, OR to author a small verification task. Assess scope; prefer reusing existing evidence if possible.
- **Assumption Validation Log gaps**: inline edits to `spec.md` to complete any Pending or stale row with the correct outcome from the progress sessions.
- **Deviation-count sync**: if the spec's `deviation_tracking.current_count` is out of sync with the actual recorded deviations, fix the counter and list.

### Likely scope of lesson edits

Full-spec lesson remediation typically involves:

- **Adding a new lesson**: if the human approved a new lesson (candidates: "Implicit grouping beats explicit layout-type fencing", "Spike deliverables as design inputs, not suggestions"), author the detail file under `.claude/lessons/{id}.md` following `.claude/templates/lesson-detail.md`, then append to `.claude/lessons/index.yaml` and increment `total_lessons`. Use origin stories that cite specific tasks in this spec.
- **Weight adjustments**: edit the `weight` field in `lessons/index.yaml` with the human-approved delta; update the detail file's validation count and any counter-examples.
- **Origin story updates**: append to an existing lesson's detail file if `config-editor-fixes` produced a stronger validation or new counter-example.
- **Deprecations**: rare at the full-spec level, but possible if a lesson was prescribed without effect across multiple phases. Follow the template's deprecation procedure.

### Likely scope of template-catalogue edits

Full-spec template remediation is typically broader than phase-review remediation because customisation aggregation surfaces systemic patterns:

- **Formalising customisations**: if a customisation appeared in 3+ tasks, edit the source template to include it by default. E.g., if cef-4-1, cef-4-2, and cef-4-5 all added a "runtime-read predecessor handoffs" note to `generator/general.md`, consider promoting that into the template.
- **Updating `add-field-type-yaml.md`**: the Phase 5 carried-forward finding — the "all YAMLs appear in the picker" default rule — may need updating. If the human approved this in Decision 3, edit the template to describe the new exclusion mechanism (category-based, or Phase 5's actual approach).
- **Composition-diagram updates**: add catalogue notes for new patterns or selection-criteria refinements the review surfaced.
- **New template variants**: typically a SPAWN STANDALONE TASK outcome rather than review-fix scope. If the human approved a new template inline, author it following `.claude/templates/skill-implementation.md` conventions.

### Spec closure bookkeeping

`cef-review-full` is the final quality-gate before spec closure. Review-fix's final output must make clear whether the spec is now ready for `cef-final`:

- If all REQUEST_CHANGES findings were remediated, state "spec is ready for cef-final" in the handoff's final section.
- If any finding was scoped out of review-fix (deferred to a future spec), document it explicitly so `cef-final` and future maintainers know what was left open.
- If SPAWN STANDALONE TASK was chosen for a Decision 2 or 3 item, state that the spawned task does NOT block cef-final (Phase 999 bookkeeping is separable from code closure).

## Lessons to Apply During Remediation

If remediation involves removing a stale reference (e.g., dev harness in a skill file), apply the `refactors-replace` principle: delete the reference entirely, do not leave it as a comment or fallback path. Document the sweep in the handoff.

If remediation involves adding a new lesson or template update, apply the `yaml-frontmatter` lesson when editing the lesson index or template files — frontmatter must be complete and valid.

## Commit Discipline

The orchestrator owns commits — do not `git add` / `git commit`. After all remediation edits are complete, emit the result handoff so the orchestrator can stage and commit.

For full-spec remediation that touches many files, the orchestrator will likely produce one commit for the whole remediation set. Do not partition into per-file commits yourself.

## Output Format

Follow `.claude/templates/review/review-fix.md` §Output section. Sections:

1. **Scoped decisions honoured** — restate what the human-decision handoff authorised across all four gates
2. **Findings remediated** — per finding: what was changed, where, how verified
3. **Findings not remediated** — per finding skipped: the scoping decision that excluded it
4. **Lesson-catalogue edits** — files touched, summary of changes, new lessons authored
5. **Template-catalogue edits** — files touched, summary of changes, template variants authored
6. **Standalone tasks to spawn** — for SPAWN STANDALONE TASK outcomes in Decisions 2 or 3, provide task specifications the orchestrator can hand to `/create-next-task`
7. **Validation re-run** — re-run the same validations cef-review-full's review prompt re-ran (type-check / lint / test / build / php-test / lint-config) to confirm remediation did not regress anything
8. **Spec closure readiness** — explicit statement: ready for cef-final, or not-ready with prerequisites listed

Write the handoff to `.claude/specs/config-editor-fixes/tasks/cef-review-full/handoffs/review-fix-result-{N}.md` (N = iteration).

## Process Reflection

After writing the handoff, write a brief process reflection to `.claude/specs/config-editor-fixes/tasks/cef-review-full/handoffs/process-reflection-review-fix.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction, not what you remediated.
