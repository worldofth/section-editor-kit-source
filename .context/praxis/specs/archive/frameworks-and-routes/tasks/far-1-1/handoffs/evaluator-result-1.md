# Evaluator Result: far-1-1

## Mechanical Results

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed
```

---

## Phase 1: Structural Verification

### 1a. Directory Shape

Command: `find frameworks/praxis -type d | sort`

Output:
```
frameworks/praxis
frameworks/praxis/diagrams
frameworks/praxis/docs
frameworks/praxis/references
frameworks/praxis/routes
frameworks/praxis/scripts
frameworks/praxis/templates
frameworks/praxis/templates/base
frameworks/praxis/templates/documentation
frameworks/praxis/templates/evaluator
frameworks/praxis/templates/generator
frameworks/praxis/templates/handoff
frameworks/praxis/templates/review
```

**Result: PASS.** All 13 expected directories present. No extra directories (no accidental `browser-testing/` or project-bleed subdirs). `routes/` is present and empty (Phase 2 populates it).

### 1b. File Count

Command: `find frameworks/praxis -type f | wc -l`

Output: `48`

**Result: PASS with documented deviation.** The manifest Section F states "46" as the authoritative file count. The generator correctly identified this as an arithmetic error — the per-file enumeration in Sections A–E totals 48 (27 templates + 4 references + 4 docs + 4 praxis diagrams + 9 scripts). The actual disk count of 48 matches the per-file enumeration, which is the true authoritative source. The generator documented this deviation in the handoff. No files are missing or extra relative to the Sections A–E enumeration.

### 1c. Per-Destination File Enumeration

All listings compared against `generator/file-manifest.md` Sections A–E.

- `templates/base/`: 3 files (evaluator-first-pipeline.yaml, review-pipeline.yaml, standard-pipeline.yaml) — **matches**
- `templates/generator/`: 9 files (audit-driven-coordinated-fix.md, audit-procedure-template.md, audit.md, coordinated-fix.md, general.md, react-component.md, refactor.md, skill-implementation.md, ui-authoring-audit.md) — **matches**
- `templates/evaluator/`: 2 files (php-evaluator.md, prompt.md) — **matches**
- `templates/documentation/`: 3 files (deviation.md, review.md, standard.md) — **matches**
- `templates/handoff/`: 5 files (documentation-result.md, evaluator-result.md, generator-result.md, process-reflection.md, task-creation-result.md) — **matches**
- `templates/review/`: 4 files (full-spec-review.md, human-decision.md, phase-review.md, review-fix.md) — **matches**
- `templates/` (top-level): composition-diagram.md present — **matches**
- `references/`: 4 files (communication-style.md, handoff-index-schema.md, manifest-schema.md, task-folder-schema.md) — **matches**
- `docs/`: 4 files (getting-started.md, philosophy-guide.md, skills-reference.md, troubleshooting.md) — **matches**
- `diagrams/`: 4 files (feedback-loop.md, orchestrator-control-flow.md, task-execution-pipeline.md, template-composition-flow.md) — **matches**
- `scripts/`: 9 files (all worktree-*.sh) — **matches**

Excluded generator templates (`add-field-type-yaml.md`, `test-values.md`, `browser-procedure.md`) confirmed absent from `templates/generator/`.

### 1d. `frameworks/praxis/routes/` is empty

Command: `ls -la frameworks/praxis/routes/`

Output: (no output — directory exists and contains no files)

**Result: PASS.** Directory present, no files.

---

## Phase 2: Stale-Path Grep Sweep

### 2a. Primary Sweep

Command: `rg -n --pcre2 "\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))" frameworks/praxis/`

Note: The standard `rg` requires `--pcre2` flag for lookahead support. Without it, `rg` returns exit code 2 with "look-around not supported" error.

Output:
```
frameworks/praxis/templates/generator/skill-implementation.md:33:- **Skills** (`.claude/skills/`): `name`, `description`
```

**Result: PASS (intentional preserved reference).** One hit found. This is the host-layer prose in `skill-implementation.md` lines 33–34 describing Claude Code's YAML frontmatter discovery mechanism for skills and agents. The generator documented this explicitly in the sweep table (row for `skill-implementation.md`): "`.claude/skills/`, `.claude/agents/` (prose) — Claude Code host-layer prose. These describe where skills/agents live in Claude Code's native discovery mechanism, not path references pointing at content that moved. Intentionally preserved per manifest guidance."

The manifest's path-rewrite families section confirms: "rewrite only when the `.claude/...` token is used as a file path pointing at content that has moved to a new location." The `.claude/skills/` token here is documentary prose about the Claude Code platform mechanism, not a path reference to moved content. This finding is correctly classified as intentional.

Cross-reference with source: `diff .claude/templates/generator/skill-implementation.md frameworks/praxis/templates/generator/skill-implementation.md` returns no output — the files are byte-identical, confirming no rewrite families applied (correct per sweep table).

### 2b. Preserved-References Sanity Check

**`.claude/parallel-worktrees` in scripts:**

Command: `rg -n "\.claude/parallel-worktrees" frameworks/praxis/scripts/`

Output:
```
frameworks/praxis/scripts/worktree-cleanup.sh:12:WORKTREES_PARENT="${MAIN_WORKTREE}/.claude/parallel-worktrees"
frameworks/praxis/scripts/worktree-setup.sh:12:WORKTREES_PARENT="${MAIN_WORKTREE}/.claude/parallel-worktrees"
frameworks/praxis/scripts/worktree-cleanup-all.sh:10:WORKTREES_PARENT="${MAIN_WORKTREE}/.claude/parallel-worktrees"
frameworks/praxis/scripts/worktree-registry.sh:14:REGISTRY_DIR="${MAIN_WORKTREE}/.claude/parallel-worktrees"
```

PASS — 4 sites present as expected (worktree-cleanup.sh, worktree-setup.sh, worktree-cleanup-all.sh, worktree-registry.sh). These match the sweep table's "Refs remaining after rewrite" column for all four scripts.

**`.claude/CLAUDE.md` in frameworks/praxis:**

Command: `rg -n "\.claude/CLAUDE\.md" frameworks/praxis/`

Output: (no output)

PASS — No CLAUDE.md references in the framework tree. The gotchas note "rewritten in Phase 7" so none are expected at this point.

**`.claude/specs/archive/` in diagrams:**

Command: `rg -n "\.claude/specs/archive/" frameworks/praxis/diagrams/`

Output:
```
frameworks/praxis/diagrams/template-composition-flow.md:7:spec: .claude/specs/archive/praxis-v3.1
frameworks/praxis/diagrams/orchestrator-control-flow.md:7:spec: .claude/specs/archive/praxis-v3.1
frameworks/praxis/diagrams/task-execution-pipeline.md:7:spec: .claude/specs/archive/praxis-v3
frameworks/praxis/diagrams/feedback-loop.md:7:spec: .claude/specs/archive/praxis-v3.1
```

PASS — All 4 praxis diagrams have `spec: .claude/specs/archive/...` in frontmatter. This matches the sweep table's "Refs remaining after rewrite" column (gotcha #3 applied correctly).

### 2c. Shell-Script `$(dirname)` Preservation

Command: `rg -n 'dirname "\$0"' frameworks/praxis/scripts/`

Output:
```
frameworks/praxis/scripts/worktree-cleanup-all.sh:11:SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
frameworks/praxis/scripts/worktree-cleanup.sh:14:SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
```

Cross-reference with source:
```
.claude/scripts/worktree-cleanup-all.sh:11:SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
.claude/scripts/worktree-cleanup.sh:14:SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
```

**Result: PASS.** Runtime path-resolution expressions preserved verbatim. No `$(dirname "$0")` expression was altered.

---

## Phase 3: Spot-Check Rewrite Correctness

### 3a. `frameworks/praxis/templates/composition-diagram.md`

**Line 5 wording (gotcha #2):**

Source line 5: `All template paths are relative to \`.claude/templates/\`.`
Copy line 5: `All template paths are relative to \`frameworks/praxis/templates/\`.`

