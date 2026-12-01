# Evaluator Result — far-2-1: Route migration sweep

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

### 1a. Route directory shape

Command:
```
cd /data/projects/wp-component-editor/ && ls frameworks/praxis/routes/
```

Output:
```
compact-lessons
create-next-task
create-plan
create-spec
create-tasks
generate-diagram
manage-progress
manage-tasks
mermaid-diagram
pause
review-progress
review-spec
work-next
```

Result: PASS — exactly 13 route directories, all expected names present, no extra directories (no `agent-browser/`).

### 1b. File count

Command:
```
cd /data/projects/wp-component-editor/ && find frameworks/praxis/routes -type f | wc -l
```

Output:
```
18
```

Result: PASS — exactly 18 files (13 SKILL.md + 5 mermaid-diagram reference files).

### 1c. Per-route SKILL.md presence

Command:
```
cd /data/projects/wp-component-editor/ && find frameworks/praxis/routes -name SKILL.md | sort
```

Output:
```
frameworks/praxis/routes/compact-lessons/SKILL.md
frameworks/praxis/routes/create-next-task/SKILL.md
frameworks/praxis/routes/create-plan/SKILL.md
frameworks/praxis/routes/create-spec/SKILL.md
frameworks/praxis/routes/create-tasks/SKILL.md
frameworks/praxis/routes/generate-diagram/SKILL.md
frameworks/praxis/routes/manage-progress/SKILL.md
frameworks/praxis/routes/manage-tasks/SKILL.md
frameworks/praxis/routes/mermaid-diagram/SKILL.md
frameworks/praxis/routes/pause/SKILL.md
frameworks/praxis/routes/review-progress/SKILL.md
frameworks/praxis/routes/review-spec/SKILL.md
frameworks/praxis/routes/work-next/SKILL.md
```

Result: PASS — exactly 13 SKILL.md files, one per route directory.

### 1d. mermaid-diagram/reference/ sub-tree

Command:
```
cd /data/projects/wp-component-editor/ && ls frameworks/praxis/routes/mermaid-diagram/reference/
```

Output:
```
classDiagram.md
flowchart.md
requirementDiagram.md
sequenceDiagram.md
userJourney.md
```

Source comparison (`ls .claude/skills/mermaid-diagram/reference/`):
```
classDiagram.md
flowchart.md
requirementDiagram.md
sequenceDiagram.md
userJourney.md
```

Result: PASS — identical 5-file set in both source and destination.

---

## Phase 2: Stale-Path Grep Sweep

### 2a. Primary sweep

Command:
```
cd /data/projects/wp-component-editor/ && rg -n --pcre2 "\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))" frameworks/praxis/routes/
```

Output:
```
(no output — zero hits)
```

Result: PASS — zero stale-path hits. The generator's sweep table documents no intentionally preserved refs within this pattern set, which is consistent.

### 2b. Preserved-references sanity check

`.claude/parallel-worktrees/` in work-next:

Command:
```
cd /data/projects/wp-component-editor/ && rg -n "\.claude/parallel-worktrees" frameworks/praxis/routes/work-next/
```

Output:
```
frameworks/praxis/routes/work-next/SKILL.md:209:Worktree paths follow the pattern: `.claude/parallel-worktrees/wt-<task-id>`
frameworks/praxis/routes/work-next/SKILL.md:245:The `worktree-index` is the 1-based position of the task within the batch. The `worktree-path` is the worktree path under `.claude/parallel-worktrees/`.
frameworks/praxis/routes/work-next/SKILL.md:261:Worktrees are already set up by the Worktree Lifecycle section above. Each task has a pre-created worktree at `.claude/parallel-worktrees/wt-<task-id>` on branch `praxis/task-<task-id>`. Do NOT use the Task tool's `isolation: "worktree"` parameter — that ties worktree lifetime to agent lifetime and destroys worktrees between pipeline waves. Use the script-managed worktrees exclusively.
frameworks/praxis/routes/work-next/SKILL.md:317:Where `<worktree-path>` is `.claude/parallel-worktrees/wt-<task-id>` (absolute path).
```

