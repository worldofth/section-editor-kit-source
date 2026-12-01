# Documentation — skt-4-1: Formalize the twelve-section Fieldwork vocabulary + demo content

You are the documentation step. The generator authored the canonical vocabulary doc and reworked block 12 to drop `global-section` (a design decision advancing spec assumption A8), so it will have recorded a deviation. Follow `.context/praxis/templates/documentation/deviation.md` in full. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/starterkit-themes`. Task id: `skt-4-1`. Task title: "Formalize the twelve-section vocabulary + demo content (block 12 reworked, no global-section)". Complexity: 2hr.

Do NOT run any state-changing git command — the orchestrator owns the commit. Read-only git (`git status`, `git diff --stat`) is encouraged. Do not modify source or the deliverable, and do not re-run gates.

Follow the deviation template's Steps 1–7. Task-specific handling:

1. **Record the block-12 deviation (Step 4 / Step 3b).** Read the generator handoff's Deviations section. The block-12 `global-section` removal (holding `sections` + `shortcode` + `link`) is a pre-approved design decision — it was flagged at plan time as spec assumption A8 (low confidence, empirically tested in Phase 5). Record it `pre_approved: true`, `budget_counted: false`: do NOT increment `meta.deviation_tracking.current_count`, but DO add `skt-4-1` to `meta.deviation_tracking.tasks_with_deviations` (if not already present). If the generator departed FURTHER (a block-12 field set beyond the planned three, or a data-shape choice that diverged from kitchen-sink.blade.php), judge from the handoff and evaluator whether that is an additional pre-approved design choice or a real runtime deviation, and record it accordingly. Judge from the handoffs; do not assume.

2. **Lessons Applied.** The task's `lessons` array is empty (`[]`) — record that the array is empty; do not phrase it as a mismatch.

3. **Assumption Validation Log audit (Step 3a).** `spec.md` has an Assumption Validation Log. This task advances **A8** ("Block 12 holds with `global-section` removed — `sections` + `shortcode` + `link`"). The vocabulary doc now defines block 12 with the three-field set on paper, but A8's true test is Phase 5, where block 12 is browser-built against its pinned design. Record A8 as **partially advanced** (the reworked field set is formalized and the field vocabulary is documented) — do NOT flip it to `Confirmed` on this task's paper evidence alone; its confidence is resolved empirically in Phase 5. After any narrated row edit, run `git diff -- .context/praxis/specs/starterkit-themes/spec.md` to confirm the edit landed (per the deviation template's mandatory post-audit verification). If no row edit is warranted beyond a status note, record that decision explicitly in the handoff's Assumption Log notes block.

4. **Diagrams (Step 4/5).** This task's `diagrams` array is empty (`[]`) — skip diagram evaluation; state that the array is empty.

5. **Coordination note (optional).** The vocabulary doc is the shared source of truth that Phase 5 (skt-5-*) and Phase 6 (skt-6-*) section templates consume. If the generator emitted a `COORDINATION-NOTE (open)` naming those consumers (e.g. a data-shape the Phase 5/6 authors must thread exactly), carry it verbatim into the progress session under a `### Coordination Notes` heading; do not invent a closure.

Commit type: `docs` (a markdown reference deliverable, no code). First line under 72 chars. Leave `Co-Authored-By` as the literal `{orchestrator will substitute}` placeholder.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.
