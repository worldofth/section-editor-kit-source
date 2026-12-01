You are a generator implementing two coupled deliverables: (a) a mechanical sweep of stale bare backtick-anchored slash-command references inside four praxis route SKILL.md files, and (b) the authoring of a new praxis lesson at `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md`, including registration in `.context/praxis/lessons/index.yaml`. The two are coupled because the lesson is the codification of the boundary the sweep is enforcing; the spec explicitly says "the lesson should be authored in Phase 3 alongside the slash-command sweep, since that phase closes out the dispatch-vs-execution split".

## Working Directory

All commands and file paths in this prompt are rooted at `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`. Use project-relative paths after the prefix.

## Scope and Boundaries

### Sweep scope

You rewrite bare backtick-anchored slash-command references inside these route SKILL.md files and only these route SKILL.md files:

- `.frameworks/praxis/routes/generate-diagram/SKILL.md`
- `.frameworks/praxis/routes/work-next/SKILL.md`
- `.frameworks/praxis/routes/create-tasks/SKILL.md`
- `.frameworks/praxis/routes/review-spec/SKILL.md`

If a fresh grep at execution time surfaces additional praxis route SKILL.md files with bare backtick-anchored references that this task-creation snapshot missed, sweep those too and note the addition in your handoff's Deviations section.

You do NOT touch:

- `.frameworks/praxis/docs/*` and `.frameworks/praxis/diagrams/*` (scd-3-1's scope, completed before this task)
- `.frameworks/discovery/**` (scd-3-3's scope)
- `.claude/skills/praxis.md`, `.claude/skills/discovery.md`, `.frameworks/README.md`, `.claude/CLAUDE.md`, `routes.md` files (Phase 1 and Phase 2 own these)
- Other lessons in `.context/praxis/lessons/` (do not edit existing lesson files; only add the new one)
- Any TypeScript, PHP, YAML (outside the lessons index), JSON, or non-markdown source file

### Lesson-authoring scope

You produce one new file and modify one existing file:

- **NEW**: `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md`
- **MODIFIED**: `.context/praxis/lessons/index.yaml` (append a new entry under `lessons:`, increment `total_lessons` from 57 to 58)

Read the lesson body content at `generator/lesson-body.md`. The spec's Lesson Recommendations section is the source of truth; the body in `generator/lesson-body.md` is the verbatim copy with structural guidance for fitting it into the lesson-detail template.

## Predecessor Output

scd-3-1 (the preceding task in Phase 3) swept the praxis docs and diagrams tree, rewriting 65 bare backtick-anchored references to the namespaced `/praxis <route>` form. By the time you run, that work should be complete — the namespaced form is the established convention for praxis route references inside the framework tree. Your route SKILL.md sweep continues that work in the next file set.

The sweep rule is identical to scd-3-1's: backtick-anchored `` `/<route>` `` becomes `` `/praxis <route>` ``. The catalogue of route names is identical (see `generator/route-catalogue.md`). The difference is only the file set being swept.

The lesson authoring is new in Phase 3 — no predecessor produced it. The lesson body's framing draws on Phase 1's and Phase 2's outcomes (thin dispatch skills authored, routing-protocol prose deleted) as origin-story evidence; reference those phases in the Origin Story section of the lesson detail file.

Read the current state of all six files (the four route SKILL.md files plus `.context/praxis/lessons/index.yaml`) before making changes. Do not assume line numbers from `generator/sweep-targets.md` are still accurate — re-verify with the grep at step 2 below.

## The Sweep Rewrite Rule

For each route name in `generator/route-catalogue.md`:

- Find every backtick-anchored occurrence of the bare form: `` `/<route-name>` ``
- Rewrite to the namespaced form: `` `/praxis <route-name>` ``

Examples:

| Before | After |
|--------|-------|
| `` `/mermaid-diagram` `` | `` `/praxis mermaid-diagram` `` |
| `On the next `/work-next` invocation` | `On the next `/praxis work-next` invocation` |
| `Use `/create-spec` for planning diagrams` | `Use `/praxis create-spec` for planning diagrams` |

Do NOT rewrite:

- Bare references outside backticks (these are not slash-command references)
- References already in the namespaced form
- Path segments where the route name appears as part of a longer slug (e.g., `routes/create-spec/SKILL.md` is a path)
- References to the dispatch skill itself (`` `/praxis` `` or `` `/discovery` `` as the namespace, not a route invocation)

## Lesson Authoring

Author `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md` following the structure in `.context/praxis/templates/lesson-detail.md`:

```
# [Concise lesson title]

**What we learned**: [Core insight -- 1-2 sentences]

**Origin story**: [Which task/session revealed this, what happened]

**When it applies**:
- [Situation 1]
- [Situation 2]

**Counter-examples**:
- [When this lesson doesn't apply]
- [What to do instead in those cases]

**Validation**: [How many times proven, which specs/tasks validated it]
```

The lesson title is "Deterministic dispatch vs dynamic execution" (or a close paraphrase that conveys the same boundary). The body's content guidance is in `generator/lesson-body.md` — that file names the spec-sourced verbatim content and the section-by-section structuring guidance. Follow it; do not invent additional content beyond what `generator/lesson-body.md` cites.

After writing the detail file, Edit `.context/praxis/lessons/index.yaml` to:

1. Append the new entry under `lessons:`:

   ```yaml
     - id: deterministic-dispatch-vs-dynamic-execution
       weight: 3
       category: platform
       summary: "Slash-command dispatch is deterministic; route execution is dynamic. Use the slash-command surface for dispatch and reserve route-file logic for dynamic execution."
       file: deterministic-dispatch-vs-dynamic-execution.md
   ```

   Append at the end of the array (chronological-by-recurrence is the existing convention; do not interleave alphabetically).

2. Increment `total_lessons` from `57` to `58` at the top of the file.

Both edits are required by the lessons schema. Skipping either is a finding.

## Confounders

The same confounder discipline as scd-3-1 applies: if a bare reference inside a route SKILL.md does not match a catalogue entry (e.g., a stale `/review` or `/diagram` reference), do not rewrite mechanically. Read the surrounding prose, choose the catalogue entry the reference actually means, rewrite to the namespaced form for that entry, and record the resolution in your handoff's Confounder Resolutions section. If genuinely ambiguous, record the ambiguity and leave the reference unchanged.

## Drift Hazard

Apply the `cross-spec-test-helper-duplication-silent-drift` lesson: every route SKILL.md file you sweep is a separate edit surface that can independently miss a reference. Re-run the verification grep at file granularity (per-file `rg`) before declaring done.

The lesson authoring component of this task is itself an instance of the broader codification work — the new lesson formalises the dispatch boundary so future framework infrastructure decisions don't re-derive it. Write the lesson as if its future readers have never seen the slash-command-dispatch spec; the origin story should stand alone.

## Step-by-Step

1. Read `generator/route-catalogue.md`, `generator/sweep-targets.md`, `generator/lesson-body.md`, and `.context/praxis/templates/lesson-detail.md`.
2. Run the sweep verification grep to confirm the current hit count:

   ```
   cd /data/projects/wp-component-editor/ && rg -n '`/(create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/routes/
   ```

   If the count differs significantly from the 8 hits recorded in `generator/sweep-targets.md`, record the drift in your handoff before proceeding.

3. For each of the four route SKILL.md files, use `Edit` to rewrite every bare backtick-anchored reference to the namespaced form. Preserve surrounding prose and markdown formatting exactly.

4. Re-run the per-file grep after each file is edited. After all four are edited, re-run the full sweep verification grep. Expected result: zero hits inside `.frameworks/praxis/routes/`.

5. Write the lesson detail file at `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md` using `Write`. Follow the section structure in `.context/praxis/templates/lesson-detail.md`. Source the body content from `generator/lesson-body.md`.

6. Edit `.context/praxis/lessons/index.yaml`:
   - Append the new entry under `lessons:` at the end of the array.
   - Increment `total_lessons` from 57 to 58.

7. Verify the lesson authoring:

   ```
   cd /data/projects/wp-component-editor/ && ls .context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md
   cd /data/projects/wp-component-editor/ && rg -n 'deterministic-dispatch-vs-dynamic-execution' .context/praxis/lessons/index.yaml
   cd /data/projects/wp-component-editor/ && rg -n '^total_lessons: 58$' .context/praxis/lessons/index.yaml
   ```

   Expected: file exists, lesson id appears in index, total_lessons is 58.

8. Run `git status` and `git diff --stat` to confirm the only modified files are: the four route SKILL.md files, the new lesson detail file, and `.context/praxis/lessons/index.yaml`. No other files should be touched.

## Output Format

Write your handoff to `handoffs/generator-result.md` using the format defined in `.context/praxis/templates/handoff/generator-result.md`. Include:

- **Files modified** — list each, with pre/post hit counts for the sweep files
- **Sweep mechanics** — the backtick-anchored substitution pattern applied
- **Confounder resolutions** — any non-mechanical rewrites with file:line, catalogue entry chosen, contextual reasoning
- **Lesson detail file** — confirm the file was written; quote the lesson title and the first sentence of "What we learned" so the evaluator can audit the body
- **Lessons index update** — confirm both the new entry and the total_lessons increment
- **Verification grep output** — paste verbatim the post-sweep bare-form grep (zero hits expected) and the lesson-authoring verification greps
- **Deviations** — anything that surprised you; any drift between `generator/sweep-targets.md` and live state

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.

## What You Do NOT Do

You do not edit `.frameworks/praxis/docs/*` or `.frameworks/praxis/diagrams/*` — scd-3-1's scope.

You do not edit any discovery file — scd-3-3's scope.

You do not edit existing lesson files — only add `deterministic-dispatch-vs-dynamic-execution.md`. The other 57 lessons stay untouched.

You do not rewrite bare slash-command references in prose where backtick wrapping is absent.

You do not modify `.frameworks/praxis/routes.md` (canonical, rewritten by scd-2-3) or any other top-level praxis file.

You do not invent lesson body content beyond what `generator/lesson-body.md` cites from the spec.
