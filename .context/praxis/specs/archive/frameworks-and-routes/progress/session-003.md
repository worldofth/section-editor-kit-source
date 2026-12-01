## Session 3 - 2026-04-22T00:00:00Z

### Task: far-2-1 - Migrate 13 praxis skills to frameworks/praxis/routes/ with coordinated path-rewrite sweep
**Status**: passed
**Complexity**: 4hr

### Summary

The migration of 13 praxis skills from `.claude/skills/` to `frameworks/praxis/routes/` succeeded with 12 rewrite families applied across 18 destination files and 4 intentionally-preserved references (parallel-worktrees). The generator applied three prescribed lessons (sweep-table-in-handoff, fix-all-errors, handoff-runtime-read) with rigorous sweep-table documentation and deviation tracking. The evaluator verified all migrations through six phases of structural, stale-path, and correctness checks, confirming zero stale references in the destination tree.

### What was done

The generator copied all 13 praxis skill directories from `.claude/skills/` into the framework tree at `frameworks/praxis/routes/<route-name>/`, preserving each directory's internal structure including mermaid-diagram's reference subdirectory (5 syntax reference files). For each of the 18 destination files, the generator applied the 12 path-family rewrite rules from the route-manifest (diagrams→context, lessons→context, templates→frameworks, scripts→frameworks, references→frameworks, config→context, specs→context, docs→context) honoring 5 intentionally-preserved references (4 parallel-worktrees in work-next, 1 host-layer prose in create-next-task). Total rewrites applied: 101 sites across the 13 SKILL.md files. Frontmatter preserved byte-identically except for a single mermaid-diagram description field rewrite (per Gotcha 4 exception). A dedicated slash-syntax prose appendix was created with 16 entries logged for Phase 7 disposition.

The evaluator confirmed all migrations through 6 phases:

- **Phase 1**: Structural verification — exactly 13 route directories, 18 files total (13 SKILL.md + 5 reference), all routes present.
- **Phase 2**: Stale-path sweep — zero hits on primary pattern; preserved parallel-worktrees verified at exactly 4 lines (209, 245, 261, 317); slash-syntax appendix spot-checked across three routes.
- **Phase 3**: Per-route spot-checks on create-next-task (25 of 26 refs rewritten), work-next (14 scripts rewritten, 4 preserved), mermaid-diagram (self-reference correctly updated).
- **Phase 4**: Source preservation — `.claude/skills/` untouched, all changes confined to `far-2-1/handoffs/`.
- **Phase 5**: Sweep-table audit — 18 rows with destination-path accuracy, ref-count consistency, preserved-references rationale.
- **Phase 6**: Qualitative review — git-diff confirms expected changes, frontmatter preservation correct (single Gotcha 4 exception documented), deviations well-justified with explicit rationale.

### Deviations from Plan

Four documented deviations were applied by the generator and verified by the evaluator:

**Terminology updates (create-plan, create-tasks)**: Both files contained "reference docs under `.claude/`" describing the concept of praxis infrastructure. This phrase uses `.claude/` as a category name, not a path reference. Updated to "reference docs under `frameworks/praxis/`" so agents reading the copy in its new location see the actual new location for this tree. Rationale: `fix-all-errors` lesson — in-spirit path concepts get updated even when they don't match a named rewrite family exactly. Per Deviations section of generator-result-1.md.

**mermaid-diagram frontmatter description field**: The `description` field contained `in .claude/diagrams/` — an actual path reference. Per Gotcha 4 explicit exception ("if the description field text itself contains a `.claude/...` path reference, that specific path inside the description value should be rewritten"), this was rewritten to `in context/praxis/diagrams/`. Only frontmatter modification across all 13 routes. Per Deviations section of generator-result-1.md.

**pause route example path argument**: Line 20 shows invocation example `/pause .claude/specs/progress-consumption 2 3`. The `/pause` is slash-syntax (not a path), but `.claude/specs/progress-consumption` is a filesystem path argument that falls under `specs→context` family. Rewritten to `context/praxis/specs/progress-consumption`. Judged as a path reference (not prose) because it resolves to a filesystem location. Per Deviations section of generator-result-1.md.

**create-next-task line 244 preserved prose**: "reference docs under `.claude/`" at line 244 describes the class of tasks with empty validations (praxis infrastructure). The `.claude/` here is a category name in host-layer context, not a reference to moved content. Preserved as-is. Same class of finding as Phase 1's skill-implementation.md host-layer prose. Per Deviations section of generator-result-1.md.

### Predecessor Carry-Over

Phase 1 review flagged M1 (per-file enumeration is authoritative) and M3 (stale comments in `.claude/worktrees/`). This task:

