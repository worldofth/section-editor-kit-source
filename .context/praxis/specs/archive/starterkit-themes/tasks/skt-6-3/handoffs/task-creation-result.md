# Task Creation Result — skt-6-3

## Task overview

- **ID / title:** skt-6-3 — "Classic PHP templates for sections 4-6 (testimonial, team, pricing)"
- **Phase:** 6 (Classic PHP starter kit — live conformance crucible)
- **What it accomplishes:** Authors the classic-PHP parity mirror of the Sage testimonial/team/pricing blocks — `blocks/<handle>.php` + `<handle>.yaml` + demo values each, rendering the same vocabulary as the Sage twins. This cluster carries the phase's dominant silent-blank risk (the team `members` children `values`-nesting).

## Template catalogue patterns referenced

- **Base:** `templates/base/standard-pipeline.yaml`.
- **Generator:** `templates/generator/general.md`, **adapted** — mirrors skt-6-2's per-section classic-port shape, with the cluster's compound-nesting gotchas foregrounded.
- **Evaluator:** `templates/evaluator/prompt.md`, **adapted** — agent-browser parity check (team members must render), conditional php-test/TS gate, cross-source parity dimension, literal working directory.
- **Documentation:** `templates/documentation/deviation.md`.

## Validations rationale

- **browser** — included (base). agent-browser parity check on the free site; the team member grid rendering is the key signal (blank grid = wrong-nesting bug).
- **Conditional php-test (+ TS checks)** — evaluator runs it only if an in-scope plugin/bundle fix landed (option (a), user-approved). Commands confirmed in `commands.json`.
- **lint-config** — included (Phase-6-review M1 fix). Validates the three section YAMLs; the evaluator handles the classic-`blocks/` glob mismatch (confirm skt-6-1 extended the glob, else flag + hand-validate against a Sage section YAML).
- Validations array in `tasks/index.yaml`: `[lint-config, browser]` (lint-config added in the Phase-6-review M1 fix).
- **L1 fix**: the generator prompt's parity-discipline section now names the React field components' path (`src/components/fields/`).

## Prompt design choices

- **No static context file** — canonical parity sources runtime-read (Sage twin, vocabulary doc, React field components), matching skt-6-2.
- **cross-source-schema-parity as the spine**, with the **team `$member['values'][...]` children nesting** and the **`rating` single-range scalar** called out explicitly in both the generator prompt and the evaluator — these are the cluster's specific drift points, verified against `ChildrenField.tsx` and the range field component.
- **Predecessor chain** — runtime-reads skt-6-1 (scaffold), skt-6-2 (dialect + parity-table precedent), and each Sage twin + its skt-5-3/5-4 handoff.

## Concerns and risks

- **Team `values`-nesting is the highest silent-blank risk in the phase.** A bare `$member['<handle>']` renders a blank member grid with no error. The parity table + the evaluator's targeted grep + the browser check (members must render) are the triple guard.
- **Pricing nested-loop shape** — the plan's feature list inside each plan row must mirror the Sage nested access; confirm against the field component.
- **A3/A6 do not close here** — partial evidence only; both close at skt-6-review.
