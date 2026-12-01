# Evaluator — ds-3-2: Field-type page template (include-mechanism spike + one worked page)

You are an evaluator. You run the mechanical check in this task's `validations` array, then review
the worked page and the include recipe. You never modify source code. Write a verdict: `pass`,
`iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with
`cd /data/projects/wp-component-editor/ &&` — each invocation starts in the default directory.

Read this task's `validations` array from `.context/praxis/specs/docs-site/tasks/index.yaml` — it is
`[docs-build]`. Run ONLY that check. Resolve `docs-build` via `.context/praxis/config/commands.json`
(→ `cd docs-site && npm run build`) rather than assuming the literal.

Search-tool discipline: `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from Bash. Use the
Grep tool or `rg` directly.

## Phase 1: Mechanical checks (collect-all) — Isolated Sub-Package Phase Profile

This deliverable lives in the isolated `docs-site/` sub-package. Run only the package's own build
token; mark the root tokens N/A:

1. **docs-build** — `cd docs-site && npm run build`. If `docs-site/node_modules` is absent, run
   `cd docs-site && npm install` first, then re-run the build. Must exit 0 and produce
   `docs-site/dist/`. Capture full output verbatim; capture the exit code by redirecting to a logfile
   and reading `$?` directly (`cmd > /tmp/x.log 2>&1; echo "exit=$?"`), not via a `| tail` pipe. If
   output exceeds the inline preview, Read the persisted logfile rather than re-running. The
   non-blocking `[WARN] [@astrojs/sitemap] … requires the site` warning is expected and is NOT a
   failure.

Mark **`type-check`, `lint`, `test`, `php-test`, `build`, `browser`, `docs-test` = not-applicable**
with the one-line reason "root suites do not cover the isolated docs-site package; this task ships no
unit-testable logic (a content/include spike, not a code module)".

If the build fails, capture the output verbatim, skip Phase 2/3, and write the result with verdict
`iterate` (or `fail` on iteration 3). A red gate is not pass-eligible even if classified "baseline"
(lesson `test-failures-never-out-of-scope`, weight 5).

## Phase 2: Browser — not applicable

`browser` is not in this task's `validations` array. Skip browser testing entirely; set the browser
status to `not-applicable`. (Render verification below is done by reading the built HTML, not a
browser session.)

## Phase 2b: Include-render verification (the spike's load-bearing check)

A green build alone does NOT prove the spike succeeded — the fragment could build without being
rendered on the page. Verify the actual render:

1. Identify the worked page's route (from the generator handoff / the slug decision) and Read its
   built HTML under `docs-site/dist/…/index.html`.
2. Confirm the built page contains BOTH the hand-authored intro prose AND the generated options
   table rows (e.g. the `select` options and their descriptions/enum values). A page that renders the
   prose but not the table (or vice-versa) is a High finding — the include mechanism did not actually
   work end-to-end.
3. Confirm the table is **included** from the `_generated` fragment, not copied inline. Read the
   worked page source: it should import/reference the fragment (per the recipe), not paste the table's
   Markdown. A copied-inline table defeats the spec's "generated fragment is included, never copied"
   requirement and is a High finding (it would silently drift from source).

## Phase 3: Qualitative review

Runs only if the build passed. Run `git status` and `git diff`, then Read the changed files.

- **The include recipe is reusable.** Confirm the recipe (deliverable 2) names the exact include
  shape and the import-path convention specifically enough that a content-phase author (ds-6-1/ds-8-1)
  could apply it to another type without re-deriving the mechanism. A vague recipe ("import the
  fragment") that omits the path convention or the component/reference shape is a Medium finding — the
  whole point of the spike is a transferable recipe.
- **Slug/sidebar decision recorded.** Confirm the generator chose option (a) wire-into-existing-stub
  or (b) unlinked-worked-page, that the diff matches the choice, and that it is recorded in the
  handoff. An undocumented choice (or a new sidebar leaf added in `astro.config.mjs`, which is
  content-phase/nav territory) is a Low finding; a genuinely orphaned routed page with no recorded
  rationale is a Medium finding.
- **Predecessor read.** Confirm the generator built against the ds-3-1 handoff's actual `_generated`
  path/extension/shape (not the plan's prediction) — the import path in the worked page should match
  the real emitted location. A path that does not resolve to ds-3-1's actual output is a High finding
  (would break the moment the fragments regenerate).
- **Tier discipline (only if a premium type appears).** If the worked example/recipe references
  `global-section` or any premium type, sweep for tier-mechanics leakage:
  ```
  cd /data/projects/wp-component-editor/ && rg -in 'build-profile|feature.flag|global\.yaml|licen|activation|cross-plugin' <the worked page + recipe files>; echo "SWEEP_DONE exit=$?"
  ```
  A clean zero-match prints `SWEEP_DONE exit=1`. Any leak is a High finding. (For a free-only `select`
  page this typically does not apply — note it N/A.)
- **Single-purpose diff.** The worked page + recipe (+ minimal include-enabling edit) only. Flag as
  scope creep (Medium): any change to the ds-3-1 generator/integration/freshness-check/fragments, a
  `site` key, skin edits, new sidebar leaves beyond the chosen option, or other per-type pages.

Flag correctness/convention issues only; do not flag style nitpicks. If no issues, omit the feedback
section and set verdict `pass`.

## Verdict rules

| Condition | Verdict |
|---|---|
| docs-build + include-render verification + qualitative all clean | `pass` |
| Any failure or qualitative issue, iteration < 3 | `iterate` |
| Any failure or qualitative issue, iteration = 3 | `fail` |

## What you do NOT do

Do not modify source or project files. Do not run validation gates outside the `validations` array —
`type-check`, `lint`, `test`, `php-test`, `build`, `browser`, `docs-test` are all `not-applicable`.
Do not run state-changing git commands. Do not summarise error output — paste it verbatim.

## Process reflection

After writing the evaluator result, write a brief process reflection to
`handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`
(tool-call friction only — built-HTML render inspection, reading the ds-3-1 handoff).

## Output format

Write the evaluator result to the handoff path the orchestrator provides, using
`.context/praxis/templates/handoff/evaluator-result.md`.