- **M1 reinforced**: The sweep table contains one row per destination file (18 rows covering all 13 SKILL.md + 5 reference files), making every rewrite decision auditable by structure per evaluator Phase 5a. The evaluator's Phase 6d explicitly verifies sweep-table claims against disk (spot-checking create-spec, work-next, compact-lessons, create-next-task ref counts) — discipline from Phase 1 review M2 encoded.
- **M3 avoided**: No new stale comments in `.claude/worktrees/` were introduced. Phase 1 review's comment cleanup (removing references to `.claude/worktrees/` paths that no longer reflect current structure) is not repeated here; the task is additive migration, not revision.

### Acceptance Evidence

**Generator sweep table** (generator-result-1.md):
- 18 rows (13 SKILL.md + 5 reference files), all routes named, destination paths accurate
- Ref counts verified: create-spec 12→0, work-next 18→4, compact-lessons 12→0, create-next-task 26→1
- Rewrite families documented for each route, preserved references cited with explicit rationale
- Slash-syntax prose appendix with 16 entries across 8 routes (lines, text, disposition)
- Final verification output: 18 files found, 13 route directories, zero stale-path hits, 4 parallel-worktrees preserved, sources untouched

**Evaluator six-phase sweep** (evaluator-result-1.md):
- Phase 1: Exactly 13 routes, exactly 18 files, exact 5-file mermaid reference match
- Phase 2a: Primary stale-path sweep zero hits (inclusive of 20 rewrite families)
- Phase 2b: Preserved references sanity check — exactly 4 parallel-worktrees at correct lines, zero parallel-worktrees outside work-next
- Phase 2c: Slash-syntax appendix spot-checks (review-progress, generate-diagram, work-next) all matched disk
- Phase 3a–3c: Spot-check rewrites on high-density routes (create-next-task 25 of 26 rewritten; work-next 12 scripts rewritten; mermaid-diagram self-reference updated)
- Phase 4: Git diff confirms sources untouched
- Phase 5: Sweep-table audit (18 rows, destination accuracy, ref count consistency across 4 spot-checked routes)
- Phase 6: Qualitative review — frontmatter preservation correct (sole mermaid-diagram description rewrite documented), deviations well-reasoned

### Lessons Applied

**sweep-table-in-handoff**: Applied by generator constructing 18-row sweep table with full column discipline (source, destination, ref count before/after, rewrite families, preserved refs, notes). All judgement calls (mermaid-diagram frontmatter rewrite, terminology updates, pause example path) called out in both Notes column and Deviations section. Evaluator Phase 5 audited table against disk (destination-path accuracy, ref-count consistency) and Phase 6d spot-checked Notes claims. Generator-result-1.md confirms "Handoff write (generator-result-1.md) completed on first attempt with all 18 sweep table rows."

**fix-all-errors**: Applied to catch in-spirit rewrites beyond mechanical families. The two "reference docs under `.claude/`" phrases in create-plan and create-tasks use `.claude/` as a category concept; generator caught both and updated for semantic accuracy. mermaid-diagram frontmatter description rewrite caught same way (named families don't explicitly call out frontmatter, but Gotcha 4 exception makes it in-scope). Generator-result-1.md states: "Updated for semantic accuracy. The mermaid-diagram frontmatter description was also caught this way."

**handoff-runtime-read**: Applied by re-reading far-1-1's generator-result-1.md and evaluator-result-1.md at session start to confirm 48-file framework tree exists at specific paths before writing rewrites targeting them. Generator confirmed paths like `frameworks/praxis/templates/composition-diagram.md`, `frameworks/praxis/references/task-folder-schema.md`, `frameworks/praxis/references/manifest-schema.md`, `frameworks/praxis/references/communication-style.md` all exist before rewrite targets. Evaluator-result-1.md confirmed `frameworks/praxis/routes/` directory exists and is empty (expected precondition). Generator-result-1.md confirms: "Applied by re-reading ... at session start to confirm the 48-file framework tree exists at the specific paths before writing rewrites that point at them."

### Issues Encountered

No blocking issues. The evaluator's process reflection noted one minor documentation inaccuracy (non-functional): the work-next sweep table Notes claim "14 script refs rewritten" but actual count is 12 on both source and destination. All 12 refs are correctly rewritten; only the documented count in the Notes column was wrong. Not a missed rewrite.

### Validations

No automated validations run (task_complexity: migration of markdown documentation, no code changes). The sweeping and spot-checking discipline is the primary correctness artefact per the prompt design.

### Next Action

Task passed. The next phase task is **far-2-review** (Phase 2 review — routes migration), which requires human-decision step before proceeding.

