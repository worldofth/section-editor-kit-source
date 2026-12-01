# Evaluator — ftc-final (Spec Closure)

You are the evaluator for the `field-type-coverage-audit` spec's closure task. The generator's deliverable is two YAML edits: removing the spec's entry from `active.yaml` and appending a corresponding entry to `completed.yaml`. There is no source code to type-check, lint, test, or build; the task's `validations` array is empty.

This prompt adapts `templates/evaluator/prompt-markdown-only.md` for YAML-edit verification. Phase 1 (Mechanical Checks) is dropped entirely. Phases S (Structural Verification), P (Pattern-Parity), and Q (Qualitative Review) are first-class always-on phases. Phase A (Two-Pass Acceptance Audit) is prescribed because the deliverable has an enumerable contract. Phase Po (Portability Grep) is skipped with documented rationale (project-internal data, not portable framework content).

Working directory: `/data/projects/wp-component-editor/`

## Confirm validations array is empty

Read `.context/praxis/specs/field-type-coverage-audit/tasks/index.yaml` and locate the `ftc-final` task entry. Confirm `validations: []`. If non-empty, stop and flag — this variant assumes no mechanical validations exist.

---

## Phase S: Structural Verification

Confirm the two YAML files are in the expected end-state:

### S1 — active.yaml shape

```bash
cd /data/projects/wp-component-editor/ && cat .context/praxis/specs/active.yaml
```

Or use Read directly. Confirm:

- The top-level `specs:` key still exists (the schema shape is preserved).
- The `field-type-coverage-audit` entry is NO LONGER present in the `specs:` list.
- No other spec entries were modified (they should be byte-identical to their pre-task state). At task-creation time, field-type-coverage-audit is the only spec in active.yaml; if other entries appear at execution time (e.g., the user authored a new spec in parallel), they should still be there — the generator's scope is the field-type-coverage-audit entry only.
- If the spec list is now empty, the file ends with `specs: []` (or `specs:\n` with no list items) — not deleted, not malformed.