PASS — Wording updated correctly.

**`.claude/templates/` reference count:**

Source: 1 occurrence of `.claude/templates/` (the line 5 wording). Copy: 1 occurrence of `frameworks/praxis/templates/` (the rewritten wording). One-to-one mapping confirmed.

**Remaining `.claude/` references in copy:**

`rg -n "\.claude/" frameworks/praxis/templates/composition-diagram.md` returns:
```
36:- Creating or editing skill files or agent definitions under `.claude/`
```

This is host-layer prose describing Claude Code's auto-discovery directory (line 36 of the copy). The generator's sweep table documents this as "Line 36 'skill files or agent definitions under `.claude/`' is host-layer prose, intentionally preserved." The source file has the identical text. PASS.

**Excluded generator template references:** No occurrences of `add-field-type-yaml.md`, `test-values.md`, or `browser-procedure.md` in the copy.

### 3b. `frameworks/praxis/templates/review/review-fix.md`

Source vs copy diff: no differences (files are byte-identical).

This confirms the sweep table's claim that review-fix.md has "No `.claude/` refs in source (all refs use bare relative paths like `lessons/index.yaml`, `config/commands.json`, `{{spec_path}}/...` — no `.claude/` prefix)." The file contains many references to praxis infrastructure, but all use relative paths or template variables, not `.claude/...` absolute paths. No rewrites required.

### 3c. Praxis Diagram: `task-execution-pipeline.md`

**Frontmatter `spec:` field:**

Source: `spec: .claude/specs/praxis-v3`
Copy: `spec: .claude/specs/archive/praxis-v3`

PASS — Gotcha #3 applied correctly. `praxis-v3` archive segment added.

