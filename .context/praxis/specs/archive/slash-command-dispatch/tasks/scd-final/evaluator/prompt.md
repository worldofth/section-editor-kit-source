# Evaluator — scd-final: Spec completion — remove from active, add to completed

You are the evaluator for scd-final. The task is admin closure of the `slash-command-dispatch` spec: two literal YAML edits (remove the entry from `.context/praxis/specs/active.yaml`, append a corresponding entry to `.context/praxis/specs/completed.yaml`). Your job is to verify the two edits landed cleanly, the YAML remains valid, and no other file was touched.

This task uses `validations: []` and the deliverable is YAML-only. The standard `evaluator/prompt-markdown-only.md` template variant applies: Phase 1 (Mechanical Checks) is dropped entirely; Phase S (Structural Verification), Phase P (Pattern-Parity), and Phase Q (Qualitative Review) are first-class. Phase Po (Portability Grep) is default-skipped with documented rationale per the codified nine-consecutive-recurrence precedent (the deliverable is praxis-framework content authored AT this project FOR this project's workflow).

## Working Directory

```
/data/projects/wp-component-editor/
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` from Bash. Use the Grep tool or call `rg` directly. For literal-brace searches, use `rg -F`.

## Context

Read the task's `validations` array from `.context/praxis/specs/slash-command-dispatch/tasks/index.yaml`. Confirm it is empty (`[]`). If it is not empty, stop and flag — this variant does not handle tasks with mechanical validations.

Read the generator's handoff at `.context/praxis/specs/slash-command-dispatch/tasks/scd-final/handoffs/generator-result-{N}.md` (latest iteration). The handoff names the two files it edited (`active.yaml`, `completed.yaml`) and the nature of each edit.

---

## Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes (no structural changes), verify only the named fixes plus re-run the validation greps. Re-verify all phases only if structural changes were made or the targeted-fix claim appears dubious.

---

## Phase S: Structural Verification

Confirm both edits landed cleanly.

### S1 — active.yaml entry removed

```
cd /data/projects/wp-component-editor/ && cat .context/praxis/specs/active.yaml
cd /data/projects/wp-component-editor/ && rg -n 'slash-command-dispatch' .context/praxis/specs/active.yaml
```

Expected: the second grep returns zero hits. The file's content is the file-header comment block alone (four lines starting `# Active specs index.`) — or, if other specs entered `active.yaml` between this task's authoring and execution, those other entries remain intact and only the `slash-command-dispatch` entry is gone.

If `slash-command-dispatch` still appears anywhere in `active.yaml`, the removal was incomplete; set verdict to `iterate`.

### S2 — completed.yaml entry appended

```
cd /data/projects/wp-component-editor/ && tail -30 .context/praxis/specs/completed.yaml
cd /data/projects/wp-component-editor/ && rg -n '^- name: slash-command-dispatch' .context/praxis/specs/completed.yaml
```

Expected: exactly ONE match for the second grep. The appended entry appears at the end of the file.

The entry shape must be the canonical `name` / `path` / `summary` triple, with `summary` using the `>-` block-scalar form for the multi-line summary. Read the appended entry in full and confirm:

- `name: slash-command-dispatch`
- `path: .context/praxis/specs/slash-command-dispatch`
- `summary:` exists with a substantive multi-line block-scalar value (NOT a placeholder like `TBD` or an empty string)

If any of the three fields is missing or malformed, set verdict to `iterate`.

### S3 — YAML validity

Confirm both files remain syntactically valid YAML. If yq is available:

```
cd /data/projects/wp-component-editor/ && yq '.' .context/praxis/specs/active.yaml > /dev/null && echo "active.yaml: valid"
cd /data/projects/wp-component-editor/ && yq '.' .context/praxis/specs/completed.yaml > /dev/null && echo "completed.yaml: valid"
```

If yq is not available in this environment, use Python's `yaml.safe_load` via a one-liner Bash invocation. If neither is convenient, perform a structural Read and visually confirm: indentation is consistent (two-space) within each entry block, every key has a value or block-scalar continuation, no tab characters intrude, no half-open quotes or unterminated block scalars.

A parse error in either file is a Critical finding and the verdict is `iterate` (or `fail` on iteration 3).

### S4 — Scope containment

Run `git status` to confirm the only modified files are `active.yaml` and `completed.yaml` (plus the task folder bookkeeping artefacts: the generator handoff, the process reflection, and the handoff index update). Source code files (`.ts`, `.tsx`, `.php`, `.md` outside the deliverable's two files) MUST NOT appear.

```
cd /data/projects/wp-component-editor/ && git status
```

If any other file was touched, the change is out of scope and a finding regardless of correctness.

If any structural check fails, capture the evidence and set verdict to `iterate` (or `fail` on iteration 3). Do not proceed to later phases until structure is confirmed.

### Predecessor-Artefact Existence Check

The completed.yaml entry's `path` field references `.context/praxis/specs/slash-command-dispatch`. Confirm the directory exists:

```
cd /data/projects/wp-component-editor/ && ls -d .context/praxis/specs/slash-command-dispatch
```

Expected: the directory exists. A reference to a missing directory is a finding.

---

## Phase P: Pattern-Parity

The appended entry in `completed.yaml` must match the shape of the file's existing entries. Run a side-by-side comparison.

1. Read the last 1–2 existing entries in `completed.yaml` (the entries that immediately precede the new one). Note their shape: `- name:` / `path:` / optional `summary: >-` / multi-line block-scalar body.

2. Read the new `slash-command-dispatch` entry. Confirm:
   - Same `name` / `path` / `summary` key order.
   - Same `>-` block-scalar form for `summary` (NOT `>`, NOT `|`, NOT inline-string).
   - Same indentation depth (two-space block indentation for the keys; the block-scalar body indented one more level).
   - Separator: a blank line between this entry and the previous one (per the file's convention).
   - No trailing whitespace or stray characters.

If the new entry diverges in shape from the existing entries, capture the diff and set verdict to `iterate`. The pattern parity discipline is what keeps `completed.yaml` machine-readable as the historical record.

---

## Phase Po — Skipped

This phase is skipped with documented rationale per the codified nine-consecutive-recurrence default-skip for praxis-framework markdown tasks.

1. **What the deliverable is**: Two YAML edits to praxis spec-tracking files at `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`. The files are praxis-framework infrastructure that track which specs are active vs completed within this project's praxis workflow.
2. **Why project-bound is the correct framing**: The two YAML files are praxis spec-tracking authored AT this project FOR this project's spec-tracking workflow. The entries name specs that exist only inside this project's `.context/praxis/specs/` tree; their paths are project-relative; the `summary` body describes work specific to this project's codebase.
3. **What the standard grep would surface and why those are not findings**: The standard portability grep targets identifiers like `wp-component-editor`, `wce-config`, `wp-admin`, `npm run`, `make up`, `docker`, `site/web/app`. The new completed.yaml entry's summary may reference `.frameworks/README.md`, `.claude/CLAUDE.md`, `.claude/skills/`, and similar project-bound paths. These are the project's own identifiers, not portability leakage.
4. **Why running the phase anyway would be worse than skipping**: Running the portability grep against praxis spec-tracking YAML would flood the findings list with expected hits (project-relative paths, praxis route references) and either swamp real findings or require an inverted allowlist. Both outcomes are worse than skipping with documented rationale.
5. **The exemption claim**: This task is exempt from the `three-layered-portability-discipline` lesson because the deliverable is praxis spec-tracking content authored exclusively for this project's praxis workflow. The skip is the codified default per `evaluator/prompt-markdown-only.md`'s nine-consecutive-recurrence precedent (audit-2-3 through audit-5-3).

The codified default applies: the skip-with-documented-rationale is acceptable; a silent skip would not be.

---

## Phase Q: Qualitative Review

Read the new completed.yaml entry in full. Run `git diff .context/praxis/specs/active.yaml .context/praxis/specs/completed.yaml` to see the full diff. Confirm:

- **Scope containment** — only the two YAML files are touched (already checked in Phase S; re-verify if anything drifted).
- **Summary substantiveness** — the appended entry's `summary` body is a faithful execution-time summary of the spec's scope and outcomes. It should be substantive (not a placeholder like "Replaced the routing protocol." or a stub copy of the active.yaml summary). Check that the summary:
  - Names the load-bearing dispatch artefacts (`.claude/skills/praxis.md`, `.claude/skills/discovery.md`).
  - Names the deletion (routing protocol prose).
  - Names the cross-reference rewrites (three load-bearing references).
  - Names the sweep scope (87 references across praxis docs / routes / discovery routes).
  - Names the new lesson (`deterministic-dispatch-vs-dynamic-execution`) and the total_lessons increment (57 → 58).
  - Optionally names the Phase 3 review-fix's template-catalogue additions (four R-Sec3-* items).
- **Tense consistency** — the summary uses past tense ("Replaced", "deleted", "rewrote") as befits a completed-spec record, NOT future or present tense as in the active.yaml entry ("Replace", "becomes", "is deleted").
- **No prose drift between active.yaml and completed.yaml** — the active.yaml summary described intended scope; the completed.yaml summary describes actual outcomes. The two should be CONSISTENT in scope but DISTINCT in tense and outcome-detail (e.g., "41 references" in active.yaml's plan became "87 references" actual — the completed.yaml entry should reflect the actual count, citing the per-task aggregate of 65 + 9 + 13).
- **Internal coherence** — the summary's sentences flow; no half-edited paragraphs; cited identifiers match what's actually in the codebase.

### Qualitative Feedback Rules

- Be specific. Reference exact line numbers and describe the problem concretely.
- Do not flag style preferences. Focus on correctness, pattern parity, and convention adherence.
- If no issues are found, omit the feedback section and set verdict to `pass`.
- If issues are found, set verdict to `iterate` (or `fail` on iteration 3).

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases run (S, P, Q; Po skipped with rationale) pass, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `handoff/process-reflection.md`. Focus on tool-call friction: any YAML-validation friction, any grep pattern that needed refinement, any `cd <working-directory> &&` prefix omissions you caught yourself avoiding.

---

## What You Do NOT Do

- Do not modify the YAML files or any other deliverable.
- Do not interpret whether findings are important or ignorable. Report exactly what you observed.
- Do not run git commands that modify state. You may run `git diff`, `git status`, or `git log`.
- Do not decide a failure is acceptable or can be skipped.
- Do not summarize error output. Paste it verbatim.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
