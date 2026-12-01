# Task Creation Result — ifm-final

## Task overview

`ifm-final` is the spec-completion task — closure bookkeeping for the `inactive-fields-and-migrations` spec at Phase 999. It is a standard pipeline task (three steps: `generator` → `evaluator` → `documentation`; advisory_template `generator/general.md`; default_model `sonnet`). Two surgical YAML edits performed by the generator: remove the spec's entry from `.context/praxis/specs/active.yaml`, append a new entry to `.context/praxis/specs/completed.yaml` matching the schema of recent completed entries.

`ifm-final` depends on `ifm-review-full`. The sequencing pre-check is load-bearing: if `ifm-review-full` is not passed at dispatch time, the generator halts with an out-of-scope blocker per the `out-of-scope-validation` lesson.

The task models its shape on the `e2e-final` precedent from the `automated-e2e-tests` spec (the most recent comparable closure task). Two key differences from e2e-final: (a) the load-bearing claims are different (three capability claims plus one architectural-anchor lesson, not three test-infrastructure claims); (b) Phase 7.5 is a sub-phase carved out from Phase 7 review, requiring the closure summary to acknowledge it without referencing it as "Phase 9" or "Phase 8" by mistake; (c) the architectural anchor (`section-callsites-must-mirror-reconciliations-recursive-descent`, weight 5) is the spec's epistemic peak and warrants explicit naming in the summary.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/general.md` with surgical-edit framing — two localised YAML edits paralleling the e2e-final precedent: remove from active.yaml, append to completed.yaml. The prompt embeds the target schema by citing the modern-shape precedents (automated-e2e-tests, config-editor-v2, config-editor-fixes, frameworks-and-routes, discovery-framework, premium-architecture-and-section-tools) as the schema source. Sequencing pre-check is explicit; halt on missing predecessor verdict. Predecessor-handoff runtime-read is named: the generator reads ifm-review-full's review-result-1.md and (if review-fix ran) review-fix-result-1.md to align the summary with the spec's final outcome including any spec amendments.

Summary content guidance enumerates three load-bearing claims:
1. **Inactive Fields visibility + control surface + foundation schema**: panel rendering at every applicable level (per-section + top-level fields-based content type), copy + delete actions, top-level lostValues persistence fix, dotted-path migration YAML schema, handle pattern constraint.
2. **Per-page automatic migrations + config-editor migrations UI**: `migrateAfterReconcile` external wrapper, module-level failure buffer, post-mount toast drain, config-editor v2 migrations editor with `usePathOptions` + `PathPickerDropdown` + `ConfigTransformer` round-trip + `ConfigLoader` conflict validation.
3. **Premium mass-migration admin + per-row interactive surface + recursive-descent architectural anchor**: REST endpoints (preview / apply / apply-all), admin page React island, per-row Accept / Delete Value / Manually Edit / Preview, save_post bypass + revision + index refresh write strategy, TS↔PHP runner parity via shared fixture, `section-callsites-must-mirror-reconciliations-recursive-descent` weight-5 lesson authored at Phase 7.5 after manual-test discovery.

Length calibration: 3–4 sentences (matches `automated-e2e-tests` precedent for similar spec-scale; 8 phases + 3 claims + 1 anchor lesson).

Stale-path discipline: confirmatory rg after edits — zero hits in active.yaml; at least 2 hits in completed.yaml (name + path); zero `site/web/app/plugins` hits in new entry's path.

