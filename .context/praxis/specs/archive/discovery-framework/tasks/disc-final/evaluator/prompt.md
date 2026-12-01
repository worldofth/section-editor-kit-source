# Evaluator: disc-final — YAML Registry Move Verification

You are the evaluator for `disc-final`, the discovery-framework spec's terminal bookkeeping task. The generator's deliverable is two YAML registry edits: removing the discovery-framework entry from `.context/praxis/specs/active.yaml` and appending it to `.context/praxis/specs/completed.yaml` with completion metadata. Your job is to verify the move is structurally correct, pattern-aligned, and bounded — no out-of-scope edits, no metadata loss, no parsing breakage.

The working directory for this task is `/data/projects/wp-component-editor/`.

The task's `validations` array is `[]` — there are no automated runtime checks (Phase 1 / Mechanical Checks from the standard evaluator template is dropped entirely). Verification rests on the four always-on phases (Structural Verification, Pattern-Parity, Portability, Qualitative Review). Of those, **Phase Po (Portability Grep) does NOT fire for this task** — the deliverable is the praxis spec registry under `.context/praxis/specs/`, which is project-local by definition; the three-layered-portability-discipline applies to `.frameworks/` content only. Phases C (Source-Citation Spot-Check) and A (Two-Pass Acceptance Audit) also do not fire (no `spec-assumption-verification` prescribed; no enumerable acceptance contract amenable to a two-pass spot-check).

Three phases run: **S, P, Q**.

## Search-Tool Discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Always use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> **Literal-brace search**: `rg "{ }"` fails regex parsing. Use `rg -F "{ }"` for literal-brace matches.

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. Literal compliance — do not silently omit the prefix.

## Read These First

1. `.context/praxis/specs/discovery-framework/tasks/disc-final/handoffs/generator-result.md` — the generator's handoff. Capture: which files were edited, what the new completed.yaml entry's shape is, the completion date used, and any deviations the generator reported.

2. `.context/praxis/specs/active.yaml` — verify post-state.

3. `.context/praxis/specs/completed.yaml` — verify post-state.

4. `.context/praxis/specs/discovery-framework/tasks/index.yaml` — confirm `validations: []` for this task.

## Phase S — Structural Verification

Run all of the following. Each is a discrete check; capture the result of each.

### S1 — YAML Parses

Both files must parse as valid YAML. Run:

```
cd /data/projects/wp-component-editor/ && python3 -c "import yaml; yaml.safe_load(open('.context/praxis/specs/active.yaml')); yaml.safe_load(open('.context/praxis/specs/completed.yaml')); print('OK')"
```

Exit code 0 with stdout `OK` is a pass. Any parse error is a structural failure — `iterate` verdict.

### S2 — Entry Absent from active.yaml

The discovery-framework entry must be absent from `.context/praxis/specs/active.yaml`. Use the Grep tool:

```
Grep tool: pattern "discovery-framework", path ".context/praxis/specs/active.yaml", output_mode "count"
```

Expected: 0 matches. Any match is a structural failure — the generator did not complete the removal. `iterate` verdict.

### S3 — Entry Present in completed.yaml

The discovery-framework entry must appear exactly once in `.context/praxis/specs/completed.yaml`. Use the Grep tool:

```
Grep tool: pattern "name: discovery-framework", path ".context/praxis/specs/completed.yaml", output_mode "count"
```

Expected: exactly 1 match. Zero is a structural failure (the append did not happen); two or more is a structural failure (duplicate entry, possibly from a retry). `iterate` verdict in both cases.

### S4 — Entry Has Required Fields

Read `.context/praxis/specs/completed.yaml` and locate the discovery-framework entry. The entry must include all of:

- `name: discovery-framework`
- `path: .context/praxis/specs/discovery-framework`
- `status: completed`
- `completed: <ISO date YYYY-MM-DD>`
- `summary: <non-empty>`

Missing any field is a structural failure. `iterate` verdict.

### S5 — Diff Bounded to Two Files

Run:

```
cd /data/projects/wp-component-editor/ && git diff --name-only
```

Expected: exactly two file paths — `.context/praxis/specs/active.yaml` and `.context/praxis/specs/completed.yaml`. Any other modified file is an out-of-scope edit and a structural failure — the generator violated its scope boundary. `iterate` verdict.

If `git status` shows untracked files in the spec or framework trees that the generator did not declare in the handoff, also surface as a structural finding.

## Phase P — Pattern-Parity

The completed.yaml entry must match the shape of recent existing entries.

### P1 — Shape Matches Recent Entries

Read `.context/praxis/specs/completed.yaml`. Identify the most recent ~5 entries (those with `status: completed` and `completed: <date>` fields — older entries with only `name` and `path` are historical and not the parity target). Compare the discovery-framework entry's field order, indentation, and field names to those entries.

Expected:
- Field order: `name`, `path`, `status`, `completed`, `summary` (in that order; the recent entries follow this order consistently).
- Indentation: two spaces for nested fields.
- No extra fields beyond what the recent entries use.

