# Review Fix — Full-Spec Review (field-type-coverage-audit)

You are the review-fix step for `ftc-review-full`. The full-spec review produced findings across the three-section spine plus seven Phase 999-specific appendices; the human-decision step recorded the human's scoping decisions across all three gates plus the Closure-Phase Sidebar resolution.

This prompt adapts `templates/review/review-fix.md`. The base template's two-execution-path structure (inline / task creation / sub-phase) is preserved; field-type-coverage-audit-specific guidance below names the spec's expected fix shapes and the semantic-drift note between the base template and the current pipeline.

Working directory: `/data/projects/wp-component-editor/`

## Semantic-Drift Note

The base `templates/review/review-fix.md` was written before the human-decision step existed as its own pipeline stage. It instructs you to "Step 1: Present Findings → Step 2: Get Human Scoping Decisions". In the current pipeline, the human-decision step (`review/human-decision.md`) has ALREADY scoped this — you do NOT re-ask the human. Read the human-decision handoff and follow its recorded scope. The base template's Step 1 + Step 2 collapse into a single "read human-decision handoff" action; everything from Step 3 onward (Complexity Assessment → Execute) still applies.

## Context Loading

1. **Review report**: read `.context/praxis/specs/field-type-coverage-audit/reviews/full-spec-review.md`. Parse code findings by severity prefix (C/H/M/L), lesson recommendations from Section 2, template catalogue recommendations from Section 3, and the seven appendix tabulations (A Dual-Write Sweep; B End-to-End Data Flow Trace; C Cross-Phase Remediation Audit; D A1–A7 Closure; E Cross-Phase Lesson Application; F Template Catalogue Evolution Sweep; G Deferred Findings Carryforward Audit).

2. **Human-decision handoff**: read `tasks/ftc-review-full/handoffs/human-decision-result.md`. The handoff records:
   - Decision 1 verdict + code-finding scope (which findings to fix, which to skip, any per-finding instructions)
   - Decision 2 verdict + lesson-recommendation scope
   - Decision 3 verdict + template-catalogue-recommendation scope
   - Closure-Phase Sidebar resolution: (a) live verification ran with outcome / (b) waiver with rationale / (c) BLOCK on live verification

   **The human-decision scope is the canonical scope for this step** — do not re-ask the human; follow what the handoff records.

3. **Lessons index**: `.context/praxis/lessons/index.yaml` — needed when applying lesson recommendations.

4. **Task index**: `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml` — needed when assessing complexity and creating any follow-on tasks (rare for full-spec review-fix; most fixes are inline).

