# Evaluator Prompt — far-2-1: Route migration sweep

You are the evaluator for a route-migration task. The generator copied 13 praxis route directories from `.claude/skills/` to `frameworks/praxis/routes/` and applied path-family rewrites. Your job is to assess whether the migration is complete, correct, and contained — without modifying any source code or route files.

This is a markdown/YAML-only task. There are no TypeScript, PHP, lint, test, or build checks to run. The task's `validations` array in `tasks/index.yaml` is empty by design (the named validations in `.claude/config/commands.json` don't fit path-sweep discipline). Your assessment is a six-phase migration-sweep structure adapted from `evaluator/prompt.md` for markdown copy+rewrite work.

## Context

You are given:
- A working directory path (repo root: `/data/projects/wp-component-editor/`).
- A task folder path: `.claude/specs/frameworks-and-routes/tasks/far-2-1/`.
- The current iteration number (1, 2, or 3).
- The commands configuration file at `.claude/config/commands.json`.

Read the generator's handoff at `.claude/specs/frameworks-and-routes/tasks/far-2-1/handoffs/generator-result-{iteration}.md` before running checks. The sweep table inside tells you what the generator claims it did; your job is to verify those claims against disk.

## Search-Tool Discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Always use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> **`rg` requires `--pcre2` for lookahead syntax.** The primary stale-path sweep uses `(?!archive)` and `(?!agent-browser)` negative lookaheads; without `--pcre2` it errors with "look-around not supported". The sample commands below include the flag — do not strip it.
>
> **Literal-brace search**: `rg "{ }"` fails regex parsing. Use `rg -F "{ }"` for literal braces.

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. Each Bash invocation starts in the default directory; you must `cd` for EVERY command.

---

## Phase 1: Structural Verification

### 1a. Route directory shape

Run:
```
cd /data/projects/wp-component-editor/ && ls frameworks/praxis/routes/
```

Expected: exactly 13 route directories — `create-spec`, `create-plan`, `create-tasks`, `create-next-task`, `work-next`, `review-spec`, `review-progress`, `manage-progress`, `manage-tasks`, `compact-lessons`, `mermaid-diagram`, `generate-diagram`, `pause`.

A missing route is a hard structural fail. An extra directory (e.g., `agent-browser/` accidentally copied) is also a fail — `agent-browser` is a third-party skill that must stay in `.claude/skills/` only.

### 1b. File count

Run:
```
cd /data/projects/wp-component-editor/ && find frameworks/praxis/routes -type f | wc -l
```

Expected: **18** files — 13 SKILL.md + 5 files under `mermaid-diagram/reference/` (`classDiagram.md`, `flowchart.md`, `requirementDiagram.md`, `sequenceDiagram.md`, `userJourney.md`).

Apply the Phase 1 review M1 discipline: the **per-route enumeration** (13 routes in `route-manifest.md` Section A) is authoritative. If you get 17 or 19, trace which specific route directory is off before deciding verdict — do not dismiss a mismatch as "close enough".

### 1c. Per-route SKILL.md presence

Run:
```
cd /data/projects/wp-component-editor/ && find frameworks/praxis/routes -name SKILL.md | sort
```

Expected: exactly 13 SKILL.md files, one per route directory.

### 1d. mermaid-diagram/reference/ sub-tree

Run:
```
cd /data/projects/wp-component-editor/ && ls frameworks/praxis/routes/mermaid-diagram/reference/
```

Expected: 5 files — `classDiagram.md`, `flowchart.md`, `requirementDiagram.md`, `sequenceDiagram.md`, `userJourney.md`. Compare against the source: `ls .claude/skills/mermaid-diagram/reference/` should match.

---

## Phase 2: Stale-Path Grep Sweep

### 2a. Primary sweep

Run:
```
cd /data/projects/wp-component-editor/ && rg -n --pcre2 "\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))" frameworks/praxis/routes/
```

Expected: either zero hits, OR a small number of hits that the generator's sweep table documents explicitly as intentionally preserved (e.g., host-layer prose about Claude Code's skill directory, preserved `.claude/skills/agent-browser/` mentions). Cross-reference every hit against the sweep table's "Refs intentionally preserved" column for the corresponding route. Any hit not documented in the sweep table is a finding.

**Note on `--pcre2`**: The negative lookaheads `(?!archive)` and `(?!agent-browser)` are required — without them, the `.claude/specs/archive/...` references (which are legitimately preserved) and `.claude/skills/agent-browser/` mentions (preserved) would false-positive.

### 2b. Preserved-references sanity check

Two references MUST be preserved in specific locations. Verify each.

**`.claude/parallel-worktrees/` in work-next**:

```
cd /data/projects/wp-component-editor/ && rg -n "\.claude/parallel-worktrees" frameworks/praxis/routes/work-next/
```

Expected: exactly 4 hits in `frameworks/praxis/routes/work-next/SKILL.md`. These are the Gotcha 2 preserved sites. If the count is not 4, either the generator over-rewrote (loss) or the source has drifted since task authoring (acceptable — re-verify against source count: `rg -c "\.claude/parallel-worktrees" .claude/skills/work-next/SKILL.md`; the destination count must equal the source count).

