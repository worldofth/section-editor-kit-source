# Evaluator — ds-4-1: Screenshot manifest schema + reproducible-recipe doc

You are an evaluator for a markdown/YAML-only deliverable. Follow
`.context/praxis/templates/evaluator/prompt-markdown-only.md` for the phase methodology (Phases S / P /
Q always-on; Phase Po handled per the skip rule below) — read it in full and apply its severity scheme.
This prompt supplies the task-specific bindings. The deliverable is two files:
`docs-site/src/assets/screenshots/manifest.yaml` and `docs-site/src/assets/screenshots/RECIPE.md`. There
is no source code to type-check, lint, test, or build; this task's `validations` array is `[]`. Write a
verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with
`cd /data/projects/wp-component-editor/ &&` — each invocation starts in the default directory.

Search-tool discipline: `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from Bash. Use the
Grep tool or `rg` directly. For literal-brace or leading-dash patterns use `rg -F` / `rg -F --`.

Confirm the task's `validations` array in `.context/praxis/specs/docs-site/tasks/index.yaml` is `[]`
before proceeding (this variant assumes no mechanical gates). There is no docs-build/docs-test gate:
the manifest and recipe are additive assets no built page imports yet.

## Phase S: Structural Verification

1. `ls docs-site/src/assets/screenshots/` — both `manifest.yaml` and `RECIPE.md` must exist, and
   `docs-site/src/assets/screenshots/` must be a new directory (it did not exist before this task).
2. **YAML parses (standalone check).** Parse `manifest.yaml` and confirm it is valid YAML:
   ```
   cd /data/projects/wp-component-editor/ && node -e "const y=require('docs-site/node_modules/yaml');const d=y.parse(require('fs').readFileSync('docs-site/src/assets/screenshots/manifest.yaml','utf8'));console.log('OK captures=',(d.captures||[]).length)"; echo "PARSE exit=$?"
   ```
   If the `yaml` module path differs, adapt to any available parser (python `-c "import yaml,sys;yaml.safe_load(open(...))"`). A manifest that does not parse is a High finding — set `iterate`.
3. **Record-shape completeness.** Each capture record must carry all six fields: `id`, `description`,
   `source` (with `url`, `viewport`, `selector`, `reducedMotion`), `path`, `consumedBy`. Spot-check every
   record for the six fields; a record missing `source.url`/`source.selector`/`source.reducedMotion` or
   `path` is a High finding (the shot would not be reproducible from its record). `consumedBy` may be
   empty for a family whose consuming page lands in a later phase, provided the recipe states that
   convention.
4. **Draft-set coverage.** Confirm every draft capture family is represented by at least one concrete
   entry. Read `plans/docs-site/plan.md` §6 for the authoritative family list and cross-check the
   manifest: editor states, nesting (children/tabs/repeater), field UX, lost values (Inactive Fields),
   source (JSON) view, undo/redo, live preview split-pane, Config Editor admin UI, premium admin
   surfaces, and frontend render. A family with no entry is a Medium finding (silent omission of a
   planned capture family). The field-UX "representative shot per type" family is satisfied by a small
   representative set PLUS a recipe note that per-type shots are topped up as reference pages need them —
   a total absence is a finding, but the full 43 are not expected here.
5. **Premium surfaces present.** Confirm entries exist for Section Usage, Mass Migration, and Global
   Sections (research §2 confirmed all three present), each sourced from the premium showcase.
6. `git status` — the only new files are the two under `docs-site/src/assets/screenshots/` plus
   task-folder bookkeeping (handoffs, process reflections). Any source file, page edit, sidebar/skin
   change, or a stray file under `docs-site/dist/`/`node_modules/` is a Phase S finding.

## Phase P: Pattern-Parity

The manifest schema mirrors the spec's Data Models contract, not a sibling file (this is the first
manifest in the repo). Confirm the record shape matches the spec's described contract (id / description /
source{url,viewport,selector,reducedMotion} / path / consumedBy). The RECIPE.md prose should match the
project's communication style (flowing prose, minimal bullets) — a light check, not a blocker.

## Phase Po — Skipped

Project-bound docs-site content authored AT this project FOR this project's docs. The manifest
legitimately names this project's own showcase URLs (`free.sek.dev.tom-hopkins.com`,
`sek.dev.tom-hopkins.com`), CSS selectors, and theme/asset paths — these are the capture recipe's
subject matter, not portability leakage. Running the standard portability grep would flag every one of
those as a hit while none is a real finding. Task exempt from the `three-layered-portability-discipline`
lesson.

## Phase Q: Qualitative Review

Read both files (`git diff` for tracked edits; Read for the new untracked files on iteration 1).

- **Recipe is reproducible.** Confirm RECIPE.md states, at minimum: the determinism rule FIRST
  (`set media reduced-motion` before navigating/interacting), the `--full <ABSOLUTE path>` screenshot
  discipline (repo-relative fails silently; `--full-page` is invalid), `snapshot -i` / `-s` scoping,
  one-stack-at-a-time, and how to add a manifest record (the schema doc). A recipe missing the
  determinism rule or the absolute-path discipline is a High finding — those are the two load-bearing
  reproducibility guards and both have bitten this project before.
- **Two-way index is coherent.** The `consumedBy` field makes the manifest a two-way index (a shot
  traces to the pages it breaks). Confirm the convention is documented and used, even where a value is a
  best-guess for a later-phase page.
- **Tier discipline.** If any entry references a premium surface, sweep for tier-mechanics leakage in
  the descriptions/recipe:
  ```
  cd /data/projects/wp-component-editor/ && rg -in 'build-profile|feature.flag|global\.yaml|licen|activation|cross-plugin' docs-site/src/assets/screenshots/; echo "SWEEP_DONE exit=$?"
  ```
  A clean zero-match prints `SWEEP_DONE exit=1`. Any leak is a High finding (spec Requirements).
- **Single-purpose diff.** Only the two new files. Any scope creep (captures taken here, page edits,
  sidebar/skin changes) is a Medium finding.

Flag correctness/convention issues only; do not flag style nitpicks. If no issues, omit the feedback
section and set verdict `pass`.

## Verdict rules

| Condition | Verdict |
|---|---|
| Structure + YAML parse + coverage + recipe reproducibility all clean | `pass` |
| Any failure or qualitative issue, iteration < 3 | `iterate` |
| Any failure or qualitative issue, iteration = 3 | `fail` |

## What you do NOT do

Do not modify source or project files. Do not capture screenshots or bring up docker. Do not run
mechanical gates — none apply (`validations: []`). Do not run state-changing git commands. Do not
summarise error output — paste it verbatim.

## Process reflection

After writing the evaluator result, write a brief process reflection to
`handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`
(tool-call friction only — YAML-parse invocation, locating the draft-set family list).

## Output format

Write the evaluator result to the handoff path the orchestrator provides, using
`.context/praxis/templates/handoff/evaluator-result.md`.
