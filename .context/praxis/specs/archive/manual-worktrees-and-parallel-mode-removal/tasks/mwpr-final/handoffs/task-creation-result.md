# Task Creation Result — mwpr-final

## Task overview

`mwpr-final` is the spec's **closing task** — a two-file YAML edit that removes the `manual-worktrees-and-parallel-mode-removal` entry from `.context/praxis/specs/active.yaml` and appends a completed entry to `.context/praxis/specs/completed.yaml`. It depends on `mwpr-review-full` passing; once `mwpr-final` passes, `next_task` becomes `null` and the spec is fully closed.

The task accomplishes the operational closure of the spec: moving its registry entry from the active list to the completed archive, with a summary that captures the five-phase demolition + reshape arc for future audit. No source code is touched; the deliverable is YAML-only audit-trail content.

The task uses a standard pipeline (`generator` → `evaluator` → `documentation`), not a review pipeline. The generator authors the two YAML edits; the evaluator verifies structural correctness and pattern-parity against the canonical `audit-route` precedent; the documentation step records the closure session, sets `next_task: null`, and crafts the closing commit message.

## Template catalogue patterns referenced

### generator/prompt.md adapts templates/generator/general.md

`general.md` is the default backbone for implementation tasks; it fits this task because the work is a two-file YAML edit with concrete inline `old_string` / `new_string` shapes. The prompt inlines:

- The literal `old_string` for the active.yaml entry block (the 4-line entry, verbatim from the file at task-authoring time, with explicit instructions to adapt if the file has been edited since).
- The literal `new_string` for the completed.yaml append, including the leading blank line for spacing, the 2-space indentation, the `>-` folded-block style for `summary`, and a full summary capturing all five phases and the deviation-budget retrospective.

Adaptation choices:

- The prompt embeds a Predecessor Output section naming `mwpr-review-full`'s documentation result handoff as required reading. This is non-standard for `general.md` (which usually doesn't have predecessors of this specific shape), but the closure task has a load-bearing dependency on the predecessor's verdict — refusing to run if `mwpr-review-full` failed or has unresolved BLOCK / REQUEST_CHANGES findings prevents premature spec closure. The orchestrator's dependency-satisfaction check should catch this before dispatch, but the prompt makes the discipline explicit as defence-in-depth.
- The summary string is named in the prompt as load-bearing — the generator should produce it verbatim, not paraphrase, because paraphrase would weaken the completed.yaml's auditability against the spec's stated goals. The prompt allows adaptation only if the file's state has drifted (e.g., the `old_string` for active.yaml differs from the prompt's verbatim), and records that adaptation in the handoff's Deviations section.
- The `config-file-edit.md` variant was considered but not selected. It would fit if the edits required more discipline (a JSONC-vs-JSON nuance, a bare-glob convention check). The YAML edits here are mechanically simple — the file is already valid YAML, and the new entry follows a well-established precedent. `general.md` with inlined literal shapes is the cheaper fit; the variant's discipline is not needed for this surface.

### evaluator/prompt.md adapts templates/evaluator/prompt-markdown-only.md

The markdown-only variant fits because the deliverable is YAML only — no source code, no tests, no build. The `validations` array is `[]`.

Adaptation choices:

- **Phases run**: S (Structural) verifies both YAML files reach their intended state via `rg` greps for `^- name: manual-worktrees-and-parallel-mode-removal`. P (Pattern-Parity) confirms the new completed.yaml entry matches the `audit-route` precedent's indentation, field order, and folded-block style. Q (Qualitative) reads both files end-to-end to confirm no other entries were corrupted by the edit.
- **Phase Po skipped with documented rationale**: completed.yaml and active.yaml are project-local audit-trail content holding this project's spec inventory. Running the standard portability grep would surface dozens of expected hits for project-bound identifiers (spec names, paths, completed dates). The exemption claim is recorded in the evaluator prompt's `## Phase Po — Skipped` section per the variant's contract.
- **Phases C, A, R skipped**: no prescribing lessons (`spec-assumption-verification`, `acceptance-criteria`, `two-pass-acceptance-audit`) are in the task's `lessons` array. No `reality_test: true` flag is set. The skips are silent (no rationale section needed) because the conditions are recorded in the task manifest.
- **Verdict rules**: standard 3-iteration ladder — pass / iterate / fail. The Pattern-Parity check against `audit-route` is the strongest discriminator; a failure here is virtually always a 1-line indentation or field-order fix that completes in iteration 2.

