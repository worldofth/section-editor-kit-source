# Code Review: config-editor-fixes - Phase 3: Round-trip audit

## Summary

Phase 3 produced a single deliverable: `.claude/specs/config-editor-fixes/findings.md`, a round-trip audit of `showcase.yaml` saved through the live WordPress config editor. The audit catalogues 4 Data Loss findings, 2 Shape Drift findings, 4 grouped Cosmetic categories, and 5 Out-of-scope observations. No source code was modified — the only file in the cef-3-1 commit beyond findings.md and the standard task-folder bookkeeping artifacts is the progress index. The fixture (`site/web/app/themes/sage/resources/views/blocks/showcase.yaml`) was restored to HEAD cleanly.

This review is a meta-audit of the audit. The review verifies that (a) scope was contained — no silent fixes — (b) findings are categorised correctly, (c) transformer citations are plausible, (d) the document is sharp enough for `/create-tasks` to generate Phase 4 fix tasks, and (e) the prescribed `out-of-scope-validation` lesson was actually applied in behaviour, not just claimed.

The audit document is sound. Categorisation is correct on every finding I cross-checked. Save-direction findings cite save-path functions; load-direction findings cite load-path functions; every cited line range matches what is in `ConfigTransformer.php` today. The Cosmetic section uses the prescribed grouped-bullet shape (4 categories with counts) rather than per-line bullets. The Out-of-scope observations section is present and contains 5 neutral catalogue entries. Phase 4 has enough specificity in DL-1 through DL-4 and SD-1/SD-2 to scope individual fix tasks.

## Document Overview

`findings.md` is 172 lines, single-file, structured as: Summary → Method → Data Loss (4 findings) → Shape Drift (2 findings) → Cosmetic (4 grouped observations) → Out-of-scope observations (5 entries). The Method section names the actual admin URL used and the diff-capture mechanism (`git diff` to a tempfile). Each Data Loss and Shape Drift finding follows a consistent shape: pre-save line numbers, Before/After snippets, root cause analysis, and a "Suspected transformer location" line that names the function and line range. The document tone is neutral throughout — no remediation advice, no "this drift was corrected by ..." statements. Counts in the Summary match counts in the body.

## Validation Results

Not applicable — phase produced a document, not code. The `validations` array on cef-3-review is empty by design. No `npm run type-check`, `npm run lint`, `npm run test`, `npm run build`, or `make test` was executed.

## What's Good

- **Scope discipline held under temptation.** The generator identified a concrete missing artifact (`hidden.yaml` does not exist in `configs/field-types/`) and a fixable bug in `repeater.yaml` (`sections: []` causing reconciliation to discard nested fields). Either could have been "quickly fixed while I'm here". Neither was. Both are catalogued and surfaced as findings instead. This is exactly the behaviour `out-of-scope-validation` prescribes, applied without prompting.
- **Citations are accurate and direction-consistent.** I spot-checked every cited line range against `ConfigTransformer.php`. DL-1's children save-path citation (lines 620–625) lands on the exact `array_filter(array_map(...))` block that drops sections to nulls. DL-2's storage-key mismatch is real — `children.yaml` line 106 declares `handle: multiple` while transformer line 614 reads `$values['childrenMultiple']`. SD-1's select-options ordering trace (lines 357–365) lands on the `setBoolOpt('multiple') → setStringOpt('display') → setBoolOpt('searchable') → 'options'` sequence that fixes the output order regardless of source.
- **Fixture restoration verified.** Generator handoff explicitly recorded `git diff site/web/app/themes/sage/resources/views/blocks/showcase.yaml` as empty post-restore. Evaluator independently re-ran the diff and confirmed empty. This is the load-bearing check for an audit that mutates a tracked fixture mid-flight.
- **Comment loss correctly placed under Cosmetic.** The prompt's `phase-review.md` calibration explicitly flags "comment loss listed under Data Loss" as a Medium miscategorisation. The generator placed comment loss in Cosmetic with a clear note that YAML serialisers do not preserve comments. Correct.
- **`_id` stripping correctly placed under Cosmetic with the right justification.** The note "_id keys are editor-internal and must not round-trip to disk" prevents this from being flagged as a Phase-4 task.
- **Out-of-scope observation #3 explicitly confirms Phase 1's fix held.** The audit caught no `post_type` regression, and observation #3 records that the `relatedPost` field's `post_type: [posts, pages]` survived round-trip. This is exactly the calibration the review prompt asked for: if `post_type` had drifted, that would be a High finding because Phase 1 is supposed to have fixed it. It did not drift; the observation banks the verification.

