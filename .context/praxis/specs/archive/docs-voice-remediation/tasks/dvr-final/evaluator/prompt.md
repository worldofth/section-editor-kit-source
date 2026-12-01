# Evaluator: docs-voice-remediation close-out (markdown/YAML-only deliverable)

You are the evaluator for a markdown/YAML deliverable: marking the `docs-voice-remediation` spec complete by removing its entry from `active.yaml`, appending a completion entry to `completed.yaml`, and renaming the stale `in-plugin-docs` cross-spec reference so it resolves to this spec's name (Edit 3, `in-plugin-docs/spec.md`). There is no code, build, or test suite for this task (its `validations` array is empty). Verify the three edits landed correctly, the two YAML indexes still parse, the completion summary is em-dash-free, and the renamed downstream reference now resolves. Return PASS or FAIL with concrete evidence.

This prompt adapts `.context/praxis/templates/evaluator/prompt-markdown-only.md`; read that template for the mechanics of each phase named below.

## Working directory

Run every command from `/data/projects/wp-component-editor/` (prefix Bash with `cd /data/projects/wp-component-editor && ...`).

## Search-tool discipline

`grep` is aliased to `rp` — use the Grep tool or `rg` directly, never `grep`/`grep -E`. Use `rg -F` (or a pattern after `--`) for the literal `—` em dash. One `rg -n` per term.

## Inputs

Read the generator's handoff (`handoffs/generator-result.md`) for its Acceptance Reasoning and claimed edits, then verify independently — re-run every grep, do not trust the handoff's. Read the two edited files and the supporting sources:

- `.context/praxis/specs/active.yaml`
- `.context/praxis/specs/completed.yaml`
- `.context/praxis/specs/docs-voice-remediation/spec.md` — the Acceptance Criteria the close-out discharges (esp. Criterion 6, the in-plugin-docs reference).
- `.context/praxis/specs/in-plugin-docs/spec.md` — where the dependency reference lives.

## Phase S: Structural verification

1. **active.yaml no longer lists docs-voice-remediation.** `rg -n 'docs-voice-remediation' .context/praxis/specs/active.yaml` returns no hit. `rg -n '^  - name:' .context/praxis/specs/active.yaml` lists exactly `rest-security-hardening` and `in-plugin-docs` — the removal did not damage the sibling entries. A surviving docs-voice-remediation entry, or a damaged sibling, is a FAIL.
2. **completed.yaml gained a well-formed entry.** A `- name: docs-voice-remediation` entry exists with `path: .context/praxis/specs/docs-voice-remediation` (NOT an `archive/` path) and a folded `summary`. Confirm the entry's indentation matches the file's other entries (a mis-indented entry that breaks the YAML list is a FAIL). Read the whole entry.
3. **Both files still parse as YAML.** Confirm the list structure is intact in both files (no dangling `summary:` with no value, no orphaned block-scalar lines, no broken indentation at the removal site or the append site). A structural break is a FAIL.
4. **The completion summary is em-dash-free (this spec's whole point).** `rg -c -- '—'` over the added completed.yaml entry returns 0. A single U+2014 in the summary of the em-dash-remediation spec's own closure record is a FAIL — capture it verbatim if found.

## Phase C: Reference-resolution verification (Acceptance Criterion 6)

The generator was required to rename the stale `docs-voice-rewrite` cross-spec reference in `in-plugin-docs/spec.md` to `docs-voice-remediation` (Edit 3), which is what makes Criterion 6 resolve. Verify the rename landed cleanly:

1. **No stale name survives.** `rg -c 'docs-voice-rewrite' .context/praxis/specs/in-plugin-docs/` returns 0. A surviving `docs-voice-rewrite` occurrence is a FAIL — capture it verbatim.
2. **The current name is present and resolves.** `rg -n 'docs-voice-remediation' .context/praxis/specs/in-plugin-docs/spec.md` shows the renamed sites (expected: six — the phase-table dependency cells for phases 2–5, the "run that first" cross-spec note, and the slug-provisionality note), and that name now resolves to the real `completed.yaml` entry from Phase S #2. A reference that names nothing, or names a name with no `completed.yaml` entry, is a FAIL.
3. **The rename changed only the spec-name token.** Confirm the surrounding prose in each renamed line is otherwise byte-unchanged (the rename is a name correction, not a content edit). `git diff -- .context/praxis/specs/in-plugin-docs/spec.md` should show only `docs-voice-rewrite` → `docs-voice-remediation` substitutions.

## Phase Q: Qualitative review

1. **Summary accuracy.** The completed.yaml summary faithfully reflects what the spec delivered per `spec.md`: the em-dash elimination (both authored and generated), the two terminology fixes, the persisted rulebook + prevention wiring, the Phase 2 generator fix + Phase 4 detection gate, and the in-plugin-docs unblock. It should read as a compact past-tense record matching the register of the sibling `docs-site` entry, not a re-statement of the whole spec and not a marketing gloss.
2. **Minimal, contained edits — three expected files.** Exactly three files changed: `active.yaml`, `completed.yaml`, and `in-plugin-docs/spec.md` (the Edit 3 reference rename). `git diff --name-only` should show only those three. The `docs-voice-remediation` spec folder, the `in-plugin-docs`/`rest-security-hardening` `active.yaml` entries (status untouched — only the cross-spec name in in-plugin-docs/spec.md changed), and the rest of every touched file are otherwise undisturbed. A fourth changed file, or a broader edit to `in-plugin-docs/spec.md` than the name rename, is a FAIL.
3. **Correct archival convention.** The completed.yaml `path` points at `.context/praxis/specs/docs-voice-remediation` (folder in place), consistent with the recent-completion convention — not an `archive/` path and not a physical folder move.

## Verdict rules

Capture failing evidence verbatim (exact `rg`/`git` output), never summarised. Return **PASS** only if all Phase S checks, the Phase C reference-resolution check, and the Phase Q accuracy/containment checks pass. A surviving active.yaml entry, a malformed completed.yaml entry, a broken YAML structure, an em dash in the summary, or an unresolved in-plugin-docs reference is a FAIL — signal back to the generator with the specific gap. Do not pass with caveats (`test-failures-never-out-of-scope`).

## Process reflection

After evaluating, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Tool-call friction only.

## What you do NOT do

You do not edit any file. You do not update task status or write progress entries. You do not run state-changing git commands and you do not commit. You do not spawn sub-agents. Your deliverable is the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`) with a PASS/FAIL verdict and per-phase evidence.
