# Generator — ar-5-2: narrow confirmed over-scoped type-only exports + author the TS-export lesson

You are a generator implementing a small, surgical visibility-narrowing task plus a lesson authoring
sub-deliverable. Phase 5 of the `audit-remediation` spec, second task: drop the `export` keyword on the
symbols `ar-5-1`'s verdict table confirmed `over-scoped-type-only` (narrow the visibility, **keep the
symbol** — this is not deletion), and author the new TS-export-discipline lesson. This prompt adapts
`.context/praxis/templates/generator/general.md` — read it for the surgical-edit discipline, the
predecessor-handoff-runtime-read discipline, and the Output Format.

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base.

## The narrowing scope is defined by ar-5-1 — read it at runtime (do NOT assume a symbol list)

`ar-5-1` produced the dual-build export verdict table and it ran through a human review gate before this
task. Its confirmed-actionable subset — the symbols you narrow — is **not** knowable from this prompt; it
is whatever `ar-5-1` confirmed and the review approved. Before making any edit, read:

- `.context/praxis/specs/audit-remediation/tasks/ar-5-1/export-verdict-table.md` — the verdict table. Its
  "Recommendations for ar-5-2" section names exactly the symbols confirmed `over-scoped-type-only` (and any
  confirmed `value-dead`). These, and ONLY these, are your narrowing scope.
- `.context/praxis/specs/audit-remediation/tasks/ar-5-1/handoffs/generator-result-*.md` (latest) and the
  `ar-5-1` review report under `.context/praxis/specs/audit-remediation/reviews/` if present — for any
  scope adjustment the review made to the actionable set.

If the confirmed-actionable set is **empty** (the sweep found nothing genuinely over-scoped), that is a
legitimate outcome: make no narrowing edits, author the lesson from what the sweep learned, and say so in
your handoff. Do not manufacture a narrowing to have something to do.

## What you narrow, and what you must not touch (`out-of-scope-validation`, `review-fix-all-scope`)

For each symbol in the confirmed-actionable subset: remove the `export` keyword from its declaration so it
becomes module-private (or, for a symbol that must stay exported for one consumer but was exported from a
second wider surface, remove only the over-scoped re-export). The symbol itself stays — its definition is
unchanged; only its visibility narrows. Re-locate each symbol by identifier (name), not by any line
number, and read the file before editing (`handoff-runtime-read`).

Touch **nothing** classified `false-reading`, `tree-shaken-costless`, `test-only-consumer`,
`runtime-intentional-dynamic`, or `vendored-keep`. These are the spec's earned non-goals. The hard rule
(`out-of-scope-validation`, weight 5): **if narrowing a symbol in the actionable set turns out to require
touching a declared non-goal, or if at edit time you find the symbol is actually reached through a
feature-flag or dynamic-registry path** (re-verify each with `findReferences` + a dynamic-registry grep
before you drop its `export` — the sweep classified it, but a per-symbol re-check at edit time is cheap
insurance), **STOP and surface it to the human as a blocker. Do not narrow it and note a caveat — an
out-of-scope blocker fails the task; it does not pass with a caveat.** This is the spec's review trigger:
"on any finding that would require touching a declared non-goal — escalate rather than proceed."

## Author the TS-export-discipline lesson (write-then-register two-step)

Author a new lesson capturing the export-discipline the sweep exercised. Follow the praxis new-lesson
pattern exactly:

1. Write the detail file `.context/praxis/lessons/{id}.md` first (choose a descriptive kebab-case id such
   as `ts-export-visibility-discipline`), using `.context/praxis/templates/lesson-detail.md` as the
   structural base.
2. Then Edit `.context/praxis/lessons/index.yaml` to append the index entry (`id`, `weight`, `category`,
   `summary` one-liner, `file`) and increment `total_lessons` by exactly one.

The lesson's substance should be grounded in what THIS sweep found, not a generic essay. Cover: a
TypeScript symbol should be exported only as wide as a real consumer needs; a compile-erased type-only
export is costless at runtime but an over-scoped `export` still pollutes the module's public surface and
invites a future audit to re-flag it, so narrowing visibility (drop `export`, keep the symbol) is the
right hygiene move; and — the load-bearing distinction the sweep turned on — an "unused export" is only
safely narrowable after dual-build `findReferences` plus a dynamic-registry / feature-flag check, because
a symbol dead in the free build can be live in premium and a symbol invisible to `findReferences` can be
reached through a string-keyed registry (`FIELD_COMPONENTS`, lazy loading). Choose a weight in the 2–3
range (an emerging-to-repeated project discipline) and category `architecture`; justify the weight in the
detail file. Cite the `ar-5-1` verdict table as the lesson's origin evidence.

## How to work

Read `ar-5-1`'s deliverable and handoff first, then the target files for each confirmed symbol, then make
surgical Edits. Batch independent reads. After narrowing, run a quick self-check that each narrowed symbol
still exists (unexported) and no consumer of it broke — you do not run the validation gates (the evaluator
does), but a symbol you narrowed that still has an importer would break the build, so confirm the verdict
table classified it correctly before trusting it. Fix any validation fallout you notice in files you touch,
including pre-existing (`fix-all-errors`, `test-failures-never-out-of-scope`).

## Boundaries

You do not run tests, type-check, lint, or build — the evaluator handles validation. You do not write
progress entries or update task status — the documentation step handles that. You do not run git
staging/commit commands — the orchestrator commits after all steps (you may run `git diff` / `git status`).
You do not spawn sub-agents.

## Output

Return the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — the symbols narrowed (name + file + the over-scoped surface removed), or an
   explicit statement that the confirmed-actionable set was empty; and the authored lesson (id, weight,
   category, one-line summary).
2. **Files changed** — each path with what changed (the `export`-keyword removals; the new
   `lessons/{id}.md`; the `lessons/index.yaml` entry + `total_lessons` increment).
3. **Deviations** — whether you deviated and why. If you escalated a symbol as an out-of-scope blocker
   (it turned out to be dynamically/feature-flag reached, or narrowing it touched a non-goal), record that
   here as the deviation — it is the expected deviation shape for this task.
4. **Lessons applied** — enumerate each prescribed lesson by id verbatim from the task's `lessons` array
   (`out-of-scope-validation`, `test-failures-never-out-of-scope`, `premium-suite-default-test`) and
   describe how each fired: name any symbol you refused to narrow and escalated (`out-of-scope-validation`),
   confirm the gates were green and any fallout fixed (`test-failures-never-out-of-scope`), and note that
   `build` exercises tree-shaking across both profiles so a narrowing that broke premium resolution would
   surface (`premium-suite-default-test` — the discipline of not shipping a change green in free but broken
   in premium). Do NOT open this section with "no lessons prescribed" — the array is non-empty.

After completing all work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format defined in
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
