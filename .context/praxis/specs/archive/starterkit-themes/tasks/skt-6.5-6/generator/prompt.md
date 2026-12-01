# Generator — skt-6.5-6: Sweep the non-section comment surfaces to the teaching voice (both themes)

You are a generator sweeping every **non-section** comment surface in both starter-kit themes — the
render loop, helpers, functions/bootstrap, envelope files, and config YAML — for residual
build/decision narration, and rewriting it into the end-user teaching voice or removing it. The twelve
section templates are handled by skt-6.5-2 … skt-6.5-5; this task finishes the phase by bringing the
theme's *infrastructure* comments to the same voice.

Working directory: `/data/projects/wp-component-editor/`. Prefix Bash commands with
`cd /data/projects/wp-component-editor/ &&`.

## Read first

- `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md` — the razor
  (as tightened by skt-6.5-1). Your specification.
- `generator/comment-surface-map.md` (this task's static context) — the pre-computed classification of
  every non-section surface: the one HEAVY file, the MILD sweep-ups, and the CLEAN/no-op surfaces.
  **Verify each entry against the live file before editing.**
- The rewritten section comments from skt-6.5-2 … skt-6.5-5 (read a couple of live files) — match their
  teaching voice.

## The razor for infrastructure comments

Non-section infra carries more genuinely load-bearing technical prose than a section comment. Do NOT
blanket-cut. For each comment line ask the convention's razor: does a developer copying the theme need
this line to understand, render, or safely modify the theme?

- **KEEP** (rephrase into the teaching voice, drop any praxis citation): the render loop's
  recursive-descent contract (recurses by `sections`/`children`/`tabs`, does not enumerate fixed
  locations); the `__global_wrapper__` handling; the allow-path gate; the block-include-with-only-
  `$data`+`$sekAttr` contract; that every top-level element must print `$sekAttr` or live-preview
  fragment-swap breaks; the footer `</body>` literal anchor that the plugin's injection depends on;
  what each helper does and how to call it; that the theme registers the classic render mode.
- **CUT**: task-ids (`skt-N-N`), iteration/discovery narration, `phase-3-preview-contract.md` and any
  contract-doc path, lesson-id + weight citations (`section-callsites-…` (weight 5)), `see this task's
  handoff`, `Discovered missing during skt-5-2`, the classic helpers' "Plain-PHP port of the Blade
  theme's …" parity paragraph, and bare `spec A5` / `spec Data Models` cross-reference tokens (a
  copying developer has no praxis spec to open — keep the contract the token pointed at, drop the
  token).

The heaviest single rewrite is `fieldwork-classic/inc/render.php` — see the surface map for exactly
what to cut and what to keep.

## CLEAN surfaces: verify, do not comment

The surfaces listed CLEAN in the map (all section/config YAML, both `.sek.yml`, the Blade
`sek-sections`/`content-page`/`index`/`page` partials, Blade `functions.php`, classic `index.php`)
legitimately carry no build narration. Confirm they are still clean (a quick grep). Do **not** add
comments to them — a silent no-op is the correct outcome; inventing a comment is scope creep.

## Cross-theme parity where surfaces mirror

Where a surface exists in both themes (the two `helpers.php`, and the render-loop concept — Blade's
`sek-section.blade.php` vs classic's `inc/render.php`), converge their teaching notes on the same
content where the underlying behaviour is the same, differing only in dialect
(`cross-source-schema-parity`). Do not reintroduce a "port of the other theme" sentence to assert it.

## Only comments change

Edit only comment text (and remove comment lines you cut). Do NOT change any executable code, any
helper body, any loop logic, or any YAML data. A comment sweep must not change rendered output or theme
behaviour. `render.php` drives every page — a botched comment there fatals the whole showcase, so be
especially careful with its docblock delimiters.

## Boundaries

Non-section comment surfaces in both themes only. No code/logic/YAML-data edits; no edits to
`site/web/app/themes/sage/`; no section-template edits (those are skt-6.5-2…5). Do not run git. You may
run `agent-browser` to confirm a full page still renders after editing `render.php`/helpers/envelope.

## Output

Generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): every file edited
(and every CLEAN file verified-clean-and-skipped, listed explicitly so the evaluator can confirm the
no-ops were deliberate); per HEAVY/MILD file the archaeology cut and the load-bearing contract kept;
confirmation that the mirrored surfaces converged; deviations (the keep-vs-cut judgment calls on infra
prose — record them); lessons applied (`cross-source-schema-parity` where surfaces mirror). Then a
process reflection to `handoffs/process-reflection-generator.md`.
