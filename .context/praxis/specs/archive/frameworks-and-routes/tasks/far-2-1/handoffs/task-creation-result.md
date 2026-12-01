# Task Creation Result — far-2-1

## Task overview

far-2-1 ("Migrate 13 praxis skills to frameworks/praxis/routes/ with coordinated path-rewrite sweep") is the sole implementation task of Phase 2 and the second implementation task of the frameworks-and-routes spec overall. It copies the 13 praxis skill directories from `.claude/skills/` into the framework tree that far-1-1 built under `frameworks/praxis/`, placing them at `frameworks/praxis/routes/<route-name>/` and applying the full set of path-family rewrites inside each copied file. The mermaid-diagram route's `reference/` sub-directory and its 5 Mermaid syntax reference files travel with the migration. Total destination files: 18 (13 SKILL.md + 5 reference files). Total path-family rewrites expected: on the order of 100–110 sites, with the ref-count-per-route varying from 0 (manage-tasks) to 26 (create-next-task).

This task exists because Phase 3 (routes.md authoring) and Phase 4 (init route authoring) depend on the routes directory being populated and the path references being consistent with the new tree shape. A missed rewrite in Phase 2 propagates as a runtime path-resolution failure in Phase 8's end-to-end validation exercise — the cost of a missed ref compounds later rather than surfacing immediately. The sole predecessor is far-1-1, whose output (the framework tree at `frameworks/praxis/templates/`, `references/`, `docs/`, `diagrams/`, `scripts/`) is the target that this task's rewrites point at. The generator prompt is structured to force a runtime handoff-read so the generator grounds its work in the actual disk state rather than the plan's captured numbers.

## Template catalogue patterns referenced

The task draws primarily from `generator/coordinated-fix.md`. The catalogue's "Suited for" list explicitly includes "Coordinated load/save symmetry fixes where both sides change together" and "Any task where the author's intent is 'close this cluster in one commit, not N separate tasks'" — the route migration fits the second framing exactly (one coordinated outcome closing 13 routes in one change set). The template contributes three first-class structural elements that are preserved in the adapted prompt:

1. The sweep-table deliverable contract, elevated from "nice to have" to a hard requirement with column discipline.
2. The "read before writing" and "batch independent operations" tool-use guidance.
3. Third-level-fix provisions — licensing the generator to extend scope into sites the mechanical family rules do not explicitly cover (e.g., inside markdown links or code blocks) while requiring explicit handoff documentation.

Sections of `coordinated-fix.md` stripped as non-applicable:

- Save-surface classification (no React/PHP HTML forms in scope).
- React/Blade stored-shape confirmation for `@foreach` loops (no Blade templates).
- Build step before browser validation (no compiled assets, no browser tests).
- The reconciliation-awareness and browser-crash-fallback lesson invocations (not prescribed for this task).

Substituted task-specific sections:

- A "Predecessor Output" section summarising far-1-1's 48-file output and Phase 1 review M1/M3 lessons, so the generator knows what exists on disk and what discipline to carry forward.
- A "Runtime-read predecessors" directive in the manifest (lessons prescribed includes `handoff-runtime-read`).
- A "Slash-syntax prose appendix" deliverable — a handoff section outside the sweep table, because slash-syntax prose is not a `.claude/` path reference and needs separate tracking for Phase 7.
- A "Final verification commands" block embedded in the prompt body so the generator runs the same commands the evaluator will run and catches gaps before handoff.

The evaluator prompt is a heavy adaptation of `evaluator/prompt.md`, carrying forward the six-phase migration-sweep structure introduced in far-1-1 with Phase 1 review refinements baked in:

- Phase 1 review L3 (`rg --pcre2` flag) is now in the sample command text of Phase 2a — the evaluator won't retry on first run.
- Phase 1 review M2 (scout/ rationale audit) is encoded as Phase 6d: the evaluator must verify sweep-table claims against disk rather than trusting the prose.
- The stripped sections match far-1-1: no Phase 1 mechanical checks (`type-check`, `lint`, `test`, `build`), no Phase 2 browser.
- A new Phase 2c explicitly checks the slash-syntax-prose appendix exists and is complete.