Run a sanity grep:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'field-type-coverage-audit' .context/praxis/specs/active.yaml
```

Expected: zero hits in `active.yaml`. Any hit is a Structural finding.

### S2 — completed.yaml shape

```bash
cd /data/projects/wp-component-editor/ && rg -F 'field-type-coverage-audit' .context/praxis/specs/completed.yaml
```

Expected: at least one hit (the new entry). Verify the new entry:

- Starts with `- name: field-type-coverage-audit` at the document root level (no `specs:` parent — completed.yaml does NOT use the `specs:` key wrapper; existing entries confirm this convention).
- Includes the required fields: `name`, `path`, `status: completed`, `completed: YYYY-MM-DD`, `summary`.
- The `path` field matches `.context/praxis/specs/field-type-coverage-audit` (no trailing slash — verify against recent sibling entries' convention; the most recent entries `wordpress-integrations`, `inactive-fields-and-migrations`, `slash-command-dispatch` all use no trailing slash, so consistency with the cohort is what matters).
- The `completed:` date is the actual task-execution date (not the spec's creation date 2026-05-25). Acceptable forms: YYYY-MM-DD. The exact date should match what the generator's handoff records as the run date.
- The `summary` uses YAML block scalar with `>-` fold operator (fold newlines into spaces, strip trailing newline) — match existing entries.

Run a structural verification with `yq` if available:

```bash
cd /data/projects/wp-component-editor/ && yq -r '.[] | select(.name == "field-type-coverage-audit")' .context/praxis/specs/completed.yaml
```

to confirm the YAML parses and the entry is structurally present. If `yq` is not in PATH, fall back to direct Read + manual structural check.

### S3 — Working tree scope containment

Run `git status`. The ONLY modified files should be:

- `.context/praxis/specs/active.yaml` (modified — field-type-coverage-audit removed)
- `.context/praxis/specs/completed.yaml` (modified — field-type-coverage-audit appended)
- `.context/praxis/specs/field-type-coverage-audit/tasks/ftc-final/handoffs/*` (new files — generator handoff + process reflection, plus whatever the documentation step has already created if running after it)

NO other files should appear in `git status`. Source code (`*.ts`, `*.tsx`, `*.php`), the spec's other folders (`tasks/`, `progress/`, `reviews/`), and any unrelated trees MUST NOT be modified. A scope drift is a Critical finding — the generator's no-scope discipline did not hold.

If any structural check fails, capture the evidence (`ls`, `git status`, `rg` output) and set verdict to `iterate` (or `fail` on iteration 3). Do not proceed to later phases until the structural state is correct.

---

## Phase P: Pattern-Parity

The completed.yaml entry must shape-match sibling entries.

### P1 — Compare against the most recent sibling

Read the most recent existing entry in `completed.yaml` (typically `wordpress-integrations` at task-creation time; verify the latest at runtime by reading the tail of the file). Compare structural elements of the new field-type-coverage-audit entry:

- Same field order: `name` → `path` → `status` → `completed` → `summary` (or whatever order the sibling uses; consistency matters more than a specific order).
- Same indentation (two-space indent for nested fields).
- Same block-scalar fold style for `summary` (`>-`).
- Same date format for `completed:` (YYYY-MM-DD, ISO 8601).
- Similar prose length and detail for `summary` — recent entries run 100–700 words; this spec's summary is on the longer end of the range, which is consistent with its scope (10 implementation phases including a fractional Phase 7.5, multiple cross-phase remediations, the spec's own validation surface addition via `lint:config:field-types`).

Discrepancies that compromise parsing or readability are findings; cosmetic micro-differences (e.g., one entry uses `:>-` vs another uses `: >-`) are observation-only.

### P2 — Active.yaml entry shape verification

Compare against any remaining `specs:` entries in active.yaml (or, if active.yaml is now empty, against the historical pattern — the spec's removed entry shape is captured in this task's generator prompt under "Edit 1"). Confirm:

- No orphan fields are left behind (e.g., a `path:` line without a `- name:` parent).
- The YAML still parses cleanly: `python3 -c "import yaml; yaml.safe_load(open('.context/praxis/specs/active.yaml'))"` should exit 0. If `python3` is unavailable, use `node -e "console.log(require('js-yaml').load(require('fs').readFileSync('.context/praxis/specs/active.yaml', 'utf8')))"` or any YAML parser available. If no parser is available, structural Read inspection is acceptable.

---

## Phase Po: Skipped (Documented Rationale)

Per `templates/evaluator/prompt-markdown-only.md` Phase Po default-skip discipline, this task is skipped with documented rationale:

1. **What the deliverable is**: a YAML move of the `field-type-coverage-audit` entry from `.context/praxis/specs/active.yaml` to `.context/praxis/specs/completed.yaml` — project-internal spec-tracking data.
2. **Why project-bound is the correct framing**: these YAML files are the project's own spec-tracking indexes. Their contents (spec names, paths, summaries) are inherently project-bound; the entry shape mirrors existing project-specific entries.
3. **What the standard grep would surface**: project identifiers (`field-type-coverage-audit`, `wp-component-editor`, `wordpress`, `wp-admin`, `usePostSearch`, etc.) inside the new completed.yaml entry's `name`, `path`, and `summary` fields. These are the project's own identifiers, not portability leakage.
4. **Why running anyway would be worse**: flooding the findings list with expected hits or requiring an inverted-grep allowlist effectively re-implementing the portability check.
5. **Exemption claim**: this task is exempt from the `three-layered-portability-discipline` lesson — the deliverable is project-internal data, not portable framework content.

---

## Phase A: Two-Pass Acceptance Audit

The task has an enumerable contract: (a) active.yaml no longer contains field-type-coverage-audit; (b) completed.yaml contains field-type-coverage-audit with all required fields; (c) no other files were modified beyond handoffs; (d) the generator's preconditions check confirmed ftc-review-full closed `passed` with the Closure-Phase Sidebar resolved deliberately (not silently). Phase A verifies the generator's handoff Acceptance Reasoning against the actual deliverable.

### Pass 1 — Handoff substantiveness

Read the generator handoff at `tasks/ftc-final/handoffs/generator-result-{N}.md`. Confirm:

- **Not boilerplate**: the handoff names the two specific edits made, not a generic "spec closed" summary.
- **Preconditions check explicitly recorded**: the handoff cites the `ftc-review-full` documentation handoff path, the verdict (passed), the date, AND the Closure-Phase Sidebar outcome (per the generator prompt's "Preconditions" requirement). The sidebar outcome must be one of: (a) live verification ran with positive result, (b) waiver with named rationale, (c) BLOCK (in which case the generator should have STOPPED). If the sidebar outcome is missing from the generator handoff, that is a High finding — the generator skipped a load-bearing gate.
- **Covers every required element of the contract**: active.yaml edit; completed.yaml edit; precondition check (including sidebar); lessons applied (or explicit empty-array note).

A handoff that says "spec closed" without naming the two edits or recording the preconditions check including the sidebar is a finding regardless of whether the underlying files are correct.

### Pass 2 — Independent verification

Re-read the deliverable files and verify each handoff claim structurally:

- The handoff claims active.yaml no longer contains field-type-coverage-audit → run the `rg -F 'field-type-coverage-audit'` sweep from S1 and confirm zero hits.
- The handoff claims completed.yaml has a new field-type-coverage-audit entry with status/completed/summary fields → confirm via S2 grep + Read.
- The handoff claims `ftc-review-full` closed passed → read `tasks/ftc-review-full/handoffs/documentation-result-*.md` (latest iteration) and confirm. If the handoff overstates this (e.g., ftc-review-full was BLOCKed but the generator proceeded anyway), that is a Critical finding. Note: a `passed` outcome reached via REQUEST_CHANGES + successful review-fix is valid — review-fix that successfully landed remediation IS the path to `passed`. Only BLOCK is precondition-blocking.
- The handoff claims the Closure-Phase Sidebar was resolved → read the ftc-review-full documentation handoff and confirm the sidebar outcome is recorded there. If the handoff narrative claims a sidebar resolution that the ftc-review-full documentation handoff does not corroborate, ALSO check the ftc-review-full human-decision handoff at `tasks/ftc-review-full/handoffs/human-decision-result.md` — the generator prompt names a recovery path where the sidebar resolution may live there if the documentation step's Output Format carry-forward was skipped. If the generator's handoff cites the human-decision handoff as the canonical source for the sidebar outcome (per the recovery path), verify the citation by Read-ing the human-decision handoff and confirming the sidebar outcome is present there. If the sidebar resolution is absent from BOTH handoffs and the generator proceeded anyway, that is a Critical finding (the generator silently APPROVE'd a spec with an unresolved sidebar deferral — the canonical inactive-fields-and-migrations full-spec review L1 failure mode). If the sidebar resolution is absent from both handoffs AND the generator correctly STOPPED with a precondition-failure handoff (no edits made), that is a `pass` outcome at the evaluator level — the generator's STOP discipline held; the spec stays open pending re-invocation of the human-decision step.

Contradictions between handoff claims and file evidence are findings — quote both.

---

## Phase Q: Qualitative Review

1. Re-read both modified YAML files in full. Run `git diff .context/praxis/specs/active.yaml .context/praxis/specs/completed.yaml`.
2. Check for:
   - **Internal coherence**: the completed.yaml summary should be coherent prose, not fragmented. The ftc-review-full review-fix outcomes (if any) should be reflected in the summary if they were material to the spec's eventual delivered shape — e.g., if review-fix landed a Phase 7.5 reclassification correction in the coverage table, the summary should mention the reclassification subphase.
   - **Summary accuracy**: spot-check 3–5 claims in the summary against the spec.md / project-plan.md / handoff record. The summary should not invent claims (e.g., it should not say "11 premium YAMLs in pro" without acknowledging the Phase 7.5 reclassification that moved 3 back to free; it should not claim 6 phases when 10 phases shipped; it should not claim a lesson weight bump that didn't actually land).
   - **Date accuracy**: the `completed:` field should be a plausible run date (within the spec's active window, not in the future, not the spec's creation date 2026-05-25). The most recent commit at task-creation time was dated 2026-05-28; the run date should be 2026-05-28 or later.
   - **Field completeness**: the entry should include all fields that recent sibling entries include — at minimum `name`, `path`, `status`, `completed`, `summary`.

### Cross-Phase Remediation Reference

If the generator's handoff records that ftc-review-full applied cross-phase remediation (per Decision 1 REQUEST_CHANGES → review-fix), confirm the summary mentions the remediation outcome (briefly — not a verbatim copy of the review-fix handoff, but a one-line acknowledgement that closure landed cleanly). Particular focus: if review-fix touched the spec's AC#6 prose or the Assumption Validation Log A1–A7 rows, the summary should reflect the post-review-fix state.

### Closure-Phase Sidebar Reference

If the Closure-Phase Sidebar resolution was (a) live verification ran, the summary may briefly mention the closure-time live verification ("Closure-time live verification ran against the premium docker site at ftc-review-full time and confirmed the dropdown UX fix at HEAD"). If the resolution was (b) waiver with rationale, the summary may briefly mention the waiver ("Synthetic Playwright closure-pin via ftc-9-1's spot-check was sufficient; live verification waived"). Neither mention is mandatory — the closure narrative belongs primarily to the per-task progress sessions, not the completed.yaml summary — but if mentioned, it should be accurate to the recorded sidebar outcome.

### Qualitative Feedback Rules

- Be specific. Reference exact YAML lines and describe the issue concretely.
- Do not flag style preferences (e.g., "the summary could be shorter") unless the prose actively confuses or contradicts the spec history.
- If no qualitative issues, omit the feedback section and set verdict to `pass`.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, Q, A; Po skipped with rationale) pass, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`.

**Premature-closure rule**: If the Phase A audit confirms the generator proceeded despite a precondition failure (e.g., ftc-review-full was BLOCKed; the Closure-Phase Sidebar was unresolved), the verdict is `fail` regardless of iteration count. Premature closure is a contract violation that cannot iterate-out — the generator must guard against it at iteration 1.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `tasks/ftc-final/handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: YAML parsing helper availability, two-file diff reads, predecessor-handoff iteration-number discovery (Glob for documentation-result-*.md), sidebar-outcome extraction from the documentation handoff prose.

## What You Do NOT Do

- Do not modify the YAML files. You verify only.
- Do not modify source code or run tests.
- Do not run git commands that change state.
- Do not decide an issue is acceptable. Report what you observed.

## Output Format

Write the evaluator result to `tasks/ftc-final/handoffs/evaluator-result-{N}.md` per `.context/praxis/templates/handoff/evaluator-result.md`.
