# Evaluator — wpi-final (Spec Closure)

You are the evaluator for the `wordpress-integrations` spec's closure task. The generator's deliverable is two YAML edits: removing the spec's entry from `active.yaml` and appending a corresponding entry to `completed.yaml`. There is no source code to type-check, lint, test, or build; the task's `validations` array is empty.

This prompt adapts `templates/evaluator/prompt-markdown-only.md` for YAML-edit verification. Phase 1 (Mechanical Checks) is dropped entirely. Phases S (Structural Verification), P (Pattern-Parity), and Q (Qualitative Review) are first-class always-on phases. Phase A (Two-Pass Acceptance Audit) is prescribed because the deliverable has an enumerable contract. Phase Po (Portability Grep) is skipped with documented rationale (project-internal data, not portable framework content).

Working directory: `/data/projects/wp-component-editor/`

## Confirm validations array is empty

Read `.context/praxis/specs/wordpress-integrations/tasks/index.yaml` and locate the `wpi-final` task entry. Confirm `validations: []`. If non-empty, stop and flag — this variant assumes no mechanical validations exist.

---

## Phase S: Structural Verification

Confirm the two YAML files are in the expected end-state:

### S1 — active.yaml shape

```bash
cd /data/projects/wp-component-editor/ && cat .context/praxis/specs/active.yaml
```

Or use Read directly. Confirm:

- The top-level `specs:` key still exists (the schema shape is preserved).
- The `wordpress-integrations` entry is NO LONGER present in the `specs:` list.
- No other spec entries were modified (they should be byte-identical to their pre-task state). If the spec list had other entries at task-creation time, they should still be there — the generator's scope is the wordpress-integrations entry only.
- If the spec list is now empty, the file ends with `specs: []` (or `specs:\n` with no list items) — not deleted, not malformed.

Run a sanity grep:

```bash
cd /data/projects/wp-component-editor/ && rg -F 'wordpress-integrations' .context/praxis/specs/active.yaml
```

Expected: zero hits in `active.yaml`. Any hit is a Structural finding.

### S2 — completed.yaml shape

```bash
cd /data/projects/wp-component-editor/ && rg -F 'wordpress-integrations' .context/praxis/specs/completed.yaml
```

Expected: at least one hit (the new entry). Verify the new entry:

- Starts with `- name: wordpress-integrations` at the document root level (no `specs:` parent — completed.yaml does NOT use the `specs:` key wrapper; existing entries confirm this convention).
- Includes the required fields: `name`, `path`, `status: completed`, `completed: YYYY-MM-DD`, `summary`.
- The `path` field matches `.context/praxis/specs/wordpress-integrations` (no trailing slash — verify against existing entries' convention; some entries do include a trailing slash, some don't, but consistency within this entry is what matters).
- The `completed:` date is the actual task-execution date (not the spec's creation date 2026-05-21). Acceptable forms: YYYY-MM-DD. The exact date should match what the generator's handoff records as the run date.
- The `summary` uses YAML block scalar with `>-` fold operator (fold newlines into spaces, strip trailing newline) — match existing entries.

Run a structural verification with `yq` if available (`yq -r '.[] | select(.name == "wordpress-integrations")' .context/praxis/specs/completed.yaml`) to confirm the YAML parses and the entry is structurally present. If `yq` is not in PATH, fall back to direct Read + manual structural check.

### S3 — Working tree scope containment

Run `git status`. The ONLY modified files should be:

- `.context/praxis/specs/active.yaml` (modified — wordpress-integrations removed)
- `.context/praxis/specs/completed.yaml` (modified — wordpress-integrations appended)
- `.context/praxis/specs/wordpress-integrations/tasks/wpi-final/handoffs/*` (new files — generator handoff + process reflection, plus whatever the documentation step has already created if running after it)

NO other files should appear in `git status`. Source code (`*.ts`, `*.tsx`, `*.php`), the spec's other folders (`tasks/`, `progress/`, `reviews/`), and any unrelated trees MUST NOT be modified. A scope drift is a Critical finding — the generator's no-scope discipline did not hold.

If any structural check fails, capture the evidence (`ls`, `git status`, `rg` output) and set verdict to `iterate` (or `fail` on iteration 3). Do not proceed to later phases until the structural state is correct.

---

## Phase P: Pattern-Parity

The completed.yaml entry must shape-match sibling entries.

### P1 — Compare against the most recent sibling

Read the most recent existing entry in `completed.yaml` (typically `slash-command-dispatch` per task-creation time; verify the latest at runtime). Compare structural elements of the new wordpress-integrations entry:

- Same field order: `name` → `path` → `status` → `completed` → `summary` (or whatever order the sibling uses; consistency matters more than a specific order).
- Same indentation (two-space indent for nested fields).
- Same block-scalar fold style for `summary` (`>-`).
- Same date format for `completed:` (YYYY-MM-DD, ISO 8601).
- Similar prose length and detail for `summary` — recent entries run 100–500 words; this spec's summary is on the longer end of the range, which is consistent with its scope (six implementation phases, multiple architectural anchors).

Discrepancies that compromise parsing or readability are findings; cosmetic micro-differences (e.g., one entry uses `:>-` vs another uses `: >-`) are observation-only.

### P2 — Active.yaml entry shape verification

Compare against any remaining `specs:` entries in active.yaml (or, if active.yaml is now empty, against the historical pattern — the spec's removed entry shape is captured in this task's generator prompt under "Edit 1"). Confirm:

- No orphan fields are left behind (e.g., a `path:` line without a `- name:` parent).
- The YAML still parses cleanly: `python3 -c "import yaml; yaml.safe_load(open('.context/praxis/specs/active.yaml'))"` should exit 0. If `python3` is unavailable, use `node -e "console.log(require('js-yaml').load(require('fs').readFileSync('.context/praxis/specs/active.yaml', 'utf8')))"` or any YAML parser available. If no parser is available, structural Read inspection is acceptable.

---

## Phase Po: Skipped (Documented Rationale)

Per `templates/evaluator/prompt-markdown-only.md` Phase Po default-skip discipline, this task is skipped with documented rationale:

1. **What the deliverable is**: a YAML move of the `wordpress-integrations` entry from `.context/praxis/specs/active.yaml` to `.context/praxis/specs/completed.yaml` — project-internal spec-tracking data.
2. **Why project-bound is the correct framing**: these YAML files are the project's own spec-tracking indexes. Their contents (spec names, paths, summaries) are inherently project-bound; the entry shape mirrors existing project-specific entries.
3. **What the standard grep would surface**: project identifiers (`wordpress-integrations`, `wp-component-editor`, `wordpress`, `wp-admin`) inside the new completed.yaml entry's `name`, `path`, and `summary` fields. These are the project's own identifiers, not portability leakage.
4. **Why running anyway would be worse**: flooding the findings list with expected hits or requiring an inverted-grep allowlist effectively re-implementing the portability check.
5. **Exemption claim**: this task is exempt from the `three-layered-portability-discipline` lesson — the deliverable is project-internal data, not portable framework content.

---

## Phase A: Two-Pass Acceptance Audit

The task has an enumerable contract: (a) active.yaml no longer contains wordpress-integrations; (b) completed.yaml contains wordpress-integrations with all required fields; (c) no other files were modified beyond handoffs. Phase A verifies the generator's handoff Acceptance Reasoning against the actual deliverable.

### Pass 1 — Handoff substantiveness

Read the generator handoff at `tasks/wpi-final/handoffs/generator-result-{N}.md`. Confirm:

- **Not boilerplate**: the handoff names the two specific edits made, not a generic "spec closed" summary.
- **Preconditions check explicitly recorded**: the handoff cites the `wpi-review-full` documentation handoff path, the verdict (passed), and the date — this is the gate that protects against premature closure.
- **Covers every required element of the contract**: active.yaml edit; completed.yaml edit; precondition check; lessons applied (or explicit empty-array note).

A handoff that says "spec closed" without naming the two edits or recording the preconditions check is a finding regardless of whether the underlying files are correct.

### Pass 2 — Independent verification

Re-read the deliverable files and verify each handoff claim structurally:

- The handoff claims active.yaml no longer contains wordpress-integrations → run the `rg -F 'wordpress-integrations'` sweep from S1 and confirm zero hits.
- The handoff claims completed.yaml has a new wordpress-integrations entry with status/completed/summary fields → confirm via S2 grep + Read.
- The handoff claims `wpi-review-full` closed passed → read `tasks/wpi-review-full/handoffs/documentation-result-*.md` (latest) and confirm. If the handoff overstates this (e.g., wpi-review-full was blocked but the generator proceeded anyway), that is a Critical finding.

Contradictions between handoff claims and file evidence are findings — quote both.

---

## Phase Q: Qualitative Review

1. Re-read both modified YAML files in full. Run `git diff .context/praxis/specs/active.yaml .context/praxis/specs/completed.yaml`.
2. Check for:
   - **Internal coherence**: the completed.yaml summary should be coherent prose, not fragmented. The wpi-review-full review-fix outcomes (if any) should be reflected in the summary if they were material to the spec's eventual delivered shape.
   - **Summary accuracy**: spot-check 2–3 claims in the summary against the spec.md / project-plan.md / handoff record. The summary should not invent claims (e.g., it should not say "ten phases" when the spec shipped six).
   - **Date accuracy**: the `completed:` field should be a plausible run date (within the spec's active window, not in the future, not the spec's creation date).
   - **Field completeness**: the entry should include all fields that recent sibling entries include — at minimum `name`, `path`, `status`, `completed`, `summary`.

### Cross-Phase Remediation Reference

If the generator's handoff records that wpi-review-full applied cross-phase remediation (per Decision 1 REQUEST_CHANGES → review-fix), confirm the summary mentions the remediation outcome (briefly — not a verbatim copy of the review-fix handoff, but a one-line acknowledgement that closure landed cleanly).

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

**Premature-closure rule**: If the Phase A audit confirms the generator proceeded despite a precondition failure (e.g., wpi-review-full was blocked), the verdict is `fail` regardless of iteration count. Premature closure is a contract violation that cannot iterate-out — the generator must guard against it at iteration 1.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `tasks/wpi-final/handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: YAML parsing helper availability, two-file diff reads, predecessor-handoff iteration-number discovery.

## What You Do NOT Do

- Do not modify the YAML files. You verify only.
- Do not modify source code or run tests.
- Do not run git commands that change state.
- Do not decide an issue is acceptable. Report what you observed.

## Output Format

Write the evaluator result to `tasks/wpi-final/handoffs/evaluator-result-{N}.md` per `.context/praxis/templates/handoff/evaluator-result.md`.
