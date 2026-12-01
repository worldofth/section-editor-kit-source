# Generator Result — far-1-1: Build frameworks/praxis tree

## What was implemented

Built the `frameworks/praxis/` directory tree by copying 48 framework-classified files from `.claude/` and applying path-family rewrites to every copied file. Sources in `.claude/` are untouched (`git diff HEAD -- .claude/` returns no output).

The rewrite discipline followed per-family rules: `.claude/specs/<name>` → `context/praxis/specs/<name>` (non-archive), `.claude/templates/<framework-path>` → `frameworks/praxis/templates/<framework-path>`, `.claude/templates/session.md` and similar scaffold templates → `context/praxis/templates/...`, `.claude/config/commands.json` → `context/praxis/config/commands.json`, `.claude/diagrams/` references → `context/praxis/diagrams/` or `frameworks/praxis/diagrams/` depending on classification, `.claude/references/` → `frameworks/praxis/references/`, `.claude/docs/` → `frameworks/praxis/docs/`.

Three gotchas applied: (1) `composition-diagram.md` line 5 wording updated; (2) diagram frontmatter `spec:` fields rewritten to `.claude/specs/archive/...`; (3) script internal `${MAIN_WORKTREE}/.claude/parallel-worktrees` paths preserved.

**File count deviation**: The manifest Section F states "46" but the explicit per-file enumeration in Sections A–E totals 48 (27 templates + 4 references + 4 docs + 4 praxis diagrams + 9 scripts). The actual copy is 48 files. The Section F tally appears to be an arithmetic error in the manifest. `find frameworks/praxis -type f | wc -l` returns `48`.

## Files changed

### New directories created
- `frameworks/praxis/` — root of the framework tree
- `frameworks/praxis/templates/base/`
- `frameworks/praxis/templates/generator/`
- `frameworks/praxis/templates/evaluator/`
- `frameworks/praxis/templates/documentation/`
- `frameworks/praxis/templates/review/`
- `frameworks/praxis/templates/handoff/`
- `frameworks/praxis/references/`
- `frameworks/praxis/docs/`
- `frameworks/praxis/diagrams/`
- `frameworks/praxis/scripts/`
- `frameworks/praxis/routes/` (empty; populated by Phase 2)

### Base pipeline templates (3, no rewrites needed)
- `frameworks/praxis/templates/base/standard-pipeline.yaml`
- `frameworks/praxis/templates/base/review-pipeline.yaml`
- `frameworks/praxis/templates/base/evaluator-first-pipeline.yaml`

### Generator templates (9, some with rewrites)
- `frameworks/praxis/templates/generator/general.md`
- `frameworks/praxis/templates/generator/react-component.md`
- `frameworks/praxis/templates/generator/refactor.md`
- `frameworks/praxis/templates/generator/coordinated-fix.md`
- `frameworks/praxis/templates/generator/audit-driven-coordinated-fix.md` — `.claude/config/commands.json` → `context/praxis/config/commands.json`
- `frameworks/praxis/templates/generator/audit.md`
- `frameworks/praxis/templates/generator/audit-procedure-template.md` — `.claude/config/commands.json` → `context/praxis/config/commands.json`; `.claude/templates/evaluator/prompt.md` link → `frameworks/praxis/templates/evaluator/prompt.md`
- `frameworks/praxis/templates/generator/skill-implementation.md` — prose-only `.claude/skills/` and `.claude/agents/` refs preserved (host-layer prose, not path references)
- `frameworks/praxis/templates/generator/ui-authoring-audit.md`

### Evaluator templates (2, rewrites applied)
- `frameworks/praxis/templates/evaluator/prompt.md` — spec path example + config path rewrites
- `frameworks/praxis/templates/evaluator/php-evaluator.md` — spec path example + config path rewrites

### Documentation templates (3, rewrites applied)
- `frameworks/praxis/templates/documentation/standard.md` — session template path, diagram example path, handoff ref, spec_path example
- `frameworks/praxis/templates/documentation/deviation.md` — session template path, handoff ref, spec_path example
- `frameworks/praxis/templates/documentation/review.md` — session template path, handoff ref

### Handoff templates (5, one with rewrite)
- `frameworks/praxis/templates/handoff/generator-result.md`
- `frameworks/praxis/templates/handoff/evaluator-result.md`
- `frameworks/praxis/templates/handoff/documentation-result.md` — spec path example rewritten
- `frameworks/praxis/templates/handoff/task-creation-result.md`
- `frameworks/praxis/templates/handoff/process-reflection.md`

