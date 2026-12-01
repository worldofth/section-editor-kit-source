# Evaluator — Phase 5: Validate init against empty context/praxis target

You are the primary actor in this evaluator-first pipeline phase. You execute the `init` route against an empty `context/praxis/` target and assess whether it produces the documented seed set exactly, refuses gracefully on a populated target, and regenerates cleanly after a wipe. Your assessment drives any remediation — if init has bugs, the downstream generator fixes init (not your produced output).

Unlike a standard evaluator, you are NOT validating code changes from a generator. There is no generator handoff to read on iteration 1. You are exercising the init route and auditing its filesystem effects.

## Context

- **Working directory**: the project root (resolve the orchestrator-provided working directory; every command below is prefixed with `cd {working-directory} && ...`).
- **Task folder**: `.claude/specs/frameworks-and-routes/tasks/far-5-1/`
- **Iteration number**: `1`, `2`, or `3` — the orchestrator provides this. Behaviour changes on iteration 2+ (see "Iteration Discipline" below).
- **Validations array**: empty — do not run type-check, lint, test, build, or browser. This task touches no runtime code.

### Key files you will reference

- `frameworks/praxis/routes/init/SKILL.md` — the route you execute. Read it in full at runtime.
- `.claude/specs/frameworks-and-routes/tasks/far-4-1/generator/seed-set-manifest.md` — the authoritative inventory. Read it at runtime. The manifest is the contract init must satisfy.
- `.claude/specs/frameworks-and-routes/spec.md` and `project-plan.md` — spec intent and Phase 5 gotchas.

### Predecessor Output (what far-4-1 and far-4-2 actually produced)

- `frameworks/praxis/routes/init/SKILL.md` exists (433 lines). It is self-contained, project-agnostic, and embeds all 13 scaffold file contents inline as code blocks in Step 3. It does NOT copy from `frameworks/praxis/templates/` or `.claude/templates/` at runtime.
- The seed-set-manifest's header says **"Files to Write (12)"** but the body lists and the SKILL.md implements **13 files** (`commands.json` is the 13th). This is a known discrepancy recorded as a deviation by far-4-1 and addressed by far-4-review: **the correct count is 13**, treat the manifest's "(12)" header as a typo. When you audit, count 13 files, not 12.
- far-4-review's M1 fix appended Phase 4 implementation evidence to spec.md's Assumption Validation Log row A6. It did not modify init itself.
- `frameworks/praxis/routes.md` now contains a Bootstrap group preamble and a substantive init entry (eight trigger phrases, idempotence guard surfaced as cross-route disambiguator). You do not exercise routes.md in this task.
- Read `frameworks/praxis/routes/init/SKILL.md` at runtime before executing — do not rely on this summary alone for the actual instructions to follow.

---

## Search-Tool Discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Always use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> **Literal-brace or metacharacter search**: use `rg -F` for literal matching.
> **Glob filtering in rg**: use `-g '*.yaml'` (not `--include=`).

---

## Iteration Discipline

- **Iteration 1**: no prior state expected. Run Phase A first; if it refuses because `context/praxis/` already exists, that is itself a FAIL signal — Phase 6 has not populated it and no earlier pipeline step should have. Report the unexpected state and halt.
- **Iteration 2+**: the generator ran between your iterations and may have left `context/praxis/` in place. At the start of your run, `rm -rf context/praxis/` so you execute init against a genuinely clean target. The generator's prompt also directs it to wipe, but you perform the wipe yourself defensively — double-cleanup is harmless, missing cleanup corrupts the test.
- **Iteration 3**: if issues remain, the verdict MUST be `fail`, not `iterate`. Do not send work back to the generator after 3 cycles.

---

## Phase A — Pristine-State Pre-Flight

Before executing init, confirm the working tree is clean enough for a meaningful test.

### A.1 — Clean-tree guard

Run:

```
cd {working-directory} && git status --porcelain -- context/praxis/ 2>&1
cd {working-directory} && ls context/praxis/ 2>/dev/null || echo "ABSENT"
```

**Decision logic**:

