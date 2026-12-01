# Task Creation Result — skt-6-2

## Task overview

- **ID / title:** skt-6-2 — "Classic PHP templates for sections 1-3 (hero, feature-highlights, showreel)"
- **Phase:** 6 (Classic PHP starter kit — live conformance crucible)
- **What it accomplishes:** Authors the first three classic-PHP section templates in the `fieldwork-classic` theme — the plain-PHP parity mirror of the Sage Blade blocks from Phase 5. Each is a `blocks/<handle>.php` + `<handle>.yaml` + demo values, carrying the three-part header comment and rendering the same vocabulary as its Sage twin. This cluster is the first real exercise of the plugin's per-section classic-branch fragment path (`includeClassicTemplate`).

## Template catalogue patterns referenced

- **Base:** `templates/base/standard-pipeline.yaml`.
- **Generator:** `templates/generator/general.md`, **adapted** — mirrors skt-5-3 (the Sage per-section cluster) re-pointed at PHP dialect, with the cross-source-parity discipline foregrounded.
- **Evaluator:** `templates/evaluator/prompt.md`, **adapted** — browser as an agent-browser parity check; php-test/TS as a conditional gate keyed to whether an in-scope plugin/bundle fix landed; a cross-source parity dimension added; `{working-directory}` substituted literally.
- **Documentation:** `templates/documentation/deviation.md` — parity corrections, icon reconciliations, oembed approach, and in-scope fixes are recordable.

## Validations rationale

- **browser** — included (base). agent-browser parity check on the free site: each section's classic render matches its Sage twin + the pinned `.astro`; `$sekAttr` present on each root. Confirmed `browser` gate + free-site config in `commands.json`.
- **Conditional php-test (+ TS checks)** — NOT in the base array; the evaluator runs it only if a generator deviation touched the plugin (`.php`) or the editor bundle (`.ts/.tsx`), with the bundle-rebuild freshness check. User-approved option (a): the pure-template-port common case skips it (the template files carry no PHPUnit coverage), while any plugin-touching in-scope deviation still gets fully gated. All commands confirmed present in `commands.json`.
- **lint-config** — included (Phase-6-review M1 fix). Validates the three section YAMLs; the evaluator handles the classic-`blocks/` glob mismatch (confirm skt-6-1 extended the glob, else flag + hand-validate against a Sage section YAML). Restores the schema-lint gate Phase 5 carried on its section tasks.
- Validations array in `tasks/index.yaml`: `[lint-config, browser]` (lint-config added in the Phase-6-review M1 fix).
- **L1 fix**: the generator prompt's parity-discipline section now names the React field components' path (`src/components/fields/`).

## Prompt design choices

- **No static context file** — the canonical parity sources (the Sage Blade twin, the vocabulary doc, the React field components) are runtime-read, matching skt-5-3's `context: []`. The prompt names each by path and instructs a runtime read.
- **cross-source-schema-parity as the spine** — the generator runtime-reads each Sage Blade block as the canonical source and mirrors field access byte-for-byte, cross-checked against the source-of-truth React component; a candidate/decision/reason parity table in the handoff makes it auditable; the evaluator re-greps.
- **Dialect translation rules pinned** so the port is mechanical and consistent (esp. the `<section<?= $sekAttr ?>>` root emission — pre-escaped, leading-space, not re-escaped).
- **Live-crucible framing** — discovery-first + bundle-rebuild + agent-browser-as-gate carry into this cluster (the per-section classic fragment path runs live for the first time) even though `cross-source-schema-parity` is the only formally prescribed lesson.

## Concerns and risks

- **First live exercise of the plugin fragment path.** If `includeClassicTemplate` has a latent defect, it surfaces here — the prompt authorises a bounded in-scope fix (Deviation) and a stop-and-surface for anything architectural.
- **Silent-blank parity failures.** A wrong key/nesting renders blank with no compile-time signal; the parity table + the evaluator's Blade/PHP field-access grep are the guard. The compound nestings in this cluster are moderate (a repeater, a gallery) — the heavier nestings (children/tabs/relational/sections) land in skt-6-3 … skt-6-5.
- **A3/A6 do not close here** — three sections give partial evidence only; both close at skt-6-review once all twelve classic templates exist.