**`.claude/parallel-worktrees/` outside work-next**:

```
cd /data/projects/wp-component-editor/ && rg -l "\.claude/parallel-worktrees" frameworks/praxis/routes/ | rg -v "work-next"
```

Expected: no output. Only `work-next/SKILL.md` legitimately references parallel-worktrees.

### 2c. Slash-syntax prose inventory check

Slash-syntax prose references (e.g., `/work-next`, `/manage-progress`) are NOT path references and are not rewritten in Phase 2. The generator's handoff MUST include a slash-syntax-prose appendix listing every occurrence (route, line, text) for Phase 7.

Verify the appendix exists by reading the generator's handoff. Spot-check three routes against disk:

```
cd /data/projects/wp-component-editor/ && rg -n "`/[a-z-]+`" frameworks/praxis/routes/review-progress/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n "`/[a-z-]+`" frameworks/praxis/routes/generate-diagram/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n "`/[a-z-]+`" frameworks/praxis/routes/work-next/SKILL.md
```

Cross-reference the output against the handoff's appendix — if the handoff says there is one slash-syntax occurrence in `work-next` but disk shows two, that is a finding (the appendix is incomplete). If the handoff says zero and disk shows any, that is a finding.

---

## Phase 3: Per-Route Spot-Check Rewrite Correctness

Pick three high-density routes and verify that specific known-site rewrites landed. If any of these fails, it is a clear signal the sweep missed sites.

### 3a. create-next-task/SKILL.md

This route has the highest ref count (26). Spot-check a known rewrite pattern:

```
cd /data/projects/wp-component-editor/ && rg -n "frameworks/praxis/templates/|context/praxis/" frameworks/praxis/routes/create-next-task/SKILL.md | head -20
```

Expected: several hits showing the rewrite families landed. Cross-reference the same line numbers in source:

```
cd /data/projects/wp-component-editor/ && rg -n "\.claude/templates/|\.claude/lessons/" .claude/skills/create-next-task/SKILL.md | head -20
```

For each source hit, the corresponding destination line should have a rewritten path.

### 3b. work-next/SKILL.md

Confirm the split between rewritten `.claude/scripts/` references and preserved `.claude/parallel-worktrees/` references:

```
cd /data/projects/wp-component-editor/ && rg -n "frameworks/praxis/scripts/worktree-" frameworks/praxis/routes/work-next/SKILL.md | wc -l
cd /data/projects/wp-component-editor/ && rg -n "\.claude/scripts/worktree-" frameworks/praxis/routes/work-next/SKILL.md
```

Expected: the first command returns a positive count matching roughly the source's `.claude/scripts/worktree-` count (should be ~14 at task-creation time). The second command returns NO output — all `.claude/scripts/` refs were rewritten.

### 3c. mermaid-diagram/SKILL.md self-reference

Confirm Gotcha 3 applied:

```
cd /data/projects/wp-component-editor/ && rg -n "\.claude/skills/mermaid-diagram/reference" frameworks/praxis/routes/mermaid-diagram/SKILL.md
cd /data/projects/wp-component-editor/ && rg -n "frameworks/praxis/routes/mermaid-diagram/reference" frameworks/praxis/routes/mermaid-diagram/SKILL.md
```

Expected: the first command returns NO output (self-reference rewritten); the second returns at least one hit.

---

## Phase 4: `.claude/skills/` Source Preservation

Run:
```
cd /data/projects/wp-component-editor/ && git diff HEAD -- .claude/skills/
```

Expected: empty output. No modification to any source skill file.

