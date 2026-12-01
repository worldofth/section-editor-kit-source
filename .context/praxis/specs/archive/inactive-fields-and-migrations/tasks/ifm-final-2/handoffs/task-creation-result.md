# Task Creation Result — ifm-final-2

## Task overview

`ifm-final-2` is the spec **re-completion** task — re-closure bookkeeping for the `inactive-fields-and-migrations` spec at Phase 999 after the post-original-ifm-final reopen for Phases 7.6 and 7.7. It is a standard pipeline task (three steps: `generator` → `evaluator` → `documentation`; advisory_template `generator/general.md`; default_model `sonnet`).

Three localised YAML edits performed by the generator:

1. Remove the spec's entry from `.context/praxis/specs/active.yaml` (the **reopened** entry with the multi-paragraph `reopen_reason` covering Phases 7.6 and 7.7).
2. Remove the resolved NOTE comment at the end of `.context/praxis/specs/completed.yaml` (currently at lines ~198–201, flagging the reopen state).
3. Append a new modern-shape entry to `.context/praxis/specs/completed.yaml` matching the recent precedents.

`ifm-final-2` depends on `ifm-7.7-review` — **not** on `ifm-review-full`. This is the load-bearing distinction from the original `ifm-final` precedent: the full-spec review was run once at the original closure time and is not re-dispatched for the reopened phases. The post-reopen Phases 7.6 and 7.7 are reviewed by their own phase-reviews (`ifm-7.6-review`, `ifm-7.7-review`), and `ifm-7.7-review`'s Recommendation is the authoritative signal that the closing implementation phase landed cleanly.

The sequencing pre-check is load-bearing: if `ifm-7.7-review` is not passed at dispatch time, the generator halts with an out-of-scope blocker per the `out-of-scope-validation` lesson. Additionally, if the completed.yaml NOTE comment has already been removed (likely a prior partial-success attempt), the generator halts rather than re-appending — re-appending a new entry on top of a possibly-already-present entry is the silent-double-write failure mode.

The task models its shape on the `ifm-final` precedent from the original closure attempt. Three key differences from `ifm-final`:

- (a) Dependency changed from `ifm-review-full` to `ifm-7.7-review`.
- (b) An additional edit (NOTE comment removal in completed.yaml) is in scope to clean up the placeholder marker the original `ifm-final` left when the spec was reopened.
- (c) Summary content guidance extends the three load-bearing claims with the post-reopen Phase 7.6/7.7 carve-outs folded in (cross-shape × cross-runner e2e coverage matrix; mass-migration preview layout parity fix; UI parity content-type handle dropdown generalisation; content-type mass-migration preview zero-results fix). Length calibration moves from 3–4 sentences (ifm-final) to 4–5 sentences (ifm-final-2) to accommodate the carve-outs.

## Template catalogue patterns referenced

The generator prompt adapts `templates/generator/general.md` with surgical-edit framing — three localised YAML edits paralleling the `ifm-final` precedent extended for the post-reopen shape. The prompt embeds the target schema by citing the modern-shape precedents (config-editor-v2, frameworks-and-routes, discovery-framework, premium-architecture-and-section-tools, automated-e2e-tests, audit-route, manual-worktrees-and-parallel-mode-removal) as the schema source. Sequencing pre-check is explicit; halt on missing predecessor verdict OR pre-existing NOTE removal (the prior partial-success failure mode). Predecessor-handoff runtime-read is named: the generator reads `ifm-7.7-review`'s review-result-1.md, human-decision-result-1.md, and review-fix-result-1.md handoffs at runtime to align the summary with the spec's final state including the Phase 7.7 M1/L1/L2 review-fix integration. The original full-spec review (`reviews/full-spec-review.md`) is also read at runtime to align the eight-original-phases framing.