### documentation/prompt.md adapts templates/documentation/standard.md

`standard.md` is used (NOT `deviation.md`, NOT `review.md`):

- `deviation.md` would be appropriate if the generator had significant latitude to diverge from the prompt — but this task's generator prompt prescribes verbatim shapes for both edits, with adaptation explicitly scoped to the case where the file's current state diverges from the prompt's `old_string`. That's a narrow adaptation surface, not the broad exploratory latitude that warrants the deviation variant.
- `review.md` would be appropriate if this were a review task — it isn't. The pipeline is standard (generator/evaluator/documentation), not review (review/human-decision/review-fix/documentation).

Adaptation choices:

- **`next_task: null`**: the documentation prompt names this concretely as the success-path expectation. After `mwpr-final` passes, no tasks remain in the spec; `null` is the canonical signal to the orchestrator that the spec is closed.
- **`current_phase`** stays at 999 (or advances to 999 if the prior value was lower). No further phases exist.
- **Commit message** captures the spec closure event with a body referencing the active.yaml deletion + completed.yaml append, plus `mwpr-review-full`'s closing verdict (passed through from the generator's `Predecessor verification result` field). Per the Phase 5 audit-trail discipline carried through from mwpr-review-full, the commit message is the canonical record for the closure event.
- **Lessons Applied section omitted**: task's `lessons` array is `[]`, so per the standard template's convention, the section is omitted entirely rather than included as "none".

## Validations rationale

The task's `validations` array is `[]`. The deliverable is YAML only — no TypeScript to type-check, no source files to lint, no tests to run, no build to produce. None of the `validation.*` keys in `commands.json` apply.

The evaluator handles structural verification via the `prompt-markdown-only.md` variant's S / P / Q phases, which are first-class for markdown / YAML deliverables. The empty `validations` array is correct: the task touches no source code surface, and adding (for example) `type-check` would surface the project's general type-check status — which is in-scope for the surrounding spec but not for this specific task. The Phase 4 / Phase 5 precedent uses `validations: []` for the same reason; mwpr-final follows suit.

## Prompt design choices

The generator prompt is optimised for **mechanical correctness of two well-specified YAML edits**. Four observations drove the design:

1. **Verbatim `old_string` and `new_string` shapes are load-bearing.** The deliverable's audit-trail value depends on the summary being faithful to the spec's stated goals. Paraphrase weakens auditability. Inlining the verbatim shapes (and instructing the generator to adapt only if the file has drifted) preserves fidelity while allowing graceful recovery if the file changed between prompt authoring and execution.

2. **Predecessor verification is explicit.** The closure task has a load-bearing dependency on `mwpr-review-full`'s verdict. The orchestrator's dependency-satisfaction check should catch a failed predecessor before dispatch, but the prompt makes the discipline explicit — reading the predecessor's documentation result handoff and refusing to run on `status: failed` or unresolved BLOCK / REQUEST_CHANGES findings. This is defence-in-depth, not redundancy: a misconfigured dependency check could silently let mwpr-final run on a failed predecessor and close the spec prematurely.

3. **Adaptation discipline is captured in the Deviations section.** If the generator has to adapt the `old_string` (e.g., active.yaml was edited since prompt authoring), the deviation is recorded in the handoff. The evaluator reads this in Phase Q to verify the adaptation's rationale is sound. This pattern is standard for `general.md`-shaped tasks; the prompt makes it explicit.

4. **Scope containment is explicit.** The prompt names two files and explicitly forbids touching any other file (including `tasks/index.yaml`, the progress index, and any handoff). The evaluator's Phase S3 `git status` check enforces this mechanically. Without this discipline, the generator could "helpfully" update `tasks/index.yaml` or write a progress entry — both of which are the documentation step's responsibility, and any such drift would corrupt the audit trail.

