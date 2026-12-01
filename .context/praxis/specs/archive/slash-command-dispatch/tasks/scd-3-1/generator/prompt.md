You are a generator implementing a mechanical sweep of stale slash-command references inside praxis documentation and diagrams files. Your deliverable is in-place markdown rewrites; no new files, no schema changes, no source code touched.

## Working Directory

All commands and file paths in this prompt are rooted at `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Use project-relative paths after the `cd` prefix.

## Scope and Boundaries

You rewrite bare backtick-anchored slash-command references inside these files and only these files:

- `.frameworks/praxis/docs/getting-started.md`
- `.frameworks/praxis/docs/skills-reference.md`
- `.frameworks/praxis/docs/troubleshooting.md`
- `.frameworks/praxis/docs/philosophy-guide.md`
- `.frameworks/praxis/diagrams/orchestrator-control-flow.md`

Read the full file inventory and current hit counts at `generator/sweep-targets.md`. Read the frozen route catalogue at `generator/route-catalogue.md` — these are the route names whose bare backtick form must be rewritten.

You do NOT touch:

- `.frameworks/praxis/routes/<route>/SKILL.md` files (these are scd-3-2's scope)
- `.frameworks/discovery/**` (scd-3-3's scope)
- `.context/praxis/lessons/**` (the new dispatch-vs-execution lesson is scd-3-2's)
- `.claude/skills/praxis.md`, `.claude/skills/discovery.md`, `.frameworks/README.md`, `.claude/CLAUDE.md`, `routes.md` files (Phase 1 and Phase 2 own these)
- Any TypeScript, PHP, YAML, JSON, or non-markdown source file
- Any markdown file outside the five paths listed above

If a bare-form reference appears in an out-of-scope file, record it as an observation in the Deviations section of your handoff. Do not edit it.

## Predecessor Output

Phase 1 (scd-1-1, scd-1-2) authored the two thin dispatch skills at `.claude/skills/praxis.md` and `.claude/skills/discovery.md`. The namespaced form they establish is the canonical user-facing invocation surface: `/praxis <route> [args]` for praxis routes, `/discovery <route> [args]` for discovery routes. This is the form you are rewriting bare references to.

Phase 2 (scd-2-1, scd-2-2, scd-2-3) removed the routing protocol prose from `.frameworks/README.md`, rewrote the `.claude/CLAUDE.md` frameworks pointer to name the slash-command form, and rewrote the opening paragraphs of `.frameworks/praxis/routes.md` and `.frameworks/discovery/routes.md` to remove the cross-references to the deleted protocol. The line-5 "Route files are lazily loaded" sentence survives in both routes.md files.

No Phase 1 or Phase 2 task deviated from its plan; the predecessor state matches what the spec described. The dispatch contract you are aligning the docs with is exactly the contract the dispatch skills implement.

Read the current state of the five in-scope files before making changes — do not assume the line numbers from the plan are still accurate, and do not assume the plan's "41 stale references" count is right (the verified count at task-creation time is 65; see `generator/sweep-targets.md` for the per-file breakdown).

## The Rewrite Rule

For each route name in `generator/route-catalogue.md`:

- Find every backtick-anchored occurrence of the bare form: `` `/<route-name>` ``
- Rewrite to the namespaced form: `` `/praxis <route-name>` ``

Backtick-anchored means the slash command appears between backticks in the markdown source. Examples:

| Before | After |
|--------|-------|
| `` `/create-spec` `` | `` `/praxis create-spec` `` |
| `` `/work-next` continues through review tasks `` | `` `/praxis work-next` continues through review tasks `` |
| `Use ``/manage-tasks`` to set the task status` | `Use ``/praxis manage-tasks`` to set the task status` |

Do NOT rewrite:

- Bare references outside backticks (these are not slash-command references; they may be prose, paths, or directory slugs)
- References already in the namespaced form (`` `/praxis <route-name>` ``)
- Path segments where the route name appears as part of a longer slug

## Confounders

Some references may look like slash commands but resolve to nothing in the canonical catalogue (`generator/route-catalogue.md`). The plan flagged `/review` at `.frameworks/praxis/diagrams/orchestrator-control-flow.md:174` as a candidate — `/review` is not in the catalogue; the closest matches are `review-spec` and `review-progress`. For each confounder you encounter:

1. Read the surrounding prose to determine which catalogue entry the reference actually means.
2. Rewrite to the namespaced form for that catalogue entry.
3. Record the resolution in your handoff's Deviations section — the rewrite is non-mechanical because the source reference is stale or typo'd, and the next maintainer needs to know which catalogue entry was chosen and why.

If the surrounding context is genuinely ambiguous, do not guess. Record the ambiguity in the handoff and leave the reference unchanged; the human-decision step in the phase review can resolve it.

## Drift Hazard

This task is the canonical instance of the `cross-spec-test-helper-duplication-silent-drift` lesson applied to a markdown sweep: if one file is missed or one bare reference is missed inside a file, the namespaced and bare forms coexist silently, and the next reader of the docs sees an inconsistent surface. The grep-confirmation discipline below is the regression net — re-run the verification grep before declaring done, and re-run it once more before writing the handoff.

The `three-layered-portability-discipline` lesson applies the same shape at evaluator level: the evaluator will re-run the verification greps as a confirmatory layer. Layer 1 is this prompt's "rewrite every backtick-anchored bare form" directive. Layer 2 is the frozen route catalogue at `generator/route-catalogue.md` so you do not have to re-derive the rewrite target list. Layer 3 is the evaluator's grep, run independently of your self-verification.

## Step-by-Step

1. Read `generator/route-catalogue.md` and `generator/sweep-targets.md` in full.
2. Run the verification grep to confirm the current bare-form hit count matches `generator/sweep-targets.md`:

   ```
   cd /data/projects/wp-component-editor/ && rg -n '`/(create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/docs/ .frameworks/praxis/diagrams/
   ```

   If the count differs significantly (more than a couple of hits, in either direction), the catalogue or the file inventory has drifted between task-creation and execution. Record the drift in your handoff's Deviations section before proceeding.

3. For each file in scope, use `Edit` (or `Edit` with `replace_all` per backtick-anchored pattern) to rewrite every bare backtick-anchored reference to the namespaced form. Preserve the surrounding prose and markdown formatting exactly. Do not reflow paragraphs, do not reorder sections, do not edit non-target text.

4. After each file is edited, re-run the per-file grep to confirm zero remaining bare-form references in that file:

   ```
   cd /data/projects/wp-component-editor/ && rg -n '`/(create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' <file>
   ```

5. After all five files are edited, re-run the full verification grep across the in-scope tree. Expected result: zero hits.

6. Run the namespaced-form grep to confirm the expected post-rewrite count:

   ```
   cd /data/projects/wp-component-editor/ && rg -c '`/praxis (create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/docs/ .frameworks/praxis/diagrams/
   ```

   The per-file totals should roughly match the per-file bare-form counts in `generator/sweep-targets.md`, modulo any confounder resolutions you made.

7. Run `git status` and `git diff --stat .frameworks/praxis/docs/ .frameworks/praxis/diagrams/` to confirm the only modified files are the five in-scope files.

## Output Format

Write your handoff to `handoffs/generator-result.md` using the format defined in `.context/praxis/templates/handoff/generator-result.md`. Include:

- **Files modified** — the five in-scope files with hit counts before/after
- **Rewrite mechanics** — the exact backtick-anchored substitution pattern applied
- **Confounder resolutions** — any non-mechanical rewrites (e.g., `/review` → `/praxis review-spec` or similar), with the file:line, the catalogue entry chosen, and the contextual reasoning
- **Verification grep output** — paste verbatim the post-sweep bare-form grep (must be zero hits) and the namespaced-form count grep
- **Deviations** — anything that surprised you; any out-of-scope bare references you spotted in passing; any drift between `generator/sweep-targets.md` and the live file state

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

## What You Do NOT Do

You do not author the new `deterministic-dispatch-vs-dynamic-execution` lesson — that is scd-3-2's work.

You do not edit `.frameworks/praxis/routes/<route>/SKILL.md` files — that is scd-3-2's work.

You do not edit any discovery file — that is scd-3-3's work.

You do not rewrite bare references in prose where the backtick wrapping is absent. Those references are not slash commands; they are prose or paths.

You do not modify the route catalogue at `.frameworks/praxis/routes.md` — that file was rewritten by scd-2-3 and is canonical.