Summary content guidance enumerates three load-bearing claims (unchanged from `ifm-final`'s guidance) plus two post-reopen carve-outs:

1. **Inactive Fields visibility + control surface + foundation schema**: panel rendering at every applicable level (per-section + top-level fields-based content type), copy + delete actions, top-level lostValues persistence fix, dotted-path migration YAML schema, handle pattern constraint.
2. **Per-page automatic migrations + config-editor migrations UI**: `migrateAfterReconcile` external wrapper, module-level failure buffer, post-mount toast drain, config-editor v2 migrations editor with `usePathOptions` + `PathPickerDropdown` + `ConfigTransformer` round-trip + `ConfigLoader` conflict validation.
3. **Premium mass-migration admin + per-row interactive surface + recursive-descent architectural anchor**: REST endpoints (preview / apply / apply-all), admin page React island, per-row Accept / Delete Value / Manually Edit / Preview, save_post bypass + revision + index refresh write strategy, TS↔PHP runner parity via shared fixture, `section-callsites-must-mirror-reconciliations-recursive-descent` weight-5 lesson authored at Phase 7.5 after manual-test discovery.

Plus the two post-reopen carve-outs to fold in concisely (one or two clauses in the summary's fourth or fifth sentence):

- **Phase 7.6** — cross-shape × cross-runner e2e coverage matrix (top-level post-type via mass-migration REST; section-level via React reconcile; content-type-field-inside-tab dual-runner; missing-source-field silent-skip; orphaned-section-instance preview enumeration); mass-migration preview popup live-preview layout parity regression fix.
- **Phase 7.7** — UI parity content-type handle dropdown generalisation (SectionHandleSelect → ScopeHandleSelect props-driven); content-type mass-migration preview zero-results gap closed via post-enumeration fix; InactiveFieldsPanel accordion border-b-0 regression documented as no-op at HEAD.

Length calibration: 4–5 sentences (matches `automated-e2e-tests` and `manual-worktrees-and-parallel-mode-removal` precedents for similar spec-scale; ten implementation phases + 3 claims + 1 anchor lesson + 2 post-reopen carve-outs).

Stale-path discipline: confirmatory rg after edits — zero hits in active.yaml; zero hits for the NOTE marker text in completed.yaml; exactly one `^- name: inactive-fields-and-migrations` hit in completed.yaml; zero `site/web/app/plugins` hits in new entry's path. YAML parse verification via python yaml.safe_load on both files.

The evaluator prompt adapts `templates/evaluator/prompt-markdown-only.md` (the markdown-only variant — all mechanical checks stripped since the task touches only two YAML files). Substitute YAML-parse checks via `python3 -c "import yaml; yaml.safe_load(...)"`. Phase A — Two-Pass Acceptance Audit enabled per the `acceptance-criteria` and `two-pass-acceptance-audit` lessons (the task has 7 acceptance criteria in manifest.yaml — one more than ifm-final to cover the NOTE comment removal; the evaluator reads the generator handoff's Acceptance Reasoning section in Pass 1 then independently re-verifies each criterion against the file system in Pass 2). Qualitative review focuses on schema consistency, summary faithfulness against the three load-bearing claims plus the two carve-outs, summary length calibration, scope-containment, predecessor-handoff coherence (both ifm-7.7-review AND the original full-spec-review), and sequencing pre-check honoured. Phase Po skipped per the markdown-only template's per-section skip rationale (the re-closure summary is project-bound; a portability grep would flood findings with project identifiers).

The documentation prompt adapts `templates/documentation/standard.md` for spec re-closure. Records the final session of the reopened spec; sets `ifm-final-2` to passed; leaves `current_phase: 999`; sets `next_task: null`. Step 3a Assumption Validation Log audit is **skipped entirely** (distinct from `ifm-final`'s verification-only audit) — the A1–A7 audit was completed once at `ifm-review-full`'s documentation step before the spec was reopened, and re-auditing post-reopen is out of scope (audit-trail-immutability). Step 4 diagram evaluation skipped (empty diagrams array). Commit message follows `[ifm-final-2]: chore - Re-close inactive-fields-and-migrations spec` pattern with current_phase / next_task transitions documented; failure variant includes the new "NOTE already removed" halt path.

## Validations rationale

The validations array is `[]` per the task index (re-closure bookkeeping is YAML-only; no code touched). The evaluator skips Phase 1 mechanical checks and substitutes YAML-parse verification. The canonical validation gates from `commands.json` do not apply to this task.

If the generator's deliverable accidentally touched non-YAML files (a scope-containment violation), the evaluator's Pass 2 criterion 7 catches the drift via `git diff --stat HEAD` and verdicts `fail`.

## Prompt design choices

The generator prompt is optimised for four things:

1. **Sequencing discipline (extended).** The halt-on-unresolved-predecessor pattern from the `ifm-final` precedent is preserved AND extended with a third halt case: if the completed.yaml NOTE comment has already been removed at task start, halt rather than re-appending. This catches the silent-double-write failure mode where a prior partial-success attempt of `ifm-final-2` may have already appended an entry (without removing the NOTE) or already removed the NOTE (without appending an entry). The `out-of-scope-validation` lesson is cited.

2. **Schema fidelity.** The modern-shape precedents are named explicitly (config-editor-v2, frameworks-and-routes, discovery-framework, premium-architecture-and-section-tools, automated-e2e-tests, audit-route, manual-worktrees-and-parallel-mode-removal). Path discipline cited (`.context/praxis/specs/<name>` with leading dot — NOT site-relative or archive shape). Completion date populated via runtime `date -I`, not hardcoded.

3. **Summary content guidance (extended).** Three load-bearing claims are named (unchanged from `ifm-final`) with the architectural-anchor lesson explicitly cited. Plus the two post-reopen carve-outs are named with concrete elements (cross-shape e2e coverage matrix; preview layout parity fix; SectionHandleSelect→ScopeHandleSelect generalisation; content-type preview zero-results fix). Length calibration is 4–5 sentences against the recent precedents (extended from `ifm-final`'s 3–4 sentence target to accommodate the carve-outs).

4. **NOTE comment removal coordination.** The prompt explicitly directs the generator to perform the NOTE removal BEFORE the append (Edit 2 before Edit 3) so the final file ends with the new entry and a trailing newline, not a stale NOTE. The post-edit stale-path discipline verifies the NOTE marker text is gone via rg.

The evaluator prompt is optimised for one thing: catching the failure modes that the `ifm-final` pattern's checks would catch plus the new failure mode introduced by the NOTE removal step — date hardcoded, schema drift, summary missing a load-bearing claim OR a Phase 7.6/7.7 carve-out, length out-of-calibration, scope-containment violation, NOTE comment still present in completed.yaml post-edit. The Two-Pass Acceptance Audit makes each verification mechanical rather than contemplative; the seventh criterion (NOTE removed) extends the audit beyond the `ifm-final` shape.

The documentation prompt is optimised for second-closure framing: the session prose explicitly notes this is the second (and final) closure of the reopened spec, distinguishing it from the first closure via `ifm-final`. Step 3a is skipped entirely (not verification-only as in `ifm-final`) because the A1–A7 audit was completed at the original closure time and re-auditing post-reopen is out of scope.

## Concerns and risks

1. **Date hardcoding.** The generator could hardcode the completion date instead of reading runtime `date -I`. Mitigation: the prompt's Field guidance explicitly cites `date -I` and instructs not to hardcode. The evaluator's Pass 2 criterion 5 catches this via `date -I | rg "^  completed: " completed.yaml | tail -1` comparison.

2. **Summary content drift.** The generator could paraphrase the active.yaml summary verbatim rather than reading the spec.md Problem Statement + Architecture Overview + Requirements AND the Phase 7.7 review report. Mitigation: the prompt names the three load-bearing claims, the two post-reopen carve-outs, and the source sections explicitly. The evaluator's Phase B Qualitative Review catches paraphrasing-without-claim-coverage and carve-out-omission as Medium findings.

3. **Length calibration drift.** The generator could write a 1–3 sentence summary (too sparse — drops a claim or both carve-outs) or a 7+ sentence summary (over-rich). Mitigation: the prompt cites the recent precedents and names 4–5 sentences as the target. The evaluator's Phase B length-calibration check enforces.

4. **Phase 7.6/7.7 acknowledgment.** The re-closure summary must acknowledge the ten-phase shape (the original eight phases 1, 2, 3, 4, 5, 6, 7, 7.5 PLUS the two reopened phases 7.6 and 7.7 as first-class) and fold in the post-reopen carve-outs. Mitigation: the prompt names the carve-outs explicitly and provides an example shape that includes them.

5. **Sequencing pre-check missed.** If the generator skips the sequencing pre-check and writes to active.yaml/completed.yaml against an unresolved ifm-7.7-review or a missing NOTE marker, the re-closure happens with a broken audit trail (or worse, a double-write). Mitigation: the prompt names the pre-check as load-bearing AND the evaluator's Pass 2 criterion 1 independently verifies the predecessor status; if mismatch, verdict is `fail`.

6. **NOTE comment double-handling.** A prior partial-success attempt of `ifm-final-2` may have already removed the NOTE without appending the new entry, or appended the new entry without removing the NOTE. Mitigation: the sequencing pre-check halts on missing NOTE marker at task start; the post-edit stale-path discipline catches the inverse case (NOTE still present after edits).

7. **completed.yaml schema drift between task-creation and dispatch.** If the recent completed entries' shape changes between task-creation time and dispatch time (e.g., a new field is added to the modern shape), the generator's prompt may be stale. Mitigation: the prompt instructs the generator to read the recent entries at runtime and match the shape, not to assume the schema; the evaluator's Phase B schema-consistency check enforces parity at HEAD.

8. **Original full-spec review staleness.** The original `reviews/full-spec-review.md` was authored before Phases 7.6 and 7.7 existed. The Phase 7.7 carve-outs may have surfaced findings that materially change the architectural framing of the spec (e.g., the content-type preview gap closure may have promoted a new lesson). Mitigation: the prompt directs reading BOTH the original full-spec review (authoritative for the eight original phases) AND the Phase 7.7 review (authoritative for the carve-outs), and the evaluator's Phase B predecessor-handoff coherence check verifies alignment with both.

9. **Index-state consistency check.** This is the final task in Phase 999; documentation at close updates `ifm-final-2` to passed and `next_task` to null. If the orchestrator's main thread ALSO updates these (legacy behaviour from older specs), there's a double-write risk. Mitigation: per the SKILL, only the documentation step writes status — the orchestrator does NOT update status during the generator step.

10. **No fresh full-spec review for reopened phases.** A reader of `completed.yaml` post-re-closure may wonder why the eight-phase original spec gained two extra phases without a fresh full-spec review. Mitigation: the spec's `tasks/index.yaml` carries the audit trail (Phase 7.6 has ifm-7.6-review; Phase 7.7 has ifm-7.7-review; both passed), and the human-decision-result-1.md handoff at ifm-7.7-review records the user's explicit "there is no more deferring, this is the end of the spec essentially" framing — i.e., the user accepted re-closure without re-dispatching the full-spec review. The decision is auditable via the handoff chain even though it's not reflected in a new full-spec review document.
