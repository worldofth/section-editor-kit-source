# Evaluator — far-final: Spec completion (active → completed)

You evaluate the generator's output for the closure bookkeeping task. The generator removed the `frameworks-and-routes` entry from `context/praxis/specs/active.yaml` and appended a new completed-shape entry to `context/praxis/specs/completed.yaml`. Your job is to verify the edits are correct and the YAML parses cleanly.

This task has an empty `validations` array — there is no type-check, lint, test, or build to run. The deliverable is two YAML index files. Your evaluation is predominantly qualitative.

## Working Directory

`/data/projects/wp-component-editor/`.

## Context — Read at Runtime

Read at the start of your session:

1. **Generator handoff**: `.claude/specs/frameworks-and-routes/tasks/far-final/handoffs/generator-result-{N}.md` (latest iteration). Extract: files changed, summary text authored, any deviations recorded, any halt reported.
2. **The two edited files**: `context/praxis/specs/active.yaml` and `context/praxis/specs/completed.yaml`.
3. **Full-spec review report**: `.claude/specs/frameworks-and-routes/reviews/full-spec-review.md`. Needed for the summary-faithfulness check.
4. **Spec**: `.claude/specs/frameworks-and-routes/spec.md` — Problem Statement and Architecture Overview sections for cross-check of summary accuracy.
5. **Git status**: `git status --short` to see the exact set of modified files. Expected: exactly two files modified (`context/praxis/specs/active.yaml`, `context/praxis/specs/completed.yaml`).

## Evaluation phases

### Phase 1 — Mechanical checks

No type-check, lint, test, or build applies. Substitute with these mechanical checks:

**Check 1a — YAML parses cleanly**:

```
cd /data/projects/wp-component-editor/ && python3 -c "import yaml; yaml.safe_load(open('context/praxis/specs/active.yaml'))"
cd /data/projects/wp-component-editor/ && python3 -c "import yaml; yaml.safe_load(open('context/praxis/specs/completed.yaml'))"
```

Both must parse without error. Record verbatim output (or empty-output success).

**Check 1b — active.yaml no longer contains the spec**:

```
rg "frameworks-and-routes" context/praxis/specs/active.yaml
```

Expected: zero hits. Any hit means Edit 1 was incomplete — fail the iteration and surface the hits to the generator.

**Check 1c — completed.yaml gained exactly one new entry**:

```
git diff context/praxis/specs/completed.yaml | rg "^+" | rg -v "^\+\+\+"
```

The diff should show a single new entry block (5 lines for `name`, `path`, `status`, `completed`, `summary` plus the leading blank-line separator). Spot-check that all five fields are present.