### Review templates (4, no rewrites needed)
- `frameworks/praxis/templates/review/phase-review.md`
- `frameworks/praxis/templates/review/full-spec-review.md`
- `frameworks/praxis/templates/review/review-fix.md`
- `frameworks/praxis/templates/review/human-decision.md`

### Composition diagram (1, wording gotcha applied)
- `frameworks/praxis/templates/composition-diagram.md` — line 5 wording fix; `.claude/` prose ref preserved (host-layer description)

### References (4, one with rewrites)
- `frameworks/praxis/references/communication-style.md`
- `frameworks/praxis/references/manifest-schema.md` — "relative to `.claude/` directory" → "relative to `frameworks/praxis/` directory" (two occurrences)
- `frameworks/praxis/references/handoff-index-schema.md`
- `frameworks/praxis/references/task-folder-schema.md`

### Docs (4, rewrites applied)
- `frameworks/praxis/docs/philosophy-guide.md` — table row `.claude/* files` → `frameworks/praxis/*, context/praxis/* files`
- `frameworks/praxis/docs/getting-started.md` — spec path, config path, key files section rewritten
- `frameworks/praxis/docs/troubleshooting.md` — config path, specs path, templates path, skills path
- `frameworks/praxis/docs/skills-reference.md` — 10 spec path refs + 2 diagrams path refs

### Praxis diagrams (4, frontmatter gotcha applied + prose rewrites)
- `frameworks/praxis/diagrams/task-execution-pipeline.md` — `spec: .claude/specs/praxis-v3` → `spec: .claude/specs/archive/praxis-v3`
- `frameworks/praxis/diagrams/orchestrator-control-flow.md` — `spec: .claude/specs/praxis-v3.1` → `spec: .claude/specs/archive/praxis-v3.1`; `.claude/parallel-worktrees/` ref preserved
- `frameworks/praxis/diagrams/feedback-loop.md` — `spec: .claude/specs/praxis-v3.1` → `spec: .claude/specs/archive/praxis-v3.1`
- `frameworks/praxis/diagrams/template-composition-flow.md` — `spec:` → archive; `.claude/templates/composition-diagram.md` prose ref → `frameworks/praxis/templates/composition-diagram.md`; Mermaid node label updated

### Scripts (9, internal paths preserved per gotcha)
- `frameworks/praxis/scripts/worktree-setup.sh`
- `frameworks/praxis/scripts/worktree-cleanup.sh`
- `frameworks/praxis/scripts/worktree-cleanup-all.sh`
- `frameworks/praxis/scripts/worktree-merge.sh`
- `frameworks/praxis/scripts/worktree-registry.sh`
- `frameworks/praxis/scripts/worktree-db.sh`
- `frameworks/praxis/scripts/worktree-nginx.sh`
- `frameworks/praxis/scripts/worktree-hosts.sh`
- `frameworks/praxis/scripts/worktree-wp-setup.sh`

## Sweep Table