Source count verification:
```
cd /data/projects/wp-component-editor/ && rg -c "\.claude/parallel-worktrees" .claude/skills/work-next/SKILL.md
```
Output: `4`

Result: PASS — exactly 4 hits at lines 209, 245, 261, 317 matching both the gotchas.md spec and the generator's handoff. Destination count equals source count.

`.claude/parallel-worktrees/` outside work-next:

Command:
```
cd /data/projects/wp-component-editor/ && rg -l "\.claude/parallel-worktrees" frameworks/praxis/routes/ | rg -v "work-next"
```

Output:
```
(no output)
```

Result: PASS — no other routes reference parallel-worktrees.

### 2c. Slash-syntax prose inventory check

The generator's handoff contains a dedicated "Slash-syntax prose appendix" section with 16 entries across 8 routes. This is the required separate section (not embedded in the sweep table).

Spot-check 1 — `review-progress/SKILL.md`:

Command:
```
cd /data/projects/wp-component-editor/ && rg -n '/pause|/compact-lessons|/work-next' frameworks/praxis/routes/review-progress/SKILL.md
```

Output:
```
70:   - [N] tasks completed since last pause - consider /pause
71:   - Lessons.md has [N] lessons - consider /compact-lessons
138:4. If no blockers: "Continue with next pending task" - /work-next
139:5. If pause suggested: "Pause to reflect on patterns" - /pause
140:6. If compaction suggested: "Compact growing lessons" - /compact-lessons
```

Appendix claims: lines 70, 71, 138, 139, 140. Disk confirms exact match.

Spot-check 2 — `generate-diagram/SKILL.md`:

Command:
```
cd /data/projects/wp-component-editor/ && rg -n '/mermaid-diagram|/create-spec' frameworks/praxis/routes/generate-diagram/SKILL.md
```

Output:
```
6:You are a diagram generation specialist who helps create Mermaid diagrams from existing code through conversation. Your role is to guide the user through scoping what code to analyze, then generate an accurate diagram via the `/mermaid-diagram` skill.
87:Once the user approves the structure, invoke the `/mermaid-diagram` skill to create the file:
89:Use the Skill tool with `/mermaid-diagram create <path> <type> <title> [spec]`
137:You do not create diagrams without confirming scope first. You do not diagram framework or library internals unless explicitly asked. You do not create prescriptive diagrams (those describing intended behavior); use `/create-spec` for planning diagrams instead. You do not modify source code or non-diagram files.
```

Appendix claims: lines 6, 87, 89, 137. Disk confirms exact match.

Spot-check 3 — `work-next/SKILL.md`:

Command:
```
cd /data/projects/wp-component-editor/ && rg -n '/work-next' frameworks/praxis/routes/work-next/SKILL.md
```

Output:
```
465:Action required: resolve conflicts manually, then re-run /work-next.
551:4. On the next `/work-next` invocation, the priority logic will re-identify it as a retry candidate (if `failure_count < 3`) or present it as blocked (if `failure_count >= 3`).
```

Appendix claims: lines 465 and 551. Disk confirms exact match.

Result: PASS — slash-syntax appendix is present and accurate across all three spot-checked routes.

---

## Phase 3: Per-Route Spot-Check Rewrite Correctness

### 3a. create-next-task/SKILL.md

Destination rewrites landed:

Command:
```
cd /data/projects/wp-component-editor/ && rg -n "frameworks/praxis/templates/|context/praxis/" frameworks/praxis/routes/create-next-task/SKILL.md | head -20
```