---

## Section 1: Code Findings

Findings concern the quality of `findings.md` itself, not source code. Severity follows the standard Critical/High/Medium/Low scale, calibrated per the cef-3-review prompt.

### Critical (C)

None. Scope containment is clean. `git show 4e9529e7` confirms only `findings.md`, the task folder's own handoff artifacts (generator-result, evaluator-result, documentation-result, three process reflections, screenshots/, handoffs index), the progress index + session-007.md, and the tasks index were modified. No source files (`ConfigTransformer.php`, `showcase.yaml`, `configs/field-types/*.yaml`, `src/`, `includes/`) appear in the commit. The `out-of-scope-validation` lesson was held with code evidence.

### High (H)

None. No `post_type` drift surfaced (Phase 1's fix is intact, confirmed by Out-of-scope observation #3). Findings are specific enough — every Data Loss finding names the dropped key, the pre-save line numbers, and the suspected transformer location. `/create-tasks` can scope a fix task per finding without further audit.

### Medium (M)

**M1: SD-2 mixes "consequence of DL-4" with "independent serialiser issue" without resolving which one Phase 4 should fix.**

The SD-2 finding (`fields: {  }` vs `[]`) explicitly notes "this drift is a direct consequence of DL-4. If DL-4 is fixed, the nested fields will be serialised correctly and `{  }` will not appear." It then notes a separate edge case: "if a repeater with genuinely zero nested fields is saved (valid edge case), the serialiser will still emit `{  }`."

These are two different problems with two different fix locations. The first dissolves when DL-4 is fixed (no work needed in Phase 4 beyond DL-4). The second is a Symfony YAML serialisation behaviour for empty PHP arrays that needs an explicit choice (emit `[]`, omit the key, or guard at the call site). When `/create-tasks` runs, it may either (a) generate a single task that conflates both, or (b) generate two tasks where one is a no-op once DL-4 is fixed.

**Suggested fix in `findings.md`**: split SD-2 into "SD-2a: empty `fields` mapping is a consequence of DL-4 (no Phase 4 task required if DL-4 is fixed)" and "SD-2b: serialiser emits `{  }` for genuinely-empty arrays (Phase 4 must decide between empty sequence, key omission, or guard)". Severity Medium because the conflation is recoverable by an attentive task author but invites a wasted task otherwise.

### Low (L)

**L1: Method section omits the pre-save `git stash` step the project plan prescribed.**

`project-plan.md` Phase 3 step 1 lists `git stash` to clear any uncommitted changes before snapshotting. The Method section in findings.md jumps directly to "Pre-save snapshot: `/tmp/showcase-pre.yaml`" without recording whether the working tree was clean at audit start. This is informational only — the post-audit `git status` from the evaluator confirmed the audit did not pollute the tree — but the audit narrative is incomplete without the cleanliness assertion.

**Suggested fix in `findings.md`**: add a single sentence to Method: "Pre-audit working tree was clean (no uncommitted changes to showcase.yaml or transformer source)." Severity Low because the absence does not affect Phase 4 planning.

**L2: DL-3 root-cause analysis blends two distinct causes without weighting them.**

DL-3 (`sectionId` hidden field) attributes the loss to two causes: "Primary cause is the missing `hidden.yaml` field-type config. Secondary cause: no `case 'hidden'` in `buildTypeOptionsForConfig`." For Phase 4 task scoping, the relationship matters: creating `hidden.yaml` may be sufficient on its own (form controls would then bind `label`, `handle`, `description`), or it may need to be paired with a transformer case. The current analysis does not say which.

**Suggested fix in `findings.md`**: add a "Phase 4 implication" sentence to DL-3: "If `hidden.yaml` is created with the standard label/handle/description form controls, the secondary cause may resolve without transformer changes — verify during Phase 4 fix." Severity Low because the task author can reason this out from the analysis already provided.

### Process Observations

#### Common Friction Points

- **Subagent file-write restriction blocked the legitimate single-file deliverable.** Generator's `process-reflection-generator.md` records the Write tool was rejected with "Subagents should return findings as text, not write report files." The generator fell back to Bash heredoc (`cat >`). This wasted one round and is structurally wrong for this task — the deliverable IS a written file, not text-to-be-relayed. The constraint exists to prevent subagents from creating spurious findings/summary files, but a task explicitly designed to produce one named markdown file should be allowed to use Write.
- **Field-types directory path discovery loop.** Generator had to Glob for `**/hidden.yaml` (no result) then Glob for `**/*.yaml` under the plugin to locate `configs/field-types/`. The audit-procedure.md and prompt did not include the field-types directory path even though the generator was told to cite field-type YAMLs. One-line fix.
- **Evaluator reported zero friction.** `process-reflection-evaluator.md` lists no `tool_friction` entries. `git status` was sufficient on its own to verify scope containment. This is a positive signal for the Phase 3 scope-check shape — `git status` + `git diff` of the mutating fixture is a complete check for this task type.

#### Effective Patterns

- **Browser session ran cleanly.** Generator's clean_runs records "Browser login + save flow: open, snapshot, fill credentials via @ref, submit, navigate to editor URL, snapshot confirming editor loaded, click Save Config via @ref — all first-attempt successes with no retries." The agent-browser snapshot-then-@ref pattern from the user's MEMORY.md held under audit conditions. No need for a condensed browser playbook in cef-3-1's prompt.
- **Targeted transformer reads via line offsets.** Generator read ConfigTransformer.php in four targeted chunks using `Read` with offset+limit instead of full-file reads. No re-reads needed. This is the right pattern for large source files.
- **Two-step progress index pattern (Write session-007.md first, then Edit index.yaml) executed correctly.** Documentation step's reflection records this as a clean run.

#### Prompt Improvement Recommendations

- **Add field-types directory path to `audit-procedure.md`.** Insert "Field-type YAML configs live at `site/web/app/plugins/wp-component-editor/configs/field-types/`" as a one-line reference in the audit procedure's Step 4 (categorisation guidance). Cited evidence: generator-reflection friction entry, count 1.
- **Consider an "audit task" exception to the subagent Write restriction, or document the heredoc workaround.** The Write tool restriction should not apply to tasks whose declared deliverable is a single named markdown file. If the restriction cannot be relaxed, the audit-procedure.md should explicitly say "use `cat > file <<EOF` to write findings.md; the Write tool may be blocked in subagent context." Cited evidence: generator-reflection friction entry, count 1.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**cef-3-1 prescribed: `out-of-scope-validation` (weight 4, category process)**

- **What was prescribed**: The single most important behavioural constraint for this audit — out-of-scope blockers FAIL the test, no "pass with caveat", do not fix things mid-audit.
- **What was self-reported**: Session-007's `### Lessons Applied` describes specifically how the lesson influenced behaviour: "The temptation to create `hidden.yaml` or patch `repeater.yaml` was declined. All findings were recorded with suspected transformer locations and root-cause analyses. Out-of-scope observations (observations 1–5 in `## Out-of-scope observations`) document context without acting on it — they are deferred for human decision per the validation spec." Generator handoff repeats this with concrete examples.
- **What the evidence shows**: `git show 4e9529e7` confirms only `findings.md` and pipeline artifacts were modified — no source code touched. The Out-of-scope observations section in findings.md exists and contains 5 neutral catalogue entries (none of them remediation-flavoured). Two specific temptations the generator noted (creating `hidden.yaml`, patching `sections: []` in `repeater.yaml`) were not acted on; both are recorded as Phase-4 work in DL-3 and DL-4 instead.

**Verdict**: Lesson held with strong code evidence. This is the cleanest single-task application of `out-of-scope-validation` I can find in this spec's history — the temptations were named and refused.

### Suggested Actions

- **No new lessons surfaced from this phase.** The patterns observed (audit discipline, citation accuracy, scope containment) are already covered by `out-of-scope-validation` and `acceptance-criteria`.
- **No weight adjustments suggested.** `out-of-scope-validation` is at weight 4 (core) which is appropriate. The lesson would benefit from the cef-3-1 case being added as a positive worked example to its detail file (`.claude/lessons/out-of-scope-validation.md`), but that is a documentation enhancement, not a weight change.

**Optional enhancement (not a requested action)**: `.claude/lessons/out-of-scope-validation.md` currently has a 2026-04-10 reinforcement note about evaluator diff-checking when a test mutates a file. A second worked example could be added: "2026-04-16 (cef-3-1): the lesson's positive shape — generator identified two fixable issues during a no-fix audit (`hidden.yaml` missing, `repeater.yaml sections: []` causing reconciliation drop) and catalogued both rather than fixing either. The temptation was named in the generator handoff and refused. This is the model behaviour."

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**cef-3-1 — task-creation-result.md compared to outcome:**

- **Prompt effectiveness**: The framing landed cleanly. The generator stayed in auditor mode throughout — the findings.md tone is neutral categorisation, not remediation advice. The Predecessor Output framing about cef-2-2 removing the dev harness landed correctly: the Method section cites the theme path (`site/web/app/themes/sage/resources/views/blocks/showcase.yaml`) and the admin URL `?path=showcase.yaml` rather than any dev-harness URL.
- **Prompt issues**: One traceable friction — the field-types directory path was not in the prompt or audit-procedure.md, costing the generator a Glob discovery loop. Otherwise no prompt-traceable struggles.
- **Template catalogue usage**: `templates/generator/general.md` was the right starting template, adapted with 7 customisations. The customisations addressed real gaps for an audit task (auditor framing, embedded `out-of-scope-validation`, scope-containment evaluator phase). The audit-procedure.md separation worked — the documentation reflection records no friction reading both files and the generator reflection does not flag heavy cross-referencing as a problem.
- **Validations accuracy**: The empty validations array was the right call. No code changed; no mechanical checks were meaningful. The scope-containment check in evaluator Phase 3 functioned as the substitute and caught what it needed to.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| cef-3-1 | templates/base/standard-pipeline.yaml | 7 customisations | Generator reframed as auditor; evaluator stripped of mechanical+browser phases and replaced with scope-containment + structural check; documentation step used standard.md verbatim |

### Pattern Observations

- **Customisation candidates**: cef-3-1's 7 customisations to `general.md` for a document-producing audit task — this is a recurring shape across specs (audit, spike, integration notes, design docs all produce markdown deliverables under code-task templates). A dedicated `templates/generator/audit.md` or `templates/generator/document.md` template variant could absorb 4–5 of cef-3-1's customisations into the template body (auditor framing, no-fix discipline section, "deliverable is a markdown file" language). Evidence: cef-3-1 needed 7 customisations; cef-5-1 (planned) is also a markdown notes deliverable per the project plan; cef-3-1's audit-procedure.md separation pattern would generalise. Priority: Medium.
- **Context removal candidates**: None observed — every context file referenced in cef-3-1's manifest was used.
- **Optional step candidates**: None — all three pipeline steps (generator, evaluator, documentation) ran and produced useful output for this task.
- **Handoff format candidates**: None — every handoff was readable and downstream-usable. The two-step progress index pattern (Write session file then Edit index) is correctly documented.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: new file `templates/generator/audit.md` (or `templates/generator/document.md`)
- **Change**: Create a generator template variant for tasks whose deliverable is a single named markdown document — audits, spikes, integration notes, design docs. The template should embed: (a) "deliverable is a markdown file" framing, (b) explicit no-fix discipline language for audits, (c) a slot for the task-specific procedure, (d) the standard "Files changed" handoff section. This would absorb 4–5 of cef-3-1's 7 customisations into the template body.
- **Evidence**: cef-3-1 required 7 customisations to `general.md` to reshape it as an audit. Phase 5's planned cef-5-1 spike is also a markdown notes deliverable with similar shape requirements. Across the broader history, audit/spike/notes tasks recur every 2–4 specs.
- **Rationale**: A document-producing task is a distinct task shape. Forcing it through `general.md` works but requires repeated customisation. A dedicated template makes the shape explicit and reduces customisation count.

**Recommendation 2** (priority: medium)
- **Template**: `.claude/specs/config-editor-fixes/tasks/cef-3-1/generator/audit-procedure.md` (the static context file pattern) — promote into the catalogue if other audit tasks exist
- **Change**: If the new audit template variant is created, also extract the audit-procedure.md shape (snapshot pre-save, browser save, diff, categorise, restore fixture) into `templates/generator/audit-procedure-template.md` so future audit tasks can copy + customise the procedure rather than authoring from scratch. Add the field-types directory path (`site/web/app/plugins/wp-component-editor/configs/field-types/`) and any other repository-specific paths a fresh agent would otherwise have to discover.
- **Evidence**: cef-3-1's procedure file was reusable; the generator's only friction was a missing directory path that should have been in the procedure.
- **Rationale**: The audit shape recurs; the procedure shape is generic enough to template; missing repository-specific paths cost discovery loops.

**Recommendation 3** (priority: low)
- **Template**: `templates/evaluator/prompt.md` — Phase 3 (qualitative review) section
- **Change**: Add a brief "scope-containment check" sub-section that documents the `git status` + `git diff <fixture>` pattern as a first-class evaluator capability for audit and spike tasks. Currently this pattern is reinvented in cef-3-1's customised evaluator prompt; lifting it into the base template would let future audit tasks reference rather than redefine it.
- **Evidence**: cef-3-1's evaluator prompt invented a Phase 3 scope-containment check from scratch. The check worked cleanly (zero friction in evaluator reflection). This pattern is reusable.
- **Rationale**: Low priority because the pattern is short and inventing it per-audit is not expensive. Worth noting but not urgent.

---

## Recommendation: APPROVE

The Phase 3 audit document is sound. Scope was contained with code evidence — the `out-of-scope-validation` lesson held under genuine temptation. Citations are accurate and direction-consistent. Categorisation is correct on every finding. The Cosmetic section uses the prescribed grouped-bullet shape. Phase 4 has enough specificity in DL-1 through DL-4 and SD-1/SD-2 to scope individual fix tasks via `/create-tasks`.

The two Medium and two Low findings are document-quality improvements to `findings.md` itself, not blockers:
- **M1** (SD-2 conflates two issues) — splittable into SD-2a/SD-2b before Phase 4 task creation, takes ~5 minutes
- **L1** (Method section omits working-tree cleanliness assertion) — one-sentence addition
- **L2** (DL-3 root-cause analysis does not weight the two causes) — one-sentence addition to DL-3
- **L1+L2 combined** — does not block Phase 4 because the task author can reason through them; the suggestions improve the document but the document is already actionable

The human decision is whether to: (a) APPROVE as-is and let `/create-tasks` work from the current findings.md (acceptable — the conflation in SD-2 may produce one slightly redundant task that resolves to a no-op), or (b) request a quick `findings.md` edit cycle to apply M1 + L1 + L2 before `/create-tasks` runs (cleaner Phase 4 task list, ~15 minutes of edit work).

I recommend **APPROVE** with the M1/L1/L2 fixes folded into a brief findings.md edit either before `/create-tasks` (preferred) or as part of Phase 4's first task. These are not severe enough to gate Phase 4 progression. The audit successfully accomplished its single objective: turning an intuition about transformer drift into a concrete, scoped, actionable document.