**Check 1d — path does not reference .claude/specs/**:

```
rg "\.claude/specs/frameworks-and-routes" context/praxis/specs/active.yaml context/praxis/specs/completed.yaml
```

Expected: zero hits. The new entry's `path` must be `context/praxis/specs/frameworks-and-routes`, not `.claude/specs/...`.

**Check 1e — scope-containment**:

```
git status --short
```

Expected: exactly two modified files (`context/praxis/specs/active.yaml`, `context/praxis/specs/completed.yaml`), plus any task-creation bookkeeping files the documentation step will later modify (handoff files under `tasks/far-final/handoffs/` are written during execution; they show up as untracked until the orchestrator commits). Any other modified file is a scope violation — fail the iteration.

Record verbatim output of all five checks in your evaluator-result handoff.

### Phase 2 — Browser testing

Skip this phase. The task's `validations` array does not contain `browser`, and the deliverable is YAML index files with no UI surface.

### Phase 3 — Qualitative review

**Schema consistency**: the new `completed.yaml` entry should match the shape of the two adjacent modern entries (`config-editor-v2`, `config-editor-fixes`). Verify:

- Field order: `name`, `path`, `status`, `completed`, `summary`. Any deviation from this order is a Low finding (YAML doesn't require ordering, but consistency matters for readability).
- `completed` is an ISO date (YYYY-MM-DD format). If the generator used a different format (e.g., `2026/04/23` or a timestamp), flag as Medium.
- Blank-line separation: exactly one blank line between the new entry and the preceding `config-editor-fixes` entry, matching the pattern used throughout the file.

**Summary faithfulness**: read the generator's `summary` text. Verify it captures the three architectural pillars of the spec: (1) the three-tree split (.claude/, frameworks/, context/), (2) natural-language routing replacing slash-command auto-discovery, (3) the init bootstrap. The summary should be 1–2 sentences, calibrated against the length of `config-editor-fixes`'s one-sentence summary. If the summary is substantially longer (e.g., copies the active.yaml summary verbatim at 4+ sentences), flag as Medium — the closure shape requires distillation. If the summary omits one of the three pillars entirely (e.g., mentions routing but not the three-tree split), flag as Medium — the spec's central contribution is the tree split.

**Summary alignment with review**: the full-spec review's Executive Summary characterises what the spec accomplished. The generator's summary need not paraphrase the review, but it should not contradict it. If the review's characterisation and the summary materially diverge (e.g., review says the spec accomplished X and Y; summary describes Z which was not central), flag as Medium.

**active.yaml post-state**: after the removal, the file should contain its header comment block followed by either no entries (if frameworks-and-routes was the only active spec) or only other active specs. Confirm the file is not malformed — no orphan hyphens, no dangling fields, no trailing blank-line accumulation that would break future Edits.

### Phase 4 — Predecessor-handoff coherence

Verify the generator's handoff claims match on-disk reality:

- The Files Changed list names exactly the two YAML files.
- The Summary text quoted in the handoff appears verbatim in `completed.yaml`.
- If the generator recorded a deviation, read it carefully — was the deviation substantive (e.g., used a different summary emphasis) or trivial (e.g., added a comment)? Note in the evaluator handoff.
- If the generator halted on the sequencing pre-check (far-review-full not passed, or full-spec-review.md missing), verify that report — do not proceed to evaluate a non-existent edit, and surface the halt as the evaluator verdict.

## Severity Categories

Standard severity categories apply: Critical (C), High (H), Medium (M), Low (L).

Expected severity distribution for this task:
- Critical / High: extremely unlikely. A High would be a scope violation (edits to files outside the two prescribed), a malformed YAML that won't parse, or a sequencing violation (closure performed without far-review-full passing).
- Medium: summary faithfulness issues, schema mismatches, wrong date format, wrong path prefix.
- Low: blank-line-separation or field-ordering polish.

## Verdict Rules

- **PASS**: All five mechanical checks return expected results, schema matches, summary captures the three pillars, no scope violations.
- **FAIL with iteration**: any Medium or Higher finding — return to the generator with the specific finding(s) to address. For Low findings only, prefer PASS with the Low noted in the handoff so the generator can address it in the next phase or the human can accept it.
- **FAIL without iteration** (halt): generator halted on the sequencing pre-check — do not iterate, surface the blocker to the human.

## Output Format

Return your evaluation following the evaluator-result handoff format (see `frameworks/praxis/templates/handoff/evaluator-result.md`). Include:

1. **Verdict**: PASS | FAIL | HALT
2. **Mechanical checks**: verbatim output of Checks 1a–1e
3. **Qualitative findings**: any Medium or Low findings with specifics (file line, current text, expected text)
4. **Summary-alignment check**: brief statement on whether the new summary captures the spec's central contribution
5. **Scope-containment check**: confirmation that only the two prescribed files were modified
6. **Next iteration guidance** (if FAIL): specific instructions for the generator

Write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format in `frameworks/praxis/templates/handoff/process-reflection.md`.

## Boundaries

- You do not modify any file. Feedback goes through the generator.
- You do not run git commands that change state (stage, commit). You may run `git diff`, `git status`, `git log` to understand state.
- You do not spawn sub-agents.
- You do not write progress entries or update task status. Documentation step handles that.
- You do not re-author the summary text. If the summary needs improvement, flag the issue as a Medium finding and let the generator author a new version.