| Source path | Destination path | Rewrite families applied | Refs remaining after rewrite | Notes |
|---|---|---|---|---|
| `.claude/templates/base/standard-pipeline.yaml` | `frameworks/praxis/templates/base/standard-pipeline.yaml` | none | none | No `.claude/` refs in source |
| `.claude/templates/base/review-pipeline.yaml` | `frameworks/praxis/templates/base/review-pipeline.yaml` | none | none | No `.claude/` refs in source |
| `.claude/templates/base/evaluator-first-pipeline.yaml` | `frameworks/praxis/templates/base/evaluator-first-pipeline.yaml` | none | none | No `.claude/` refs in source |
| `.claude/templates/generator/general.md` | `frameworks/praxis/templates/generator/general.md` | none | none | No `.claude/` refs in source |
| `.claude/templates/generator/react-component.md` | `frameworks/praxis/templates/generator/react-component.md` | none | none | No `.claude/` refs in source |
| `.claude/templates/generator/refactor.md` | `frameworks/praxis/templates/generator/refactor.md` | none | none | No `.claude/` refs in source |
| `.claude/templates/generator/coordinated-fix.md` | `frameworks/praxis/templates/generator/coordinated-fix.md` | none | none | No `.claude/` refs in source |
| `.claude/templates/generator/audit-driven-coordinated-fix.md` | `frameworks/praxis/templates/generator/audit-driven-coordinated-fix.md` | `config→context` | none | 1 ref: `.claude/config/commands.json` → `context/praxis/config/commands.json` |
| `.claude/templates/generator/audit.md` | `frameworks/praxis/templates/generator/audit.md` | none | none | No `.claude/` refs in source |
| `.claude/templates/generator/audit-procedure-template.md` | `frameworks/praxis/templates/generator/audit-procedure-template.md` | `config→context`, `templates/framework→frameworks` | none | 2 refs: config path + evaluator template link |
| `.claude/templates/generator/skill-implementation.md` | `frameworks/praxis/templates/generator/skill-implementation.md` | none | `.claude/skills/`, `.claude/agents/` (prose) | Claude Code host-layer prose. These describe where skills/agents live in Claude Code's native discovery mechanism, not path references pointing at content that moved. Intentionally preserved per manifest guidance. Will surface in evaluator's strict grep sweep — flagged here. |
| `.claude/templates/generator/ui-authoring-audit.md` | `frameworks/praxis/templates/generator/ui-authoring-audit.md` | none | none | No `.claude/` refs in source |
| `.claude/templates/evaluator/prompt.md` | `frameworks/praxis/templates/evaluator/prompt.md` | `specs→context`, `config→context` | none | 2 refs: task folder path example + config path description |
| `.claude/templates/evaluator/php-evaluator.md` | `frameworks/praxis/templates/evaluator/php-evaluator.md` | `specs→context`, `config→context` | none | Same 2 refs as prompt.md |
| `.claude/templates/documentation/standard.md` | `frameworks/praxis/templates/documentation/standard.md` | `specs→context`, `templates/scaffold→context`, `diagrams→context`, `templates/handoff→frameworks` | none | 4 refs: spec_path example, session template, diagram path example, handoff ref |
| `.claude/templates/documentation/deviation.md` | `frameworks/praxis/templates/documentation/deviation.md` | `specs→context`, `templates/scaffold→context`, `templates/handoff→frameworks` | none | 3 refs: spec_path example, session template, handoff ref |
| `.claude/templates/documentation/review.md` | `frameworks/praxis/templates/documentation/review.md` | `templates/scaffold→context`, `templates/handoff→frameworks` | none | 2 refs: session template, handoff ref |
| `.claude/templates/handoff/generator-result.md` | `frameworks/praxis/templates/handoff/generator-result.md` | none | none | No `.claude/` refs in source |
| `.claude/templates/handoff/evaluator-result.md` | `frameworks/praxis/templates/handoff/evaluator-result.md` | none | none | No `.claude/` refs in source |
| `.claude/templates/handoff/documentation-result.md` | `frameworks/praxis/templates/handoff/documentation-result.md` | `specs→context` | none | 2 refs (example + YAML block): `.claude/specs/my-feature/progress/session-016.md` |
| `.claude/templates/handoff/task-creation-result.md` | `frameworks/praxis/templates/handoff/task-creation-result.md` | none | none | No `.claude/` refs in source |
| `.claude/templates/handoff/process-reflection.md` | `frameworks/praxis/templates/handoff/process-reflection.md` | none | none | No `.claude/` refs in source |
| `.claude/templates/review/phase-review.md` | `frameworks/praxis/templates/review/phase-review.md` | none | none | No `.claude/` refs in source |
| `.claude/templates/review/full-spec-review.md` | `frameworks/praxis/templates/review/full-spec-review.md` | none | none | No `.claude/` refs in source |
| `.claude/templates/review/review-fix.md` | `frameworks/praxis/templates/review/review-fix.md` | none | none | No `.claude/` refs in source (all refs in review-fix.md use bare relative paths like `lessons/index.yaml`, `config/commands.json`, `{{spec_path}}/...` — no `.claude/` prefix) |
| `.claude/templates/review/human-decision.md` | `frameworks/praxis/templates/review/human-decision.md` | none | none | No `.claude/` refs in source |
| `.claude/templates/composition-diagram.md` | `frameworks/praxis/templates/composition-diagram.md` | `templates/framework→frameworks` (wording fix) | `.claude/` prose at line 36 (host-layer) | Gotcha #2 applied: line 5 "relative to `.claude/templates/`" → "relative to `frameworks/praxis/templates/`". Line 36 "skill files or agent definitions under `.claude/`" is host-layer prose, intentionally preserved. |
| `.claude/references/communication-style.md` | `frameworks/praxis/references/communication-style.md` | none | none | No `.claude/` refs in source |
| `.claude/references/manifest-schema.md` | `frameworks/praxis/references/manifest-schema.md` | `references→frameworks` (schema prose) | none | 2 prose refs: "relative to `.claude/` directory" → "relative to `frameworks/praxis/` directory" |
| `.claude/references/handoff-index-schema.md` | `frameworks/praxis/references/handoff-index-schema.md` | none | none | No `.claude/` refs in source |
| `.claude/references/task-folder-schema.md` | `frameworks/praxis/references/task-folder-schema.md` | none | none | No `.claude/` refs in source |
| `.claude/docs/philosophy-guide.md` | `frameworks/praxis/docs/philosophy-guide.md` | `docs→frameworks` (table entry) | none | 1 ref: table row updated to reflect new tree structure |
| `.claude/docs/getting-started.md` | `frameworks/praxis/docs/getting-started.md` | `specs→context`, `config→context`, `templates/framework→frameworks`, `lessons→context` | none | 5 refs: spec mention, config path, key files section |
| `.claude/docs/troubleshooting.md` | `frameworks/praxis/docs/troubleshooting.md` | `config→context`, `specs→context`, `templates/framework→frameworks`, `skills→routes` | none | 4 refs: config path, specs path, templates path, skills/SKILL.md path |
| `.claude/docs/skills-reference.md` | `frameworks/praxis/docs/skills-reference.md` | `specs→context`, `diagrams→context` | none | 10 spec path refs + 2 diagrams path refs rewritten |
| `.claude/diagrams/praxis/task-execution-pipeline.md` | `frameworks/praxis/diagrams/task-execution-pipeline.md` | `diagrams/spec→archive` | `.claude/specs/archive/praxis-v3` (intentional) | Gotcha #3: `spec: .claude/specs/praxis-v3` → `spec: .claude/specs/archive/praxis-v3`. Archive confirmed present. |
| `.claude/diagrams/praxis/orchestrator-control-flow.md` | `frameworks/praxis/diagrams/orchestrator-control-flow.md` | `diagrams/spec→archive` | `.claude/specs/archive/praxis-v3.1` (intentional), `.claude/parallel-worktrees/` (intentional) | Gotcha #3 applied. `.claude/parallel-worktrees/` at line 277 is harness state, intentionally preserved. |
| `.claude/diagrams/praxis/feedback-loop.md` | `frameworks/praxis/diagrams/feedback-loop.md` | `diagrams/spec→archive` | `.claude/specs/archive/praxis-v3.1` (intentional) | Gotcha #3 applied. |
| `.claude/diagrams/praxis/template-composition-flow.md` | `frameworks/praxis/diagrams/template-composition-flow.md` | `diagrams/spec→archive`, `templates/framework→frameworks`, `mermaid-node-label` | `.claude/specs/archive/praxis-v3.1` (intentional) | Gotcha #3 applied. Prose ref at line 18 + Mermaid node label at line 65 both updated. |
| `.claude/scripts/worktree-setup.sh` | `frameworks/praxis/scripts/worktree-setup.sh` | none (script internal preserved) | `${MAIN_WORKTREE}/.claude/parallel-worktrees` (intentional) | Gotcha #1: `${MAIN_WORKTREE}/.claude/parallel-worktrees` is runtime-variable-based path to harness state. Preserved. |
| `.claude/scripts/worktree-cleanup.sh` | `frameworks/praxis/scripts/worktree-cleanup.sh` | none (script internal preserved) | `${MAIN_WORKTREE}/.claude/parallel-worktrees` (intentional) | Same as worktree-setup.sh. |
| `.claude/scripts/worktree-cleanup-all.sh` | `frameworks/praxis/scripts/worktree-cleanup-all.sh` | none (script internal preserved) | `${MAIN_WORKTREE}/.claude/parallel-worktrees` (intentional) | Same. |
| `.claude/scripts/worktree-merge.sh` | `frameworks/praxis/scripts/worktree-merge.sh` | none | none | No rewrite families match. Line 7 usage string says "e.g. `.claude/worktrees/<name>`" — this is `.claude/worktrees/` (not `.claude/parallel-worktrees/`) and is an illustrative comment in a help string, not a functional path. No rewrite family covers `.claude/worktrees/`. Left as-is; the comment was already slightly stale (actual worktrees are under `parallel-worktrees/`). Flagged for human awareness. |
| `.claude/scripts/worktree-registry.sh` | `frameworks/praxis/scripts/worktree-registry.sh` | none (script internal preserved) | `${MAIN_WORKTREE}/.claude/parallel-worktrees` (intentional) | Gotcha #1 applies. |
| `.claude/scripts/worktree-db.sh` | `frameworks/praxis/scripts/worktree-db.sh` | none | none | No `.claude/` refs in source. |
| `.claude/scripts/worktree-nginx.sh` | `frameworks/praxis/scripts/worktree-nginx.sh` | none | none | No `.claude/` refs in source. |
| `.claude/scripts/worktree-hosts.sh` | `frameworks/praxis/scripts/worktree-hosts.sh` | none | none | No `.claude/` refs in source. |
| `.claude/scripts/worktree-wp-setup.sh` | `frameworks/praxis/scripts/worktree-wp-setup.sh` | none | none | Line 52 comment says "Worktrees live under `.claude/worktrees/` within the project" — same `.claude/worktrees/` pattern as worktree-merge.sh, no rewrite family covers it, stale comment. SCRIPT_DIR/dirname pattern at line 15 is runtime resolution, preserved. |