The documentation prompt is nearly verbatim from `documentation/standard.md`, specialised only with:
- This spec's progress and task-index paths.
- Explicit references to the three prescribed lessons (`sweep-table-in-handoff`, `fix-all-errors`, `handoff-runtime-read`) for the Lessons Applied section.
- Predecessor-carry-over reminder (Phase 1 review M1/M3) so the session narrative captures whether this task repeated or avoided those patterns.

Two static context files were authored for the generator to prevent scope ambiguity: `generator/route-manifest.md` (the authoritative 13-route inventory with ref counts, path-family rules, sweep-table contract, and runtime-verification commands) and `generator/gotchas.md` (seven non-mechanical rules covering slash-syntax prose, work-next parallel-worktrees preservation, mermaid-diagram self-references, frontmatter preservation, M1 per-file-authority, additive-migration discipline, and cross-tree reference targets).

## Validations rationale

The `validations` array is empty. Each possible validation and why:

- `type-check` — omitted. No `.ts` or `.tsx` files change. Running `npm run type-check` is noise.
- `lint` — omitted. No TypeScript source; lint is off-scope for markdown.
- `test` — omitted. No behaviour changes; Vitest has nothing new to exercise.
- `build` — omitted. No dist assets change.
- `php-test` — omitted. No PHP.
- `browser` — omitted. No UI.

The path-sweep discipline that would normally be a "mechanical check" isn't in `.claude/config/commands.json` as a named command, so it doesn't fit the `validations` contract. Instead, it lives inside the evaluator prompt's six-phase migration-sweep structure — the same pattern far-1-1 used, refined per Phase 1 review findings.

## Prompt design choices