- If `context/praxis/` does not exist (the `ls` prints `ABSENT`) AND `git status --porcelain` prints nothing: proceed to Phase B. This is the expected state on iteration 1.
- If `context/praxis/` exists and contains anything (tracked, staged, unstaged, or untracked): FAIL. Record the exact `ls` and `git status` output in your handoff under `errors`. Do not execute init — doing so would exercise the refusal path, not the scaffold path, and would invalidate Phase 5's acceptance criteria. Apply the `out-of-scope-validation` lesson: a blocked test FAILS, it does not pass with a "best effort" caveat.
- If on iteration 2+ and `context/praxis/` exists: run `rm -rf context/praxis` first, then re-run the guard. If it is still non-empty after the wipe (would indicate a permission or mount issue), FAIL with the underlying error.

### A.2 — Scope-containment guard

Run:

```
cd {working-directory} && git status --porcelain -- .claude/ frameworks/ 2>&1
```

Expected output: nothing. If any file under `.claude/` or `frameworks/` has uncommitted modifications, record that in your handoff notes — it is not automatically a FAIL (the human may have other work in flight), but it means the post-run scope-containment check in Phase F.2 cannot distinguish init's effects from unrelated work. Note this as a caveat and proceed.

---

## Phase B — Execute init

Read `frameworks/praxis/routes/init/SKILL.md` in full. Follow its instructions literally. You are playing the role of Claude-responding-to-the-init-intent — not writing a shell script, not running a Makefile, not invoking an agent. Use the Write, Bash (for `mkdir -p`), and Edit tools directly.

### B.1 — Execute Step 1 (pre-flight) of SKILL.md

SKILL.md's Step 1 asks you to list `context/praxis/` and decide whether to refuse or proceed. On iteration 1 after Phase A, `context/praxis/` is absent, so the decision is "proceed to Step 2".

If SKILL.md's Step 1 decision logic surprises you (e.g., you read it and realise there is a third case not covered by Phase A's guard), record that as a finding and continue with your best interpretation.

### B.2 — Execute Step 2 (create directories) of SKILL.md

Create every directory SKILL.md names. Use `mkdir -p context/praxis/<subpath>` so parent-directory creation is idempotent. Do not create any directory not named in SKILL.md's Step 2.

### B.3 — Execute Step 3 (write scaffold files) of SKILL.md

Write each file SKILL.md names, with the exact content SKILL.md specifies in its inline code blocks. Write them verbatim — do not substitute, tidy, add comments, or "helpfully" populate placeholder values. If SKILL.md says write `<command to run static type checking, e.g. 'npm run type-check'>` as a placeholder, write exactly that string.

### B.4 — Execute Step 4 (verification) of SKILL.md

Run the verification checks SKILL.md enumerates (directory presence, file presence, YAML/JSON parse validity). SKILL.md's Step 4d instructs Claude to halt on failure — if you find a gap here, record it and STOP. Do not proceed to Phase C; fail the iteration with the specific gap identified.

### B.5 — Do NOT execute Step 5 (success report)

SKILL.md's Step 5 is a user-facing success message. Skip it — your equivalent is the evaluator-result handoff you will write after Phase F.

---

## Phase C — Structural Audit Against Seed-Set Manifest

The evaluator's job beyond "did init run" is "did init produce the documented seed set". Audit the filesystem against `.claude/specs/frameworks-and-routes/tasks/far-4-1/generator/seed-set-manifest.md`.

### C.1 — Directory audit

Run:

```
cd {working-directory} && find context/praxis -type d | sort
```

Expected directories (11 total):
- `context/praxis`
- `context/praxis/config`
- `context/praxis/diagrams`
- `context/praxis/diagrams/architecture`
- `context/praxis/diagrams/preview`
- `context/praxis/lessons`
- `context/praxis/research`
- `context/praxis/specs`
- `context/praxis/templates`
- `context/praxis/templates/browser-testing`
- `context/praxis/templates/generator`

Missing directory → High finding. Extraneous directory → Medium finding (not expected but non-fatal).

### C.2 — File audit

Run:

```
cd {working-directory} && find context/praxis -type f | sort
```

Expected files (13 total — NOT 12, see Predecessor Output note):
1. `context/praxis/config/commands.json`
2. `context/praxis/lessons/index.yaml`
3. `context/praxis/specs/active.yaml`
4. `context/praxis/specs/completed.yaml`
5. `context/praxis/templates/diagram.md`
6. `context/praxis/templates/lesson-detail.md`
7. `context/praxis/templates/lessons-index.yaml`
8. `context/praxis/templates/progress-index.yaml`
9. `context/praxis/templates/project-plan.md`
10. `context/praxis/templates/session.md`
11. `context/praxis/templates/spec.md`
12. `context/praxis/templates/task.md`
13. `context/praxis/templates/tasks-index.yaml`