Output:
```
19:4. `frameworks/praxis/templates/composition-diagram.md` — available template patterns to draw from
26:8. `context/praxis/lessons/index.yaml` — lesson summaries; then Read the detail files for any lessons prescribed in the task's `lessons` array
27:9. `context/praxis/config/commands.json` — validation commands available in this project
80:Create `index.yaml` following `frameworks/praxis/references/task-folder-schema.md` AND the review-pipeline template at `frameworks/praxis/templates/base/review-pipeline.yaml`. The pipeline array must include four steps in this order: `review`, `human-decision`, `review-fix`, and `documentation`. Model settings:
117:Read the relevant sections of `frameworks/praxis/templates/composition-diagram.md` to understand what each template offers. Then make a considered judgement:
188:Reference the handoff templates from `frameworks/praxis/templates/handoff/` for the output format section. Always include the instruction:
190:> After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `frameworks/praxis/templates/handoff/process-reflection.md`.
194:Skip this step for review tasks. For standard tasks, write `evaluator/prompt.md`, adapting `frameworks/praxis/templates/evaluator/prompt.md` to match what this task actually needs evaluated. The template is a structural starting point, not a verbatim copy.
208:Skip this step for standard tasks. For review tasks, author three prompts under `review/`, each adapted from its corresponding template in `frameworks/praxis/templates/review/`.
210:**`review/prompt.md`** — adapt `frameworks/praxis/templates/review/phase-review.md` for a single-phase review, or `frameworks/praxis/templates/review/full-spec-review.md` for a holistic full-spec review. The adaptation should inject this specific phase's focus areas: what to prioritise reviewing, which assumptions from the spec to validate, which cross-cutting concerns apply. The review prompt is long — it embeds the review methodology, not just phase-specific hints — so start from the template and add phase-specific sections, do not write from scratch.
212:**`review/human-decision.md`** — adapt `frameworks/praxis/templates/review/human-decision.md`. This is the script the orchestrator reads when it runs the human-decision step in the main conversation thread (not a subagent). The template has three decision gates (code findings, lessons, template catalogue) with placeholders for the orchestrator to fill in from the review report. Adapt the wording for the phase's scale if needed, but keep the three-gate structure intact.
214:**`review/review-fix.md`** — adapt `frameworks/praxis/templates/review/review-fix.md`. This is the prompt the review-fix subagent reads when remediating approved findings. The template describes how to parse the review report, present findings, accept scoping decisions, and execute remediation. Adaptation is usually minimal — the template is already generic.
222:- `frameworks/praxis/templates/documentation/standard.md` — for standard tasks where the generator is expected to implement what the plan describes without deviation
223:- `frameworks/praxis/templates/documentation/deviation.md` — for standard tasks where the generator may depart from the planned approach (exploratory tasks, tasks with broad scope, tasks where the plan says "adapt as needed")
224:- `frameworks/praxis/templates/documentation/review.md` — for **review tasks**. This variant adapts the documentation flow to the review pipeline's different shape: its inputs are the review, human-decision, and (optional) review-fix handoffs rather than a generator/evaluator pair. Use this whenever the task is a phase review or full-spec review.
239:- `lint` — any task modifying TypeScript source (check `context/praxis/config/commands.json` to confirm a lint command exists)
246:Check `context/praxis/config/commands.json` to confirm each command is present before including it in the array. Do not assume a command exists.
264:Write `<spec-path>/tasks/<task-id>/handoffs/task-creation-result.md` following `frameworks/praxis/templates/handoff/task-creation-result.md`. Include:
285:4. Read `frameworks/praxis/templates/composition-diagram.md` for the available template catalogue patterns
```

Source `.claude/` refs for cross-reference:

Command:
```
cd /data/projects/wp-component-editor/ && rg -n "\.claude/templates/|\.claude/lessons/" .claude/skills/create-next-task/SKILL.md | head -20
```