The evaluator prompt is optimised for **fast pattern-parity verification against the `audit-route` precedent**. Three observations:

1. **Pattern-parity is the strongest discriminator.** A misindented field or wrong-shape `summary` block is the most likely failure mode for this task. Phase P's structural diff against `audit-route` catches it on iteration 1 with high reliability.

2. **Phase Po skip rationale is canonical for project-local audit-trail content.** The variant's `## Phase Po — Skipped` section is the contract — running the standard grep against completed.yaml would surface dozens of expected project-bound hits. The skip rationale follows the canonical five-point shape (deliverable / framing / expected hits / trade-off / exemption claim) per `prompt-markdown-only.md`'s requirement.

3. **`git status` scope-containment check is load-bearing.** The S3 check rejects any drift beyond the two target files. This is the mechanical enforcement of the generator prompt's scope-containment discipline.

The documentation prompt is optimised for **closing the spec cleanly with a faithful audit-trail entry**. Three observations:

1. **`next_task: null` is the canonical closure signal.** The orchestrator reads `next_task` to know what to dispatch next; `null` is the only value that signals "spec is closed, no more work". The prompt names this concretely.

2. **Commit message captures the closure event.** Per the Phase 5 audit-trail discipline, the commit message is the canonical record for events not otherwise traceable through code diffs. The closure event is traceable through the YAML diffs themselves, but the commit body adds context (the spec name, the move direction, the predecessor verdict) that future readers need without re-reading the spec.

3. **No Lessons Applied section.** The task's `lessons` array is `[]`, so the standard template's convention is to omit the section entirely (vs. including it as "none"). This keeps the session prose tight.

## Concerns and risks

Four concerns worth flagging:

**active.yaml drift between prompt authoring and execution.** The prompt's `old_string` for active.yaml is verbatim from the file at authoring time. If the file is edited between authoring and execution (a status field change, a summary reword, an unrelated new spec added above), the Edit will fail. The prompt instructs the generator to adapt by reading the current file and capturing the adaptation in Deviations — but the adaptation surface is open-ended (the generator could in principle delete the wrong block). Mitigation: the evaluator's Phase S1 grep (`rg -n 'manual-worktrees-and-parallel-mode-removal' .context/praxis/specs/active.yaml`) confirms zero matches in active.yaml; if any match remains (including a partial match from a botched adaptation), the evaluator catches it.

**completed.yaml line-number drift.** The prompt cites `audit-route` at lines 148-172 as the most recent precedent. If another spec completes between this prompt's authoring and execution, the line numbers shift and `audit-route` is no longer last. The prompt instructs the generator to append after whichever entry is currently last — this is the right discipline but requires the generator to verify, not assume. Mitigation: the evaluator's Phase P2 (entry count and ordering) confirms the new entry is the file's LAST entry; mid-file insertion is a finding.

**Predecessor handoff format ambiguity.** The generator is instructed to read `mwpr-review-full`'s documentation result handoff and confirm `status: passed`. The exact field name (`status`, `task_status`, `overall_status`) varies across handoff templates and historical instances. Mitigation: the prompt uses "final task status is `passed`" without pinning a field name, allowing the generator to find the status by structural reading rather than verbatim lookup. The risk is low because the predecessor's documentation result handoff follows the canonical `templates/handoff/documentation-result.md` shape.

**The closing task's commit message body depends on the predecessor verdict.** The prompt instructs the generator to capture mwpr-review-full's verdict in one sentence for the commit-message context. If the generator paraphrases instead of citing — or worse, fabricates a verdict because the predecessor handoff was hard to read — the commit message loses its audit-trail value. Mitigation: the prompt explicitly names the generator's `Predecessor verification result` field as the source for the commit message, and the documentation step's prompt instructs the substitution at `{INSERT VERDICT}`. Both prompts together make the citation discipline auditable.

The task is in good shape for execution. The mechanical surface (two YAML edits) is well-specified; the predecessor verification is explicit; the pattern-parity check is the canonical discriminator; the closure semantics (`next_task: null`, commit message body) are operationalised concretely.