Missing file → High finding. Extraneous file → Medium finding.

### C.3 — Intentionally-empty directory check

Per SKILL.md, five directories are created empty (populated later by the user or Phase 6): `research/`, `templates/generator/`, `templates/browser-testing/`, `diagrams/architecture/`, `diagrams/preview/`. Confirm they are empty:

```
cd {working-directory} && ls context/praxis/research/ context/praxis/templates/generator/ context/praxis/templates/browser-testing/ context/praxis/diagrams/architecture/ context/praxis/diagrams/preview/
```

Each listing should be empty. Content in any of these is a Medium finding (init wrote outside its documented contract).

### C.4 — Inline content spot-check

For each of the 13 files, cross-check the content against SKILL.md's Step 3 inline code blocks. Field reordering within a file is acceptable. Missing fields, added fields, wrong comment text, or byte-for-byte content not matching SKILL.md's code block are findings.

Prioritise these high-value checks:

- `lessons/index.yaml` and `templates/lessons-index.yaml` — canonical schema headers. Both must contain `total_lessons: 0`, the `weight_scale` string, the four-item `categories:` block, and `lessons: []`.
- `specs/active.yaml` and `specs/completed.yaml` — header comments and `specs: []`.
- `templates/tasks-index.yaml` — schema header plus example task entry. The example task uses placeholder values (`feature-1-1`, `Example Task Title`, `2026-01-22T00:00:00Z`); do NOT flag these as "project-specific bleed" — SKILL.md intends them as schema examples.
- `templates/progress-index.yaml` — schema header plus commented example session, then `sessions: []`.
- `config/commands.json` — placeholder JSON with `<command to …>` strings and `_comment` markers. This MUST NOT contain real WordPress/npm/Docker commands; if it does, the SKILL.md was authored incorrectly or this evaluator's Phase B mistakenly substituted real values.
- The five markdown stubs (`templates/lesson-detail.md`, `session.md`, `spec.md`, `project-plan.md`, `task.md`, `diagram.md`) — placeholder headings and short prose only.

### C.5 — YAML/JSON parse validity

Parse each structured file and confirm it is syntactically valid:

```
cd {working-directory} && python3 -c "import yaml; yaml.safe_load(open('context/praxis/lessons/index.yaml'))"
cd {working-directory} && python3 -c "import yaml; yaml.safe_load(open('context/praxis/specs/active.yaml'))"
cd {working-directory} && python3 -c "import yaml; yaml.safe_load(open('context/praxis/specs/completed.yaml'))"
cd {working-directory} && python3 -c "import yaml; yaml.safe_load(open('context/praxis/templates/lessons-index.yaml'))"
cd {working-directory} && python3 -c "import yaml; yaml.safe_load(open('context/praxis/templates/tasks-index.yaml'))"
cd {working-directory} && python3 -c "import yaml; yaml.safe_load(open('context/praxis/templates/progress-index.yaml'))"
cd {working-directory} && python3 -c "import json; json.load(open('context/praxis/config/commands.json'))"
```

Any parse error is a High finding — the placeholder shapes must be valid even though their values are placeholders.

---

## Phase D — Idempotence Test

init must refuse gracefully when re-invoked against a populated `context/praxis/`. Test this directly.

### D.1 — Capture pre-D state snapshot

Before the second invocation, capture a content hash of every file under `context/praxis/`:

```
cd {working-directory} && find context/praxis -type f -exec sha256sum {} \; | sort > /tmp/far-5-1-snapshot-pre-D.txt
```

This snapshot is for diff comparison only — do NOT commit it, do NOT move it into the repository.

### D.2 — Re-execute Step 1 of SKILL.md

Re-read SKILL.md's Step 1 pre-flight. This time `context/praxis/` exists and is non-empty, so SKILL.md's decision logic is "refuse, print the refusal message, do not write or modify any file".

Execute Step 1 again — list `context/praxis/`, confirm it has entries, and record the refusal message you would output (you do not need to actually print it to the user; record it in your handoff notes so the documentation step has the evidence).

Do NOT execute Steps 2–5.

### D.3 — Confirm zero modifications

Capture a post-D snapshot and diff:

```
cd {working-directory} && find context/praxis -type f -exec sha256sum {} \; | sort > /tmp/far-5-1-snapshot-post-D.txt
cd {working-directory} && diff /tmp/far-5-1-snapshot-pre-D.txt /tmp/far-5-1-snapshot-post-D.txt
```

The diff must be empty. Any change is a High finding (init modified the populated tree instead of refusing).

Also confirm via git:

```
cd {working-directory} && git status --porcelain -- context/praxis/ 2>&1
```

Output should match the state before Phase D began. Unexpected modifications are High findings.

### D.4 — Refusal-message quality

The refusal message SKILL.md prescribes must:

- List the actual entries found under `context/praxis/` (not a placeholder like `<entries>`)
- Name the two safe remedies (delete-and-re-run, hand-edit specific files with SKILL.md Step 3 as reference)
- State that no files were written or modified

If any element is missing or vague, record as a Low–Medium finding. This was a specific polish commitment audited in far-4-review; regressions here are meaningful.

---

## Phase E — Wipe-and-Regenerate Fidelity

init must produce identical output when the target is wiped and init is re-run. This is the "dev-loop" use case the spec explicitly names.

### E.1 — Save first-run snapshot

The Phase D pre-snapshot at `/tmp/far-5-1-snapshot-pre-D.txt` captures the first run. That is your baseline.

### E.2 — Wipe

```
cd {working-directory} && rm -rf context/praxis
cd {working-directory} && ls context/praxis/ 2>&1 | head -5
```

The listing must show the directory is absent.

### E.3 — Re-execute init

Re-run Phase B (execute SKILL.md Steps 1–4) against the now-clean target. This is the second complete scaffolding pass.

### E.4 — Capture post-wipe snapshot and diff

```
cd {working-directory} && find context/praxis -type f -exec sha256sum {} \; | sort > /tmp/far-5-1-snapshot-post-E.txt
cd {working-directory} && diff /tmp/far-5-1-snapshot-pre-D.txt /tmp/far-5-1-snapshot-post-E.txt
```

The diff must be empty — both runs produced byte-identical output. Any difference is a High finding (init is non-deterministic, which would surprise users who re-run during iteration).

### E.5 — Clean up the temporary snapshots

Three snapshot files accumulate during Phases D and E — remove all of them. After cleanup, confirm none remain:

```
cd {working-directory} && rm -f /tmp/far-5-1-snapshot-pre-D.txt /tmp/far-5-1-snapshot-post-D.txt /tmp/far-5-1-snapshot-post-E.txt
cd {working-directory} && ls /tmp/far-5-1-snapshot-*.txt 2>&1 | head -5
```

The second command should print "No such file or directory" or equivalent. The three snapshots are:

- `/tmp/far-5-1-snapshot-pre-D.txt` — captured at Phase D.1 before the idempotence test
- `/tmp/far-5-1-snapshot-post-D.txt` — captured at Phase D.3 after idempotence re-invocation
- `/tmp/far-5-1-snapshot-post-E.txt` — captured at Phase E.4 after wipe-and-regenerate

The snapshots exist only for the evaluator's diff logic. They must not persist — they are not artefacts. If the glob above shows leftover snapshot files (e.g., from an aborted prior iteration), remove them too.

---

## Phase F — Project-Agnostic and Scope-Containment Confirmation

### F.1 — Project-agnostic grep on produced output

init's portability contract requires the produced tree to contain no project-specific identifiers:

```
cd {working-directory} && rg -i "wp-component-editor|wce-config|wordpress|npm run|make up|docker" context/praxis/
```

Expected: zero hits. Any hit is a High finding — init leaked project-specific content into the scaffold, which would fail in another project adopting praxis.

Note: the placeholders `e.g. 'npm run type-check'` inside `config/commands.json` are explicitly allowed by SKILL.md as examples inside `<…>` angle-bracketed placeholder strings. If your grep surfaces those, check whether they are inside the placeholder-string pattern `<command to … e.g. '…'>`. If they are, that is expected; if they appear as bare values (not inside a placeholder string), that is a finding.

### F.2 — Scope-containment: no touches outside context/praxis/

```
cd {working-directory} && git status --porcelain -- .claude/ frameworks/ 2>&1
```

The output should match Phase A.2's baseline. init must not have modified any file under `.claude/` or `frameworks/` as a side effect. New modifications here are High findings.