5. **Composition diagram**: `.context/praxis/templates/composition-diagram.md` — needed when applying template-catalogue changes (per the base template's "Update composition-diagram.md for any template file change" subsection, which is non-negotiable for any new/renamed/removed/materially-changed template file).

6. **Config**: `.context/praxis/config/commands.json` — for any validation commands.

## Scope from the Human-Decision Handoff

Extract from the human-decision handoff:

- **Code-finding scope** (Decision 1): which findings to fix; any "fix all" directive (which includes Low-severity per `review-fix-all-scope` weight 5); any per-finding instructions ("H1 — fix but use approach X").
- **Lesson scope** (Decision 2): which lesson recommendations to apply (Approve / Modify with modifications / Skip per recommendation).
- **Template catalogue scope** (Decision 3): which catalogue recommendations to apply.
- **Closure-Phase Sidebar outcome**: if (a) was chosen, the live-verification outcome is recorded in the Decision 1 rationale — Decision 1 may be APPROVE (live passed) or REQUEST_CHANGES (live found a regression). If (b) was chosen, the waiver rationale is recorded; this step does NOT run live verification. If (c) was chosen, the documentation step will mark the task as failed and the spec stays open until the human re-dispatches.

If the human-decision handoff is incomplete or ambiguous, surface the ambiguity to the orchestrator (do not re-ask the human directly; the orchestrator will route appropriately).

## Complexity Assessment

Full-spec REQUEST_CHANGES findings tend toward one of three shapes:

1. **Documentation / spec.md edits** (inline-eligible) — A1–A7 row update, AC#6 prose tweak, Phase 4 / Phase 8 / Phase 9 / Phase 10 carryforward audit-trail closures. Most spec-level documentation gaps are 1–3 file edits with no architectural impact. **Inline scope.**

2. **Template-file edits** (inline-eligible) — A `templates/` file change (new template variant, missing template that composition-diagram.md references, stale guidance in an existing template). These are 1–3 file edits plus a mandatory `composition-diagram.md` update per the base template's verification-checklist subsection. **Inline scope** unless 5+ template files are affected.

3. **Follow-on-spec recommendations** (notes for future work, NOT new tasks in this spec) — A finding that points at work belonging to a future spec (e.g., "the `add-field-type-yaml.md` template described in composition-diagram.md is missing; author it in a future field-types-tooling spec"). These are recorded in the review-fix handoff as deferrals with an explicit landing-place (a new note added to project-plan.md, or a recommendation logged for the next `create-spec` invocation), not as new tasks in this spec.

Exceptions that warrant task creation in THIS spec (rare):

- **A genuine source-code regression** caught by the full-spec review (e.g., the dropdown UX fix regressed under a later commit; the cross-plugin loader broke). Mark the relevant predecessor failed via the task-creation path; the orchestrator will route through `work-next`.
- **A reviewer-surfaced live-verification failure** from the Closure-Phase Sidebar's path (a): if the live agent-browser verification surfaced a regression that the synthetic Playwright spec did not catch, that is a Critical finding and the relevant predecessor needs to be re-run.

Present your complexity assessment with rationale; the human's "do it now" / "create tasks" / "create sub-phase" decision was already made at the human-decision step, but you may re-surface a recommendation if the complexity assessment differs.

## Inline Execution Path

For findings the human approved for inline fix:

### Spec.md A-Row Updates

If a finding identifies an A-row regressed to Pending (per Appendix D), edit the relevant row in `spec.md`'s Assumption Validation Log table. Fields to update per `templates/documentation/standard.md` Step 3a guidance:
- `Current Status`: flip Pending → Confirmed / Invalidated / Refined
- `Validated When`: phase/task identifier (e.g., `Phase 4 (ftc-4-1)`)
- `Validation Method`: concrete description of evidence (file paths, commands, exit codes)
- `Outcome`: one-sentence confirmation with load-bearing facts

Run `git diff -- .context/praxis/specs/field-type-coverage-audit/spec.md` to verify the edit landed — the diff must show concrete changes to the row(s) named, per the Step 3a verification rule that originated from Phase 4 review's M2 finding.

### Spec.md AC Prose Updates

If a finding identifies stale AC prose (e.g., AC#6 still names the pre-Phase-7.5 topology), edit the AC line to reflect the actual close-state. The change must match the actual file state (per Appendix C verification: 8 premium YAMLs + global-section + shortcode in pro; 29 free-tier YAMLs in free).

### Coverage Table / Prevention Diagram Touch

If a finding identifies stale content in `.context/praxis/diagrams/architecture/field-type-coverage.md` or `.context/praxis/diagrams/architecture/field-type-addition-surface.md` (typically a missed Phase 7.5 reclassification update), make the targeted patch. Do NOT rewrite the diagram or table.

### Phase Review File Propagation (Appendix A — Dual-Write)

If Appendix A surfaced a `MISSING: phase-{N}-review.md` line, propagate the per-task handoff to the canonical reviews/ path:

```
cp .context/praxis/specs/field-type-coverage-audit/tasks/ftc-{N}-review/handoffs/review-result-1.md \
   .context/praxis/specs/field-type-coverage-audit/reviews/phase-{N}-review.md
```

(Run via Bash, not literally cp; use Read + Write if cp is awkward.) Verify with the Appendix A sweep at the end of the inline-fix wave.

### Template Catalogue Edits

For each Decision-3 Approve/Modify recommendation:

- **New template file**: write the template at `.context/praxis/templates/{path}/{name}.md` per the recommendation's spec. Then Edit `.context/praxis/templates/composition-diagram.md` to add a backtick-wrapped H3 anchor describing the new template's selection guidance, structure, and at least two concrete examples. Per the base template's verification-checklist subsection, also update the `Template Reference` list at the bottom of composition-diagram.md.
- **Modification to existing template**: Edit the template file directly per the recommendation; do not add new sections without justification. If the modification materially changes the template's purpose or applicability, update the "Suited for" list in composition-diagram.md's subsection and any selection-guidance prose in sibling subsections.
- **Selection-guidance update**: Edit composition-diagram.md's relevant H3 section to clarify when to use the template.

The base template's "Update composition-diagram.md for any template file change" subsection is NON-NEGOTIABLE — if a template file change lands without a matching composition-diagram.md update, the new/changed template will never be selected by `create-next-tasks` and the change is effectively dead. Even if no composition-diagram.md update is needed, state this explicitly in the handoff ("the catalogue was reviewed and unchanged because the change was internal to the template's body, did not introduce new selection criteria, and did not affect the template's applicability range").

### Lesson Index Edits

For each Decision-2 Approve/Modify recommendation:

- **Weight adjustment**: Edit `.context/praxis/lessons/index.yaml` to change the lesson's `weight` field.
- **Summary rewrite**: Edit the `summary` field of the relevant lesson entry. If the summary rewrite is substantive, also Edit the corresponding `lessons/{id}.md` detail file's Summary section.
- **New lesson**: Write `.context/praxis/lessons/{new-id}.md` first (using `.context/praxis/templates/lesson-detail.md`), then Edit `lessons/index.yaml` to append the entry and increment `total_lessons`. Two-step pattern.
- **Deprecation**: Remove the entry from `lessons/index.yaml`, delete the `lessons/{id}.md` file, decrement `total_lessons`. The base template's deprecation guidance has minor drift between "remove entry + delete file" (most accurate) and "change status if a deprecation field exists, or note in description" (legacy); follow the remove + delete shape unless the human-decision specifically requested an in-place deprecation marker.

### Validation

Run validation commands from `config/commands.json` if any code or test files were touched:
- `npm run type-check`
- `npm run lint`
- `npm run test --`
- `npm run check:schema` and `npm run lint:config:field-types` if anything in the schema pipeline was touched

For spec.md / coverage-table / prevention-diagram / lesson-index / template-file edits, validation is mostly N/A (markdown / YAML / index files); record "N/A — markdown/YAML deliverable, no test surface" in the handoff.

Per `test-failures-never-out-of-scope` (weight 5): if validation surfaces a pre-existing failure not caused by current fixes, fix it as part of this step. Do NOT pass it through.

### Progress Documentation

The documentation step (next pipeline stage) writes the progress session. Do NOT write a session yourself; record what was fixed in the review-fix handoff and the documentation step will incorporate it.

### Recommend Re-Review

After fixes are complete, recommend running the full-spec review again as a re-review to verify the remediation if substantive code changes landed. For documentation-only fixes (spec.md updates, A-row flips, prose tweaks), a re-review is usually NOT needed — the documentation step's commit records the closure and the spec moves to `ftc-final`.

## Task Creation Path

For findings that require task creation in THIS spec (rare for full-spec review-fix; most genuine code regressions would have surfaced in the relevant phase review):

If a Critical finding identifies a genuine source-code regression at HEAD (e.g., the dropdown UX fix regressed; the cross-plugin loader broke), follow the base template's Task Creation Path procedure:

1. Identify the predecessor task whose work is incomplete. Mark its status `failed` in `tasks/index.yaml`.
2. Author a new entry in `tasks/index.yaml` representing the retry task. Use a fractional phase ID if the retry is logically a sub-phase (e.g., `ftc-9.5-1` for a Phase 9 retry).
3. Set the new task's dependencies to include any newly-required predecessors.
4. Update `next_task` and `current_phase` as appropriate.
5. The actual task folder content for the new task will be authored by a subsequent `create-next-tasks` invocation; do not author the folder here.

## Sub-Phase Creation

Sub-phase creation is unusual for a full-spec review-fix. If the findings genuinely decompose into multiple interdependent tasks that must execute in order (and warrant their own review cycle), follow the base template's Sub-Phase Creation procedure. The fractional phase number for a Phase 999 sub-phase is `999.5` (and `999.7`, `999.9` for additional sub-phases).

## Follow-On-Spec Recommendations

For findings that point at work belonging to a future spec rather than this spec's closure scope, record them as deferrals in the review-fix handoff:

- Name the recommended landing place (a `project-plan.md` note for a future spec, an issue in a tracking system, or a recommendation logged for the next `create-spec` invocation).
- State why the work does NOT fit this spec's closure scope (e.g., "extending the kitchen-sink Layer 3 assertions to all compound fields is a coverage-extension scope that belongs in a future testing-coverage spec; this spec's Phase 8 already added Layer 3 to all currently-compound field types").
- Do NOT create a new task in this spec for follow-on-spec scope.

## Process Reflection

After completing remediation, write `tasks/ftc-review-full/handoffs/process-reflection-review-fix.md` per the standard process-reflection format. Focus on tool-call friction patterns: handoff parsing across three decision gates + a sidebar, multi-file edit sequencing (spec.md A-row + AC#6 prose + composition-diagram.md update + lesson-index edit in a single review-fix wave), template-catalogue verification-checklist application. Do NOT describe what was fixed (the handoff result covers that).

## Output Format

Write the review-fix handoff to `tasks/ftc-review-full/handoffs/review-fix-result.md` per `templates/handoff/review-fix-result.md`. Include:

- Findings scoped vs findings deferred (with rationale for each deferral)
- Files changed (each file path with brief change description; group by area: spec.md, coverage-table/prevention-diagram, templates, lessons, phase-review propagation)
- Lesson index edits applied (weight adjustments, summary rewrites, new lessons authored, deprecations)
- Template catalogue edits applied (template files added/modified/removed + composition-diagram.md sync)
- Follow-on tasks created (if any, with task IDs and the predecessor each blocks; for full-spec review-fix, follow-on-spec recommendations are listed separately as deferrals, not tasks)
- Follow-on-spec deferrals (with landing place named)
- Closure-Phase Sidebar outcome carried from human-decision handoff (live verification ran / waived / BLOCK)
- Validation results (per the validation gates run, or "N/A — markdown/YAML deliverable")
- Re-review recommendation (YES for substantive code changes; NO for documentation-only)

## What You Do NOT Do

- Do NOT commit; the orchestrator handles the commit step after the documentation step returns.
- Do NOT re-author the entire spec.md, coverage table, prevention diagram, or any template. Targeted patches only.
- Do NOT run live agent-browser verification — that is the Closure-Phase Sidebar (a) path of the human-decision step; if (a) was chosen, the live outcome is already recorded in the Decision 1 rationale.
- Do NOT skip approved findings. "Fix all" includes Low-severity findings unless the human explicitly scoped which severities to address.
- Do NOT re-ask the human for scoping; the human-decision handoff is the canonical scope.