### Discovered surprise: `templates/scout/` directory

The source `.claude/templates/` directory contains a `scout/` subdirectory not mentioned in the manifest. On inspection, `ls -la .claude/templates/scout/` returned no files — only sub-directories were present (the listing showed `basic-field-types`, `compound-fields`, etc.). These appear to be per-spec task context directories that accumulated under a misplaced path, not template files. Decision: **skip** — this directory does not contain template files that belong in `frameworks/praxis/templates/`, and the manifest explicitly excludes it (it is not in the enumerated list). The manifest is authoritative; the spec subdirectories in `templates/scout/` are project context, not framework templates.

## Deviations

**File count is 48, not 46**: The manifest Section F says "Authoritative file count: 46" but the explicit per-file enumeration in Sections A–E adds to 48 (3 base + 9 generator + 2 evaluator + 3 documentation + 5 handoff + 4 review + 1 composition-diagram = 27 templates; plus 4 references + 4 docs + 4 praxis diagrams + 9 scripts = 48). The evaluator's check `find frameworks/praxis -type f | wc -l` will return `48`, not `46`. The per-file enumeration is the authoritative scope and it was followed exactly. The Section F tally appears to have undercounted by 2.

**`templates/scout/` directory**: Not mentioned in manifest. Found during pre-copy discovery. Determined to be project context artifact directories (spec-specific task context), not framework templates. Skipped with explicit reason recorded.