**Prose content:** No prose references to `.claude/templates/composition-diagram.md` or other framework content in this diagram. Content is otherwise byte-identical.

---

## Phase 4: `.claude/` Source Preservation

Command: `git status .claude/`

Output:
```
On branch main
Changes not staged for commit:
	modified:   .claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/index.yaml

Untracked files:
	.claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/generator-result-1.md
	.claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/process-reflection-generator.md
```

**Result: PASS.** The only changes under `.claude/` are the expected task-folder artifacts (handoff index update, generator result handoff, and process reflection) — all within `tasks/far-1-1/handoffs/`. The content trees (`.claude/templates/`, `.claude/references/`, `.claude/docs/`, `.claude/scripts/`, `.claude/diagrams/praxis/`) are completely untouched.

Source file spot-checks (all return no diff):
- `git diff HEAD -- .claude/templates/composition-diagram.md` → clean
- `git diff HEAD -- .claude/templates/review/review-fix.md` → clean
- `git diff HEAD -- .claude/diagrams/praxis/task-execution-pipeline.md` → clean

---

## Phase 5: Sweep-Table Audit

**Coverage:** The sweep table contains 48 rows — one per file. All files in manifest Sections A–E have a corresponding row. The count 48 = 27 templates + 4 references + 4 docs + 4 diagrams + 9 scripts, matching the per-file enumeration (not the Section F tally of 46).

**Destination path accuracy:** All 48 destination paths verified on disk (Phase 1c enumeration). Every row's destination matches the actual file location.

**Rewrite families:** Spot-checked several rows. Files the table claims "no `.claude/` refs in source" were verified byte-identical to their sources (communication-style.md, handoff/generator-result.md, skill-implementation.md). Files with rewrites applied showed only path-family changes (getting-started.md, skills-reference.md, evaluator/prompt.md, philosophy-guide.md).

**Preserved references column:** All preserved references verified present:
- `.claude/parallel-worktrees` in scripts (4 sites)
- `.claude/specs/archive/...` in diagrams (4 sites)
- `.claude/skills/` and `.claude/agents/` prose in skill-implementation.md (2 lines)
- `.claude/worktrees/` stale comment in worktree-merge.sh and worktree-wp-setup.sh (2 sites, pre-existing stale comments, no rewrite family covers them — documented in sweep table)

**Deviations:** Two deviations documented in the table: (1) file count 48 vs Section F tally of 46 (arithmetic error in manifest, correctly handled); (2) `templates/scout/` directory discovered and skipped with explicit reasoning (spec-specific task context, not framework templates, manifest excludes it).

**Result: PASS.** The sweep table is complete, internally consistent, and verified against disk. No fabricated claims found.

---

## Phase 6: Qualitative Review

### 6a. Unexpected Modifications

Command: `git status --short` / `git diff --stat HEAD`

Output shows:
- `M  .claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/index.yaml` (task folder artifact — acceptable)
- `?? .claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/generator-result-1.md` (task folder artifact — acceptable)
- `?? .claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/process-reflection-generator.md` (task folder artifact — acceptable)
- `?? frameworks/` (the entire new tree — the expected output of this task)

**Result: PASS.** No unexpected modifications to any file outside the task folder and the new `frameworks/` tree.

### 6b. Content Integrity

Two randomly-chosen files verified byte-identical to their sources (no rewrites required):
- `communication-style.md` — `diff` returns nothing
- `templates/handoff/generator-result.md` — `diff` returns nothing

A rewritten file verified for path-only changes:
- `docs/getting-started.md` — diff shows only 5 path rewrites (specs, config, key files section), no structural or prose changes

**One observation beyond pure path rewrites:** In `frameworks/praxis/diagrams/template-composition-flow.md` line 65, the generator updated a Mermaid node label from `(skills, agents, templates,<br/>reference docs under .claude/)` to `(routes, templates,<br/>reference docs under frameworks/praxis/)`. This is documented explicitly in the generator's Deviations section as a judgement call. The change goes slightly beyond a path-family rewrite — it also changes the terminology "skills, agents" to "routes" to reflect the new architectural vocabulary. This is factually accurate for the copy's context (skills become routes in the `frameworks/praxis/` tree) and is documented. Reporting as an observation, not a blocking finding.

### 6c. Scope-Containment for `.claude/` Originals

`git log --diff-filter=D --name-only -n 5` shows no deletions under `.claude/` in recent commits. All deletions in history are application code files (React components, YAML configs) from prior unrelated tasks.

---

## Verdict

```yaml
verdict: pass
iteration: 1
```

All phases pass. The migration is structurally complete: 48 files copied into the correct 13 directories, all stale-path sweep hits are documented intentional preserved references, source `.claude/` content trees are byte-identical to their pre-task state, and the sweep table is complete and verified. The one observation (Mermaid node label terminology update in `template-composition-flow.md`) is a documented judgement call with clear rationale, not a correctness failure.