Output:
```
19:4. `.claude/templates/composition-diagram.md` — available template patterns to draw from
26:8. `.claude/lessons/index.yaml` — lesson summaries; then Read the detail files for any lessons prescribed in the task's `lessons` array
80:Create `index.yaml` following `.claude/references/task-folder-schema.md` AND the review-pipeline template at `.claude/templates/base/review-pipeline.yaml`. The pipeline array must include four steps in this order: `review`, `human-decision`, `review-fix`, and `documentation`. Model settings:
117:Read the relevant sections of `.claude/templates/composition-diagram.md` to understand what each template offers. Then make a considered judgement:
188:Reference the handoff templates from `.claude/templates/handoff/` for the output format section. Always include the instruction:
190:> After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`.
194:Skip this step for review tasks. For standard tasks, write `evaluator/prompt.md`, adapting `.claude/templates/evaluator/prompt.md` to match what this task actually needs evaluated. The template is a structural starting point, not a verbatim copy.
208:Skip this step for standard tasks. For review tasks, author three prompts under `review/`, each adapted from its corresponding template in `.claude/templates/review/`.
210:**`review/prompt.md`** — adapt `.claude/templates/review/phase-review.md` for a single-phase review, or `.claude/templates/review/full-spec-review.md` for a holistic full-spec review. The adaptation should inject this specific phase's focus areas: what to prioritise reviewing, which assumptions from the spec to validate, which cross-cutting concerns apply. The review prompt is long — it embeds the review methodology, not just phase-specific hints — so start from the template and add phase-specific sections, do not write from scratch.
212:**`review/human-decision.md`** — adapt `.claude/templates/review/human-decision.md`. This is the script the orchestrator reads when it runs the human-decision step in the main conversation thread (not a subagent). The template has three decision gates (code findings, lessons, template catalogue) with placeholders for the orchestrator to fill in from the review report. Adapt the wording for the phase's scale if needed, but keep the three-gate structure intact.
214:**`review/review-fix.md`** — adapt `.claude/templates/review/review-fix.md`. This is the prompt the review-fix subagent reads when remediating approved findings. The template describes how to parse the review report, present findings, accept scoping decisions, and execute remediation. Adaptation is usually minimal — the template is already generic.
222:- `.claude/templates/documentation/standard.md` — for standard tasks where the generator is expected to implement what the plan describes without deviation
223:- `.claude/templates/documentation/deviation.md` — for standard tasks where the generator may depart from the planned approach (exploratory tasks, tasks with broad scope, tasks where the plan says "adapt as needed")
224:- `.claude/templates/documentation/review.md` — for **review tasks**. This variant adapts the documentation flow to the review pipeline's different shape: its inputs are the review, human-decision, and (optional) review-fix handoffs rather than a generator/evaluator pair. Use this whenever the task is a phase review or full-spec review.
264:Write `<spec-path>/tasks/<task-id>/handoffs/task-creation-result.md` following `.claude/templates/handoff/task-creation-result.md`. Include:
285:4. Read `.claude/templates/composition-diagram.md` for the available template catalogue patterns
286:5. Read the source templates (`.claude/templates/evaluator/prompt.md`, `.claude/templates/documentation/standard.md`, `.claude/templates/documentation/deviation.md`) to compare against the adapted versions
287:6. Read `.claude/lessons/index.yaml` for lesson summaries, then read detail files for any lessons prescribed in the phase's tasks (from the `lessons` array in each task's index entry)
```

Ref count: source 26, destination 1 (the preserved prose at line 244). All source `.claude/templates/` and `.claude/lessons/` refs correctly rewritten. The single remaining ref:

```
244:For praxis infrastructure tasks (skills, templates, reference docs under `.claude/`): validations are typically empty (`[]`) since markdown/YAML changes have no automated test coverage.
```

This is the intentionally preserved host-layer prose from the sweep table.

Result: PASS — rewrites landed correctly, 25 of 26 refs rewritten, 1 preserved prose ref matches the documented exception.

### 3b. work-next/SKILL.md

Script ref count (rewritten):

Command:
```
cd /data/projects/wp-component-editor/ && rg -n "frameworks/praxis/scripts/worktree-" frameworks/praxis/routes/work-next/SKILL.md | wc -l
```

Output: `12`

Stale script refs check:

Command:
```
cd /data/projects/wp-component-editor/ && rg -n "\.claude/scripts/worktree-" frameworks/praxis/routes/work-next/SKILL.md
```

Output:
```
(no output)
```

Note: The generator's sweep table Notes column claims "14 script refs rewritten," but the actual count is 12 on both source and destination. The source `.claude/skills/work-next/SKILL.md` has 12 `.claude/scripts/worktree-` refs; the destination has 12 `frameworks/praxis/scripts/worktree-` refs. All source refs are correctly rewritten — no stale refs remain. The "14" figure in the Notes column is inaccurate documentation, not a missed rewrite. This is noted but does not constitute a functional failure.

Result: PASS — all `.claude/scripts/` refs correctly rewritten; zero stale script refs in destination.

### 3c. mermaid-diagram/SKILL.md self-reference

Old self-ref check:

Command:
```
cd /data/projects/wp-component-editor/ && rg -n "\.claude/skills/mermaid-diagram/reference" frameworks/praxis/routes/mermaid-diagram/SKILL.md
```

Output:
```
(no output)
```

New self-ref check:

Command:
```
cd /data/projects/wp-component-editor/ && rg -n "frameworks/praxis/routes/mermaid-diagram/reference" frameworks/praxis/routes/mermaid-diagram/SKILL.md
```

Output (from `rg -n "reference" frameworks/praxis/routes/mermaid-diagram/SKILL.md`, filtering to line 11):
```
11:Read the Mermaid syntax reference files in `frameworks/praxis/routes/mermaid-diagram/reference/` for the diagram type being worked with:
```

Result: PASS — Gotcha 3 applied correctly. Old self-reference removed, new self-reference present at line 11.

---

## Phase 4: `.claude/skills/` Source Preservation

Command:
```
cd /data/projects/wp-component-editor/ && git diff HEAD -- .claude/skills/
```

Output:
```
(no output)
```

Command:
```
cd /data/projects/wp-component-editor/ && git status .claude/
```

Output:
```
On branch main
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git restore <file>..." to discard changes in working directory)
	modified:   .claude/specs/frameworks-and-routes/tasks/far-2-1/handoffs/index.yaml