The generator prompt is optimised for a multi-site coordinated rewrite where the correctness surface is wide (13 routes × average ~8 refs per route ≈ 100+ rewrite sites) and the failure mode is quiet (a missed ref doesn't crash anything immediately; it fails at Phase 8). The sweep-table deliverable is the primary correctness artefact — one row per destination file, making every rewrite decision auditable by structure rather than by careful reading. That matches the `sweep-table-in-handoff` lesson's prescription directly.

The prompt is also structured to surface judgement points rather than let them pass silently. Three specific judgement patterns are called out:

- Slash-syntax prose references (`/work-next`, `/manage-progress` in narrative text) — explicitly NOT rewritten, explicitly logged in a dedicated handoff appendix for Phase 7 disposition. Without this explicit rule, a generator might reflexively rewrite them as path references.
- Stale references (paths pointing at content that doesn't exist in any tree) — explicitly NOT silently rewritten or silently left; surfaced as judgement calls. This carries the `fix-all-errors` discipline from Phase 1 forward.
- Third-level fixes (in-scope rewrites the mechanical rules don't explicitly cover — e.g., inside a code block, inside a markdown link) — licensed to apply, required to document.

The `refactors-replace` lesson's "remove the old approach" rule is explicitly NOT applicable here — the spec scopes this as additive migration, and `tasks/index.yaml` meta.rules has an explicit "refactors-replace lesson does NOT apply to this spec" entry. The prompt's Gotcha 6 reinforces the rule so a generator drawing on prior specs' discipline doesn't mistakenly delete `.claude/skills/` sources.

Context files selected:

- `spec.md` — the contract for the migration.
- `project-plan.md` — Phase 2's task description and Gotchas section.
- `generator/route-manifest.md` (authored for this task) — the 13-route inventory with per-route ref counts, 20-family rewrite rules, and sweep-table contract.
- `generator/gotchas.md` (authored for this task) — the seven non-mechanical rules separated from the mechanical families so the generator handles each with attention.
- `.claude/skills/create-next-task/SKILL.md` — highest-density route (26 refs), shows the variety of path families in one file.
- `.claude/skills/work-next/SKILL.md` — the route with parallel-worktrees preservation (4 sites) and the largest rewrite-vs-preserve split.
- `.claude/skills/mermaid-diagram/SKILL.md` — the route with a nested `reference/` sub-directory, shows the self-reference pattern.

Not included (and why): the lesson detail files for `sweep-table-in-handoff`, `fix-all-errors`, and `handoff-runtime-read` — the dynamic lessons-path injection in the pipeline supplies these at execution time; embedding them as static context would be redundant.

## Concerns and risks

The ref-count-per-route figures (26 for create-next-task, 18 for work-next, 13 for create-tasks, etc.) were captured at task-creation time from the current state of `.claude/skills/`. If any skill was edited between task authoring and task execution, the runtime counts will drift. The generator prompt acknowledges this (Step 1: "Run `rg -c '\.claude/' .claude/skills/<name>/SKILL.md` to get the current ref count... If the runtime count differs from Section A's captured count, record both in Notes.") — but a large drift (e.g., a skill edit that adds 5 new `.claude/` refs between authoring and execution) would reshape the sweep table's expected scope. The evaluator's Phase 5 spot-check uses runtime counts for verification, so quiet drift is detectable. A large drift should be surfaced in the generator's Deviations section.

Slash-syntax prose handling is the subtlest part of the task and is prone to two symmetric failure modes: over-rewriting (a generator treats `/work-next` as a path and rewrites it) and under-cataloguing (a generator correctly leaves `/work-next` alone but fails to log it in the appendix). The prompt addresses both: Gotcha 1 explicitly says "do NOT rewrite" and gives the distinguishing test (would the token resolve on disk today as-is?); Step 4's Gotcha 1 action requires an appendix entry for every occurrence. The evaluator's Phase 2c spot-checks three routes and cross-references against the appendix, which should catch under-cataloguing. Over-rewriting is caught by Phase 2a's primary sweep — a rewritten slash-syntax token would now point at a non-existent path like `frameworks/praxis/routes/work-next` without the `/` prefix, which is a stale ref the generator would need to explain in Deviations.

The work-next route's rewrite-vs-preserve split is the densest single-file decision: out of ~18 total `.claude/` refs, 4 are preserved (parallel-worktrees) and ~14 are rewritten (worktree-*.sh scripts). If the generator applies `replace_all: true` uniformly across work-next/SKILL.md, the parallel-worktrees preservation will fail. The Gotcha 2 explicitly names the 4 preserved line numbers at authoring time and directs the generator to re-verify with a runtime `rg -n "\.claude/parallel-worktrees"` command. The evaluator's Phase 2b confirms the count is exactly 4 in work-next and zero in all other routes. This is a well-guarded path but not a trivial one.

The mermaid-diagram route has a nested `reference/` sub-directory with 5 files. If the generator uses `cp` on just `.claude/skills/mermaid-diagram/SKILL.md` instead of `cp -r` on the whole directory, the reference files are missed. Phase 1b of the evaluator catches this (file count must be 18), and Phase 1d explicitly lists the reference subdirectory by name. This is a small but structurally-specific risk.

Phase 1 review carried forward two explicit lessons: M1 (per-file enumeration is authoritative, not aggregates) and the scout/ rationale discipline (sweep-table Notes must cite actual evidence, not recalled evidence). Both are embedded in the prompt text. If the generator ignores M1 and anchors on an aggregate count, the evaluator's Phase 1b mismatch check will surface it. If the generator cites inaccurate evidence in Notes, the evaluator's Phase 6d (new, responding to M2) will surface it. These guards are in place but they are qualitative — a disciplined generator will honour them naturally; a sloppy one will need to retry.

The 4-hour complexity estimate matches Phase 1 (also 4 hours). The sweep-table discipline is the primary scale-management tool; without it, the breadth of the task (18 files × ~100 rewrites) is easy to under-cover. Keep the table's column discipline (source, destination, ref count before, ref count after, families applied, refs preserved, notes) intact — Phase 1 taught us that dropping a column weakens verification.

Final note on prompt-length: the generator prompt is substantially longer than a typical `coordinated-fix.md` adaptation because the predecessor-context and gotcha-context carry a lot of structural detail. The two static context files (`route-manifest.md`, `gotchas.md`) absorb most of that detail, keeping the prompt body focused on methodology and deliverables. If the evaluator's process reflection surfaces "prompt too long to absorb" friction, the next iteration (Phase 6 is the natural candidate) should consider splitting the prompt into methodology and scope-inventory rather than packing both into the main prompt.