The evaluator prompt adapts `templates/evaluator/prompt.md` as a markdown-only variant (all mechanical checks stripped — task touches only two YAML files). Substitute YAML-parse checks via `python3 -c "import yaml; yaml.safe_load(...)"`. Phase A — Two-Pass Acceptance Audit enabled per the `acceptance-criteria` and `two-pass-acceptance-audit` lessons (the task has 6 acceptance criteria in manifest.yaml; the evaluator reads the generator handoff's Acceptance Reasoning section in Pass 1 then independently re-verifies each criterion against the file system in Pass 2). Qualitative review focuses on schema consistency, summary faithfulness against the three load-bearing claims, summary length calibration, scope-containment, predecessor-handoff coherence, and sequencing pre-check honoured. Phase Po skipped per the markdown-only template's per-section skip rationale (the closure summary is project-bound; a portability grep would flood findings with project identifiers).

The documentation prompt adapts `templates/documentation/standard.md` for spec closure. Records the final session; sets `ifm-final` to passed; leaves `current_phase: 999`; sets `next_task: null`. Step 3a Assumption Validation Log audit is verification-only (the row updates were applied at ifm-review-full; this step's role is to catch any non-final-state rows as a closure-time defensive verification, not to remediate). Step 4 diagram evaluation skipped (empty diagrams array). Commit message follows `[ifm-final]: chore - Close inactive-fields-and-migrations spec` pattern with current_phase / next_task transitions documented; failure variant included for sequencing-pre-check halt.

## Validations rationale

The validations array is `[]` per the task index (closure bookkeeping is YAML-only; no code touched). The evaluator skips Phase 1 mechanical checks and substitutes YAML-parse verification. The canonical validation gates from `commands.json` do not apply to this task.

If the generator's deliverable accidentally touched non-YAML files (a scope-containment violation), the evaluator's Pass 2 criterion 6 catches the drift via `git diff --stat HEAD` and verdicts `fail`.

## Prompt design choices

The generator prompt is optimised for three things:

1. **Sequencing discipline.** The halt-on-unresolved-predecessor pattern from the e2e-final precedent is preserved. If `ifm-review-full` is not passed at dispatch time, the generator halts and reports the missing verdict; closure cannot proceed against an unresolved review. The `out-of-scope-validation` lesson is cited.

2. **Schema fidelity.** The modern-shape precedents are named explicitly (automated-e2e-tests, config-editor-v2, config-editor-fixes, frameworks-and-routes, discovery-framework, premium-architecture-and-section-tools). Path discipline cited (`.context/praxis/specs/<name>` with leading dot — NOT site-relative or archive shape). Completion date populated via runtime `date -I`, not hardcoded.

3. **Summary content guidance.** Three load-bearing claims are named, each with concrete elements that distinguish this spec from sibling-completed entries. The architectural-anchor lesson (`section-callsites-must-mirror-reconciliations-recursive-descent`) is named explicitly so the summary captures the spec's epistemic peak. Length calibration is 3–4 sentences against the recent precedents.

The evaluator prompt is optimised for one thing: catching the failure modes that the e2e-final pattern's checks would catch — date hardcoded, schema drift, summary missing a load-bearing claim, length out-of-calibration, scope-containment violation. The Two-Pass Acceptance Audit makes each verification mechanical rather than contemplative.

The documentation prompt is optimised for closure bookkeeping defensiveness: the Step 3a Assumption Validation Log audit is verification-only with a pre-Phase-999 baseline named explicitly (A1–A7 expected states). If the audit catches a non-final-state row at HEAD, it flags as a Critical post-fix gap and recommends the orchestrator re-run ifm-review-full's review-fix. The defensive verification prevents the silent-omission failure mode where a closure passes with an A-row still in `Pending`.

## Concerns and risks

1. **Date hardcoding.** The generator could hardcode the completion date instead of reading runtime `date -I`. Mitigation: the prompt's Field guidance explicitly cites `date -I` and instructs not to hardcode. The evaluator's Pass 2 criterion 4 catches this via `date -I | rg "^  completed: " completed.yaml | tail -1` comparison.

2. **Summary content drift.** The generator could paraphrase the active.yaml summary rather than reading the spec.md Problem Statement + Architecture Overview + Requirements. Mitigation: the prompt names the three load-bearing claims and the source sections explicitly. The evaluator's Phase B Qualitative Review catches paraphrasing-without-claim-coverage as a Medium finding.

3. **Length calibration drift.** The generator could write a 1-sentence summary (too sparse) or a 7-sentence summary (over-rich). Mitigation: the prompt cites the recent precedents and names 3–4 sentences as the target. The evaluator's Phase B length-calibration check enforces.

4. **Phase 7.5 acknowledgment.** The closure summary should acknowledge the eight-phase shape (including Phase 7.5 as a first-class phase), not the original seven-phase plan. The active.yaml summary uses "Seven-phase feature" — the generator should re-frame as "Eight-phase feature" or similar. Mitigation: the prompt's example shape uses "Eight-phase feature delivering visibility + control...".

5. **Sequencing pre-check missed.** If the generator skips the sequencing pre-check and writes to active.yaml/completed.yaml against an unresolved review, the closure happens with a broken audit trail. Mitigation: the prompt names the pre-check as load-bearing AND the evaluator's Pass 2 criterion 1 independently verifies the predecessor status; if mismatch, verdict is `fail`.

6. **Closure-time A-row drift.** If review-fix did not run and the documentation step's Step 3a audit catches a non-final-state A-row (e.g., A5 still reads "Confirmed" instead of "Refined"), the closure cannot proceed with audit-trail integrity intact. Mitigation: the documentation prompt names the defensive verification and the pre-Phase-999 baseline; if a drift is caught, the documentation step flags for orchestrator re-dispatch of ifm-review-full's review-fix.

7. **completed.yaml schema drift.** If the recent completed entries' shape changes between task-creation time and dispatch time (e.g., a new field is added to the modern shape), the generator's prompt may be stale. Mitigation: the prompt instructs the generator to read the recent entries at runtime and match the shape, not to assume the schema; the evaluator's Phase B schema-consistency check enforces parity at HEAD.

8. **Index-state consistency check.** This is the final task in Phase 999; documentation at close updates `ifm-final` to passed and `next_task` to null. If the orchestrator's main thread ALSO updates these (legacy behaviour from older specs), there's a double-write risk. Mitigation: per the SKILL, only the documentation step writes status — the orchestrator does NOT update status during the generator step.