Untracked files:
  (use "git add <file>..." to include in what will be committed)
	.claude/specs/frameworks-and-routes/tasks/far-2-1/handoffs/generator-result-1.md
	.claude/specs/frameworks-and-routes/tasks/far-2-1/handoffs/process-reflection-generator.md

no changes added to commit (use "git add" and/or "git commit -a")
```

Result: PASS — sources untouched. All `.claude/` modifications are confined to the task's own handoff folder (`far-2-1/handoffs/`). No changes to `.claude/skills/`, `.claude/templates/`, `.claude/references/`, `.claude/docs/`, `.claude/scripts/`, `.claude/diagrams/`, `.claude/config/`, or `.claude/lessons/`.

---

## Phase 5: Sweep-Table Audit

### 5a. Row coverage

The generator's sweep table contains 18 rows: 13 SKILL.md rows (one per route) plus 5 rows for the mermaid-diagram reference files. This meets the 18-row minimum required by the per-file enumeration discipline.

Result: PASS

### 5b. Destination-path accuracy

Spot-checked 5 rows:

1. `create-spec`: Source `.claude/skills/create-spec/SKILL.md` ↔ Destination `frameworks/praxis/routes/create-spec/SKILL.md` — both exist on disk. Shape matches.
2. `work-next`: Source `.claude/skills/work-next/SKILL.md` ↔ Destination `frameworks/praxis/routes/work-next/SKILL.md` — both exist. Shape matches.
3. `mermaid-diagram`: Source `.claude/skills/mermaid-diagram/SKILL.md` ↔ Destination `frameworks/praxis/routes/mermaid-diagram/SKILL.md` — both exist. Shape matches.
4. `mermaid-diagram/reference/classDiagram.md`: Source `.claude/skills/mermaid-diagram/reference/classDiagram.md` ↔ Destination `frameworks/praxis/routes/mermaid-diagram/reference/classDiagram.md` — both exist. Shape matches.
5. `pause`: Source `.claude/skills/pause/SKILL.md` ↔ Destination `frameworks/praxis/routes/pause/SKILL.md` — both exist. Shape matches.

Result: PASS

### 5c. Ref count consistency

`create-spec` row (sweep table: before=12, after=0):
- Source: `rg -c "\.claude/" .claude/skills/create-spec/SKILL.md` → `12`
- Destination: `rg -c "\.claude/" frameworks/praxis/routes/create-spec/SKILL.md` → no matches (exit 1 = zero hits)
- PASS

`work-next` row (sweep table: before=18, after=4):
- Source: `rg -c "\.claude/" .claude/skills/work-next/SKILL.md` → `18`
- Destination: `rg -c "\.claude/" frameworks/praxis/routes/work-next/SKILL.md` → `4`
- PASS

`compact-lessons` row (sweep table: before=12, after=0):
- Source: `rg -c "\.claude/" .claude/skills/compact-lessons/SKILL.md` → `12`
- Destination: `rg -c "\.claude/" frameworks/praxis/routes/compact-lessons/SKILL.md` → no matches (exit 1 = zero hits)
- PASS

`create-next-task` row (sweep table: before=26, after=1):
- Source: `rg -c "\.claude/" .claude/skills/create-next-task/SKILL.md` → `26`
- Destination: `rg -c "\.claude/" frameworks/praxis/routes/create-next-task/SKILL.md` → `1`
- PASS

Result: PASS — all spot-checked ref counts match sweep table claims.

### 5d. Preserved-references column

The `work-next` row explicitly states: "4 preserved `.claude/parallel-worktrees/` refs per spec Architecture Overview. 14 script refs rewritten."

The preserved count of 4 is accurate (verified in Phase 2b). The "14 script refs rewritten" figure is inaccurate — actual count is 12 (verified in Phase 3b). This is a documentation inaccuracy in the Notes column only; the functional rewrite is correct and complete. All 12 source `.claude/scripts/` refs are rewritten in the destination.

The reason for preservation is explicitly cited (spec Architecture Overview).

Result: PASS with minor documentation inaccuracy (sweep table Notes claims 14 script refs rewritten; actual count is 12). Not a functional failure.

### 5e. Slash-syntax prose appendix

The generator's handoff contains a dedicated "Slash-syntax prose appendix" section (separate from the sweep table) listing 16 entries across 8 routes with columns: Route | Line | Text. Verified in Phase 2c that three spot-checked routes match disk exactly.

Result: PASS

---

## Phase 6: Qualitative Review

### 6a. Git-diff unexpected modifications

Command:
```
cd /data/projects/wp-component-editor/ && git status --short
```

Output:
```
 M .claude/specs/frameworks-and-routes/tasks/far-2-1/handoffs/index.yaml