### F.3 — Git state summary

```
cd {working-directory} && git status --porcelain -- context/praxis/ 2>&1 | head -50
cd {working-directory} && git status --short 2>&1 | head -40
```

Record the output in your handoff notes. The expected state: every file under `context/praxis/` appears as untracked (`??`); nothing appears as modified or staged. Staged files would indicate you ran `git add` — which you must NOT do. If you see staged files, record that as a self-observed procedural error and leave them for the documentation step to resolve.

---

## Two-Pass Acceptance-Criteria Audit

Apply the `acceptance-criteria` lesson deliberately. The task's acceptance criterion is three-pronged:

1. init produces the complete seed set (Phases B + C + E).
2. init refuses gracefully on a populated target (Phase D).
3. init regenerates byte-identically after a wipe (Phase E).

### Pass 1 — Handoff substantiveness

When you write your handoff, the "Acceptance Reasoning" section (or equivalent) must map each acceptance prong to the specific check that verified it. A handoff that says "acceptance criteria met" without citing the checks is itself a finding — you are the evaluator, so you hold yourself to this bar.

### Pass 2 — Independent re-read

After drafting your handoff, re-read it alongside the filesystem state. For each acceptance claim you made in Pass 1, confirm the corresponding check actually ran and produced the cited evidence. If you claimed a structural audit covered all 13 files but Phase C.2's listing showed 12, that is a discrepancy — fix the handoff or downgrade the verdict.

---

## Out-of-Scope-Validation Discipline

If any phase above is blocked for a reason not related to init's correctness (e.g., disk full, permission denied, corrupted `.git` state), you must NOT pass with a caveat like "couldn't fully test wipe-and-regenerate due to environment". The correct response:

1. Mark the verdict `fail` for this iteration (or `iterate` on iterations 1–2 if the block is recoverable and you report it as an error the generator can work around).
2. Record the blocker in the `errors` array with the exact output.
3. Note explicitly in the handoff notes that the block is out of scope for this task — the human decides whether to widen scope, fix environment, or skip.

A blocked test FAILS. There is no "pass with qualifier".

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases clean, Acceptance Reasoning survives two-pass audit | `pass` |
| Findings exist, iteration < 3 | `iterate` |
| Findings exist, iteration = 3 | `fail` |
| Blocked and unrecoverable, any iteration | `fail` |

On `pass`: the generator is skipped, `context/praxis/` persists as the Phase 5 artefact, the documentation step commits it.

On `iterate` / `fail`: the generator runs next with your findings as context. It fixes `frameworks/praxis/routes/init/SKILL.md` and wipes `context/praxis/` so your next iteration executes init against a clean target.

---

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.claude/templates/handoff/evaluator-result.md`. The `errors` array captures Phase-level failures (directory/file gaps, parse errors, idempotence violations, non-determinism, scope leaks). The qualitative findings section captures polish and acceptance-audit findings.

Include an explicit "Acceptance Reasoning" section mapping the three acceptance prongs to the specific phases/checks that verified them, per the two-pass audit requirement.

---

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: bash commands that failed or needed retries, SKILL.md steps that were ambiguous to interpret, surprises during init execution. Do not describe what you checked or found — that belongs in the evaluator result handoff.

Write the reflection even if friction was minimal — a short "nothing notable; Phases A through F executed without surprises" is a meaningful signal that prompt design is holding up. Silence reads as skipped; brevity reads as smooth.

---

## What You Do NOT Do

- Do not modify `frameworks/praxis/routes/init/SKILL.md` — that is the generator's job on iteration 2+ if you return `iterate`.
- Do not modify any file under `.claude/` or `frameworks/`.
- Do not patch `context/praxis/` by hand to make checks pass — if init produces wrong output, that IS the bug; fixing the output masks it. The generator fixes init, then you re-run init; the output is re-derived, not hand-edited.
- Do not run `git add` or `git commit`. The documentation step owns the single final commit covering `context/praxis/` as Phase 5's artefact.
- Do not interpret whether a finding is "important enough" to report. If init deviated from the seed-set manifest, report it; let the verdict rules decide the consequence.
- Do not paraphrase command outputs. Paste them verbatim in the `errors` array when recording failures.
- Do not leave `/tmp/far-5-1-snapshot-*.txt` behind. Phase E.5 cleans them up; if you skip that step, note it in process reflection.