**Mermaid node label update in `template-composition-flow.md`**: The gotcha instructions cover the frontmatter `spec:` rewrite and the prose line at line 18. The Mermaid node at line 65 also contained a `.claude/` reference ("reference docs under `.claude/`"). This was an extension of gotcha #3's spirit (conceptual path description, not a literal spec path). Updated the label from "reference docs under `.claude/`" to "reference docs under `frameworks/praxis/`" since this diagram teaches the template selection criteria. Judgement call: semantic accuracy matters for a prescriptive diagram.

**`skill-implementation.md` host-layer prose**: Lines 33–34 reference `.claude/skills/` and `.claude/agents/` as prose describing Claude Code's auto-discovery mechanism. The spec's acceptance criteria says "a grep for `.claude/skills/`... must return zero hits" but also says "references... are acceptable since those remain in `.claude/` by design." The manifest explicitly notes these prose references "stay as-is." Left unchanged. Evaluator's grep sweep will see this as a hit; this handoff provides the justification for why it is intentional.

## Lessons applied

**`fix-all-errors`**: Applied proactively. Every file with any `.claude/` reference was scanned and rewritten, not just the ones that "obviously" needed it. The `template-composition-flow.md` Mermaid node label was caught this way — it wasn't covered by any explicit rewrite family in the manifest but was a stale `.claude/` conceptual reference. The stale `.claude/worktrees/` comments in `worktree-merge.sh` and `worktree-wp-setup.sh` were identified and explicitly recorded rather than silently left, so the evaluator can make an informed decision on whether to update them.

**`sweep-table-in-handoff`**: The sweep table above has one row per source file with explicit columns for families applied and refs remaining. Every intentionally-preserved reference is called out with a reason, not left as implicit. The discovered surprise (`templates/scout/`) is also recorded with a decision and reason, making the coverage auditable by structure.
