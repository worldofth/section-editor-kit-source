# Task Creation Result — far-1-1

## Task overview

far-1-1 ("Build frameworks/praxis tree and copy framework-classified content with path rewrites") is the first task of the frameworks-and-routes spec and the sole implementation task in Phase 1. It creates the new `frameworks/praxis/` tree under the repo root and populates it by copying 46 files out of `.claude/` — framework templates (base pipelines, generator variants, evaluator templates, documentation templates, review templates, handoff schemas, the composition-diagram catalogue), references, docs, the four praxis pipeline diagrams, and the nine worktree shell scripts. During the copy, the generator applies a well-specified set of path-family rewrites so that references inside the copied files point at their new framework or context locations, while `.claude/` originals are left byte-identical to their pre-task state. Three gotchas — shell-script `$(dirname "$0")` preservation, `composition-diagram.md` line 5 wording, praxis diagram frontmatter `spec:` references to archived specs — are called out explicitly because they lie outside the mechanical rewrite families and have burned past migrations.

This task exists because Phase 2 (route migration) depends on framework templates being available at `frameworks/praxis/templates/` so the copied routes can cross-reference them. Phase 1 also establishes the tree shape that Phases 3, 4, 6, and 7 extend. No Phase 1 task depends on anything else (this is the first phase), so the Predecessor Output section is omitted from the generator prompt.

## Template catalogue patterns referenced

The task draws primarily from `generator/general.md` — the catalogue's fit for "implementation tasks that don't fit the more specific categories", including "TypeScript utilities, configuration files, build scripts, backend code, and non-component tests". For this migration, "shell scripts, YAML, markdown" fits that bucket. The prompt keeps `general.md`'s opinionated guidance on batching reads, using ripgrep correctly, preserving file contents surgically, and the "fix-all-errors" discipline. It strips the React-flavoured and TypeScript-specific guidance (build step before browser validation, ESLint directive verification, round-trip meta-config checklist) because none of it applies to a migration that touches only markdown, YAML, and shell text. The prompt also elevates two task-specific disciplines — the full manifest of what to copy and the path-rewrite families — into first-class sections, because `general.md` alone wouldn't make the scope concrete enough for a 46-file migration.

The evaluator prompt is a substantial adaptation of `evaluator/prompt.md`. It strips Phase 1 entirely (no type-check / lint / test / build apply), strips the Phase 2 browser section, and replaces the qualitative-review phase with a six-phase migration-sweep structure: structural verification (directory shape, file count, per-destination listings), stale-path grep sweep with preserved-references sanity check, spot-check rewrite correctness on high-density files, `.claude/` source preservation check, sweep-table audit, and qualitative review. The verdict rules retain the standard `pass` / `iterate` / `fail` + iteration-3 guardrail from the template.

The documentation prompt is nearly verbatim from `documentation/standard.md`, specialised only with the task's prescribed lessons, diagram array, and a specific disposition note that the praxis diagrams are copied with path rewrites but their *content* describing pipeline mechanics is unchanged — so no diagram-update action is warranted. The documentation agent can still autonomously switch to the deviation format if the generator handoff reports one.

Two static context files were authored to prevent the generator from guessing scope: `generator/file-manifest.md` (authoritative inventory, sections A–E enumerating every file in the 46-file scope with its exact destination) and `generator/gotchas.md` (shell-script internal paths, composition-diagram line 5 wording, diagram frontmatter archive rewrites — each with rules, examples, and notes on what the sweep table should record).

## Validations rationale

The `validations` array is empty. Each possible validation and why:

- `type-check` — omitted. No `.ts` or `.tsx` files change; `npm run type-check` would run against existing source unchanged by this task and produce whatever baseline result the repo already has. Running it is noise, not signal.
- `lint` — omitted. No TypeScript source changes; `npm run lint` is off-scope for markdown/YAML/shell.
- `test` — omitted. No behaviour changes; Vitest has nothing new to exercise.
- `build` — omitted. No dist assets change.
- `php-test` — omitted. No PHP touched.
- `browser` — omitted. No UI changes.

The path-sweep discipline that would normally be a "mechanical check" isn't in `.claude/config/commands.json` as a named command, so it doesn't fit the `validations` contract. Instead, it lives inside the evaluator prompt as the core qualitative/structural check — a standard pattern for markdown/YAML-only tasks per `evaluator/prompt.md`'s own guidance.

## Prompt design choices

The generator prompt is optimised for a copy-and-rewrite-at-scale operation where the sheer number of files (46) and the multi-family nature of the rewrites (11 families listed in the plan) make ad-hoc narration untrustworthy. The primary correctness artefact — a per-file sweep table with columns (source, destination, families applied, refs remaining, notes) — is elevated into a hard deliverable rather than a nice-to-have. This matches the `sweep-table-in-handoff` lesson's prescription and turns "did the generator actually do every rewrite" into a structural question the evaluator can verify row by row.