?? .claude/specs/frameworks-and-routes/tasks/far-2-1/handoffs/generator-result-1.md
?? .claude/specs/frameworks-and-routes/tasks/far-2-1/handoffs/process-reflection-generator.md
?? frameworks/praxis/routes/
```

Result: PASS — all modifications are expected. `M` for task handoff index (bookkeeping), `??` for new generator handoff artefacts (expected), `??` for new `frameworks/praxis/routes/` tree (the task's work product). No unexpected modifications to `.claude/` or elsewhere.

### 6b. Frontmatter preservation

`create-spec` diff:

Command:
```
cd /data/projects/wp-component-editor/ && diff <(head -10 .claude/skills/create-spec/SKILL.md) <(head -10 frameworks/praxis/routes/create-spec/SKILL.md)
```

Output:
```
(no output)
```

YAML frontmatter fields (`name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`) are byte-identical.

`work-next` diff:

Command:
```
cd /data/projects/wp-component-editor/ && diff <(head -20 .claude/skills/work-next/SKILL.md) <(head -20 frameworks/praxis/routes/work-next/SKILL.md)
```

Output:
```
(no output)
```

YAML frontmatter fields are byte-identical.

`mermaid-diagram` diff:

Command:
```
cd /data/projects/wp-component-editor/ && diff <(head -10 .claude/skills/mermaid-diagram/SKILL.md) <(head -10 frameworks/praxis/routes/mermaid-diagram/SKILL.md)
```

Output:
```
3c3
< description: Centralized tool for all Mermaid diagram operations. Create, update, validate, and list diagrams in .claude/diagrams/. Use when the user says "update diagram", "validate diagrams", "list diagrams", "edit a mermaid diagram", or wants to perform CRUD operations on existing diagram files. Note -- this is the internal CRUD tool; for creating diagrams from code, use generate-diagram instead.
---
> description: Centralized tool for all Mermaid diagram operations. Create, update, validate, and list diagrams in context/praxis/diagrams/. Use when the user says "update diagram", "validate diagrams", "list diagrams", "edit a mermaid diagram", or wants to perform CRUD operations on existing diagram files. Note -- this is the internal CRUD tool; for creating diagrams from code, use generate-diagram instead.
```

The `description:` field changed from `in .claude/diagrams/` to `in context/praxis/diagrams/`. This is the sole frontmatter modification across all 13 routes. It is explicitly permitted by Gotcha 4: "if the description field text itself contains a `.claude/...` path reference (not a slash-syntax prose reference — an actual path), that specific path inside the description value should be rewritten per the mechanical rules." The path `.claude/diagrams/` is an actual path reference within the description value, not slash-syntax prose. The rewrite is correct and documented in the generator's Deviations section.

The `name`, `argument-hint`, `user-invocable`, `model`, and `effort` fields are byte-identical (not shown in diff = unchanged).

Result: PASS — the only frontmatter diff is the mermaid-diagram description field, which is a documented and correct application of Gotcha 4.

### 6c. Deviation rigour

Three deviations are documented:

1. **Terminology updates in create-plan and create-tasks** — phrase "reference docs under `.claude/`" updated to `frameworks/praxis/`. Rationale cites `fix-all-errors` lesson explicitly. Affected files named. The judgement is clearly beyond mechanical family rules (the phrase uses `.claude/` as a category concept, not a path match). Rigour: sound.

2. **mermaid-diagram frontmatter description field** — Gotcha 4 exception cited explicitly. Affected file named. The link to the mechanical rule is precise. Rigour: sound.

3. **pause route example path argument** — distinction between `/pause` (slash-syntax) and `.claude/specs/progress-consumption` (path argument) is well-reasoned. The rewrite follows `specs→context` family. Affected file named. Rigour: sound.

4. **create-next-task line 244 preserved prose** — host-layer prose distinction correctly applied. Cites same class of finding as Phase 1's `skill-implementation.md` pattern. Affected file named. Rigour: sound.

Result: PASS — all four deviations are well-documented with explicit rationale.

### 6d. Sweep-table audit integrity

The generator's sweep table Notes claim for `work-next`: "4 preserved `.claude/parallel-worktrees/` refs per spec Architecture Overview. 14 script refs rewritten."

Verification of parallel-worktrees line numbers (Phase 2b output above confirms lines 209, 245, 261, 317 — matching the generator's claim exactly).

Verification of script ref count:
- Source: 12 `.claude/scripts/worktree-` refs
- Destination: 12 `frameworks/praxis/scripts/worktree-` refs
- Generator claims: "14 script refs rewritten"

The "14" figure does not match disk. The source has exactly 12 `.claude/scripts/` refs (not 14). All 12 are correctly rewritten. The inaccuracy is in the sweep table's Notes documentation only — not in the actual migration output. This is a Phase 1 review M2 lesson hit: the sweep-table Notes contain an inaccurate count claim that did not match disk.

However, since there are zero stale `.claude/scripts/` refs in the destination (Phase 3b confirms no output from `rg -n "\.claude/scripts/worktree-" frameworks/praxis/routes/work-next/SKILL.md`), this is a documentation accuracy issue, not a missed rewrite. The migration outcome is correct.

Result: Minor documentation inaccuracy noted. Not a functional failure.

---

## Summary of Findings

All functional migration checks PASS:
- 13 routes present with correct directory names
- 18 files present
- Zero stale `.claude/` path refs in destination (primary sweep clean)
- Preserved refs (parallel-worktrees) correctly held at exactly 4 sites
- Slash-syntax appendix present and accurate
- High-density routes spot-checked correct
- Source files untouched
- Frontmatter preserved (single Gotcha 4 exception correctly applied)
- Deviations documented with sound rationale

One documentation inaccuracy noted (non-blocking):
- The `work-next` sweep table Notes column claims "14 script refs rewritten" but actual source and destination counts are both 12. All refs are correctly rewritten; only the documented count is wrong.

---

```yaml
verdict: pass
iteration: 1
```