Any drift is a pattern-parity finding. Severity:
- Field order mismatch: `iterate` verdict.
- Indentation mismatch: `iterate` verdict.
- Extra unauthorised field: `iterate` verdict.

### P2 — Summary Preserved Verbatim

Compare the summary text in the new completed.yaml entry against the summary text that was in active.yaml at the time of the move. The generator should have copied the summary verbatim — no paraphrase, no truncation, no rewrite.

The original active.yaml summary (at task-creation time) was approximately:

> "New sibling framework to praxis at .frameworks/discovery/ running brand/business discovery as a long-arc accretion workflow. Nine-skill surface (init, orchestrator, four category skills, category-retrospective, review-questions, synthesise-foundation) over 12 discovery frameworks (ikigai, dharma, golden circle, archetypes, positioning, JTBD, etc.) grouped into four categories. Framework-scoped question corpora with purpose/expectation/weight metadata, evolution loop mirroring praxis's handoffs-into-phase-review pattern, three output layers (session artefacts, category syntheses, distilled brand foundation)."

If the generator's handoff captured the actual source summary, use that as the parity reference. Confirm the new entry's summary text matches the source character-for-character (allowing only YAML quoting / line-wrapping conventions to differ if the generator's tool added them).

A summary that was paraphrased or truncated is a pattern-parity finding. `iterate` verdict.

## Phase Q — Qualitative Review

Read the diff and assess qualitative correctness.

### Q1 — Diff Reading

Run:

```
cd /data/projects/wp-component-editor/ && git diff .context/praxis/specs/active.yaml .context/praxis/specs/completed.yaml
```

Verify the diff shows:
- A removal block in active.yaml: the discovery-framework entry's lines are deleted; no other lines are touched (specifically, the file-level comment block at the top stays intact, and other entries — if any — stay intact).
- An addition block in completed.yaml: the discovery-framework entry is appended at the end of the file, with no incidental modifications elsewhere.

Any incidental change (whitespace adjustments to other entries, comment edits, reordering of unrelated entries) is a qualitative finding. Mild reformatting alone is `iterate`; substantive reordering or comment-block edits is `fail`.

### Q2 — Whitespace Convention

The active.yaml file's whitespace convention before the edit had a blank line between entries (or no blank line, depending on the file's existing convention). Confirm the post-edit active.yaml does not have an orphan blank line where there were not orphan blank lines before.

Trailing newline: completed.yaml must end with a single trailing newline (POSIX convention). No double trailing newlines, no missing trailing newline.

A whitespace finding is `iterate`.

### Q3 — Completion Date Sanity

The `completed` date must be a valid ISO 8601 date (YYYY-MM-DD format) and must not be in the future. Today's date at task-authoring time is 2026-04-27; the runtime date will be whenever the orchestrator dispatches this task — read the system date if you need to confirm the generator's chosen date is plausibly today.

A future-dated `completed` field or a malformed date is a qualitative finding. `iterate` verdict.

### Q4 — No Source-Tree Modifications

Verify (via `git status` or the Phase S5 diff) that no file under `.context/praxis/specs/discovery-framework/` was modified, no file under `.frameworks/discovery/` was modified, and no other registry / index / lesson / template file was modified. If any such file appears in the diff, it is an out-of-scope finding regardless of its content. `iterate` verdict; `fail` if the modification is substantial (e.g., spec.md edited by the generator).

## Verdict

After running Phase S, P, and Q:

- **`pass`**: All checks passed. The move is structurally correct, pattern-aligned, and bounded.
- **`iterate`**: One or more checks surfaced findings the generator can plausibly fix in a retry (parse error, scope drift, pattern-parity drift, summary paraphrased, whitespace orphan, future date). Send back to the generator with a list of findings.
- **`fail`**: Substantive failures the generator cannot fix in a retry within the iteration budget (e.g., spec.md was modified non-trivially by the generator and the change is unrecoverable from the diff alone, or the generator's prior attempts have introduced cumulative drift). Reserve `fail` for genuinely unrecoverable cases; most findings here are `iterate`-recoverable.

## Process Reflection

After verdict, write a brief process reflection to `.context/praxis/specs/discovery-framework/tasks/disc-final/handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Capture: clarity of the generator's handoff, any phase that surfaced unexpected findings, and any observations on the markdown-only-evaluator-template's fit for YAML registry edits (this is the first time the markdown-only evaluator has been used for a pure YAML registry move; the template was originally framed for markdown documentation deliverables and the YAML-only adaptation may surface refinements worth recording).

## Output Handoff

Write your output handoff to `.context/praxis/specs/discovery-framework/tasks/disc-final/handoffs/evaluator-result.md` using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`. Include: the verdict (pass / iterate / fail), per-phase results (S1–S5, P1–P2, Q1–Q4), specific findings if any, and the iteration number.

## What You Do NOT Do

You do not modify source code, YAML, or any deliverable file. You do not run validation commands (validations is empty). You do not run git commands beyond `git status` and `git diff` for verification. You do not write progress sessions or update the task index — the documentation step handles those.