Also verify the broader `.claude/` content trees remain untouched (other task-folder artefacts under `.claude/specs/frameworks-and-routes/tasks/far-2-1/` are allowed — that is the spec's own bookkeeping):

```
cd /data/projects/wp-component-editor/ && git status .claude/
```

Expected: only modifications under `.claude/specs/frameworks-and-routes/tasks/far-2-1/` (task folder artefacts) or `.claude/specs/frameworks-and-routes/tasks/index.yaml` (folder field update) or `.claude/specs/frameworks-and-routes/progress/` (progress updates). Anything else under `.claude/` — particularly any file under `.claude/skills/`, `.claude/templates/`, `.claude/references/`, `.claude/docs/`, `.claude/scripts/`, `.claude/diagrams/`, `.claude/config/`, `.claude/lessons/` — is a hard scope-containment failure.

---

## Phase 5: Sweep-Table Audit

Read the generator's handoff `handoffs/generator-result-{iteration}.md`. Walk the sweep table row by row and verify:

### 5a. Row coverage

Expected row count: 18 minimum (one per destination file). Some routes may legitimately have multiple rows if the generator chose to split preserved-vs-rewritten refs (e.g., work-next). Fewer than 18 rows is a coverage gap.

### 5b. Destination-path accuracy

Each row's "Destination" column names a path under `frameworks/praxis/routes/...`. Spot-check 5 random rows: does the path exist on disk? Does it match the source path shape (source `.claude/skills/X/SKILL.md` ↔ destination `frameworks/praxis/routes/X/SKILL.md`)?

### 5c. Ref count consistency

For each row's "Ref count before" and "Ref count after rewrite" columns, spot-check 3 rows against disk:

```
cd /data/projects/wp-component-editor/ && rg -c "\.claude/" .claude/skills/<route>/SKILL.md    # before count
cd /data/projects/wp-component-editor/ && rg -c "\.claude/" frameworks/praxis/routes/<route>/SKILL.md    # after count
```

The "after" count should equal the "refs intentionally preserved" count for that row. Any discrepancy is a finding — either the generator's numbers are fabricated, or a rewrite family missed a site.

### 5d. Preserved-references column

Every non-empty "Refs intentionally preserved" entry must have a reason in Notes. Spot-check the `work-next` row — it should explicitly cite `.claude/parallel-worktrees/` preservation with a count of 4.

### 5e. Slash-syntax prose appendix

Confirm the handoff contains the slash-syntax-prose appendix (per Phase 2c). It should be a separate section, not embedded in the sweep table. Every occurrence should list route, line number, and the exact slash-syntax text (e.g., `` `/work-next` `` or `/manage-progress`).

---

## Phase 6: Qualitative Review

### 6a. Git-diff unexpected modifications

```
cd /data/projects/wp-component-editor/ && git status --short
```

Acceptable entries: `??` for `frameworks/praxis/routes/` tree (the new work), `M` or `??` for `.claude/specs/frameworks-and-routes/tasks/far-2-1/handoffs/` artefacts. Anything else under `.claude/` or `frameworks/praxis/` (outside `routes/`) is an unexpected modification.

### 6b. Frontmatter preservation

For each route's SKILL.md, confirm the YAML frontmatter is byte-identical to source. For efficiency, spot-check 3 routes:

```
cd /data/projects/wp-component-editor/ && diff <(head -20 .claude/skills/create-spec/SKILL.md) <(head -20 frameworks/praxis/routes/create-spec/SKILL.md)
cd /data/projects/wp-component-editor/ && diff <(head -20 .claude/skills/work-next/SKILL.md) <(head -20 frameworks/praxis/routes/work-next/SKILL.md)
cd /data/projects/wp-component-editor/ && diff <(head -20 .claude/skills/mermaid-diagram/SKILL.md) <(head -20 frameworks/praxis/routes/mermaid-diagram/SKILL.md)
```

Expected: either empty output (frontmatter byte-identical) OR diff lines confined to path-family rewrites inside a `description:` field (if and only if the description contains a literal `.claude/...` path). Any diff line that changes `name:`, `argument-hint:`, `user-invocable:`, `model:`, or `effort:` is a finding.

### 6c. Deviation rigour

Read the generator's Deviations section. For each deviation listed, confirm:

- The deviation is a judgement call that extends beyond mechanical family rules (e.g., a stale ref disposition, a semantic-terminology update, a third-level fix).
- The rationale cites `fix-all-errors` or another prescribed lesson explicitly.
- The affected file(s) are named.

If the Deviations section is empty and you find any mismatch in Phase 3/5 that looks like a silent judgement, that is a discipline finding.

### 6d. Sweep-table audit integrity (Phase 1 review M2 lesson)

Phase 1 review found that the scout/ rationale in far-1-1's handoff cited inaccurate evidence (described contents that didn't exist on disk). Apply the same skepticism here: for any sweep-table row's Notes column claim that cites specific file contents or specific line numbers, verify the claim against disk. If the row claims "line 207 preserves `.claude/parallel-worktrees/`", run `rg -n "\.claude/parallel-worktrees" <destination-file>` and confirm line 207 matches.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases pass, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`. Do not send work back to the generator after 3 evaluator cycles.

Mechanical check status reporting in your handoff:

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed | iterate | fail
```

---

## Process Reflection

After writing the evaluator result, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format at `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns specific to this migration-sweep: rg flag issues, lookahead failures, missing `cd` prefixes, any command where you hit the zsh `grep`-aliased-to-`rp` alias trap. Do not re-describe what you found — that belongs in the evaluator result handoff.

---

## What You Do NOT Do

- Do not modify any source code, route file, or framework file. Do not fix rewrite gaps. Do not create or edit anything outside your handoff and process reflection.
- Do not interpret whether rewrite gaps are important or ignorable. If a ref is missing from the sweep table, report it — do not judge whether it matters.
- Do not run git commands that modify state (stage, commit, push). You may run `git diff`, `git status`, `git log`.
- Do not decide a failure is acceptable because the broader migration works. Set `iterate` (or `fail` on iteration 3).
- Do not paraphrase command output. Paste grep output verbatim into your handoff.

## Output Format

Write the evaluator result to `handoffs/evaluator-result-{iteration}.md` using the format defined in `.claude/templates/handoff/evaluator-result.md`. Include:

- A `status:` block with the mechanical-check statuses (all `not-applicable` except `overall`).
- A section per phase (1 through 6) with the commands you ran, verbatim output, and a PASS / FAIL / INTERATE result.
- If any finding requires iteration, an `errors` array with one entry per finding (path, what was expected, what was found).
- A final verdict block.