The prompt is also careful to surface judgement points rather than let them pass silently. If the generator encounters a source file the manifest doesn't mention (observed: `templates/scout/` exists and is empty), the prompt explicitly requires it go in the sweep table with a decision and reason. If an archive reference in a diagram resolves to a path that doesn't exist on disk, the prompt says to flag rather than guess. The `refactors-replace` lesson that usually says "remove the old path" is explicitly called out as **not applying**, because the spec scopes this work as additive migration — without that disclaimer an agent drawing on prior specs could mistakenly delete the `.claude/` originals.

Context files selected:

- `spec.md` — the contract for the migration (acceptance criteria, requirements).
- `project-plan.md` — the Phase 1 manifest and gotchas the spec references.
- `generator/file-manifest.md` (authored for this task) — authoritative inventory preventing scope ambiguity.
- `generator/gotchas.md` (authored for this task) — the three non-mechanical rules separated from the mechanical families so the generator handles them with attention.
- `.claude/templates/composition-diagram.md` — highest ref-density source file (30+), serves as the pattern reference for multi-family rewrites.
- `.claude/templates/review/review-fix.md` — second-highest density (15+), confirms the discipline extends beyond one outlier.
- `.claude/templates/base/standard-pipeline.yaml` — proves YAML files with `prompt:` strings also need rewriting; prevents the generator from assuming rewrites are markdown-only.

Not included (and why): the lesson detail files for `fix-all-errors` and `sweep-table-in-handoff` — the dynamic lessons-path injection in the pipeline supplies these at execution time, so embedding them as static context would be redundant.

## Concerns and risks

The manifest says "25 framework templates" but the enumerated list totals 27 (3 base + 9 generator + 2 evaluator + 3 documentation + 5 handoff + 4 review + 1 composition-diagram). The plan's prose undercounted; the explicit enumeration in `generator/file-manifest.md` is correct and the total count in Section F reads `46`. If the evaluator's `find ... | wc -l` check uses the plan's "25" figure mechanically it will misreport; the evaluator prompt uses `46` and points at the manifest's Section F, and after the post-review iteration the generator prompt's step 2 also explicitly states the authoritative 46-file count and the 27-template breakdown to prevent any agent from anchoring on the plan's approximation.

There's an unexpected empty `templates/scout/` directory in the repo that the plan doesn't mention. The prompt explicitly instructs the generator to record surprises like this in the sweep table rather than silently skipping or silently including. The evaluator prompt's Phase 1a structural check flags any directory under `frameworks/praxis/` that wasn't on the expected list as a finding. Net effect: scout/ will surface as a judgement call in the generator's handoff and the human reviewer can make the call. This is better than embedding the decision into the prompt without human input.

The shell-script internal-paths gotcha (`$(dirname "$0")`) is subtle. A naive rewrite pass that applies the `.claude/scripts/` → `frameworks/praxis/scripts/` rule uniformly could touch the `dirname` expressions themselves (they're not strictly `.claude/...` strings, but a sloppy generator could still mangle them while editing nearby lines). The evaluator Phase 2c check (`rg 'dirname "\$0"'`) catches this, but only after the fact. If the generator does mangle them, iteration 1 will fail and iteration 2 will fix — acceptable but not ideal.

The three gotchas (shell internal paths, composition-diagram line 5 wording, diagram frontmatter archive) are documented in a separate context file rather than inline in the prompt. The prompt references the gotchas file clearly and requires the sweep table to record gotcha-touched rows with notes. If the generator skips reading the gotchas file despite being told to, the gotcha rules won't land. The evaluator's Phase 3 spot-check reads the copy of `composition-diagram.md` specifically to verify the line-5 wording fix, so this too would surface on iteration 1.

The generator prompt's Boundaries section (post-review iteration) explicitly enumerates `.claude/templates/`, `.claude/references/`, `.claude/docs/`, `.claude/diagrams/praxis/`, and `.claude/scripts/` as the source trees that must remain byte-identical. This defends the additive-migration rule at the prompt layer (not only via the evaluator's `git diff HEAD -- .claude/` check), so a generator that misreads the scope gets a clear no-go at step 1 instead of discovering the violation at evaluation.

Finally, this is a 4-hour complexity task — the largest in the spec. The sweep-table discipline is specifically designed to make the breadth auditable. If the generator shortcuts the sweep table (e.g., "45 files rewritten correctly, see git diff"), the evaluator Phase 5 audit will fail the iteration. This is intended friction.
