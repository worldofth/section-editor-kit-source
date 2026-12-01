# Task Creation Result — skt-6-5

## Task overview

- **ID / title:** skt-6-5 — "Classic PHP templates for sections 10-12 (related-articles, find-us, callout)"
- **Phase:** 6 (Classic PHP starter kit — live conformance crucible)
- **What it accomplishes:** Authors the final classic-PHP section cluster PLUS the embed-only `cta` target — four template+config pairs (related-articles, find-us, callout, cta) — completing the twelve-section classic kit as the plain-PHP parity mirror of the Sage twins. Renders the classic-side mirror of A4 (static map, no key) and A8 (callout three-field set, no global-section).

## Template catalogue patterns referenced

- **Base:** `templates/base/standard-pipeline.yaml`.
- **Generator:** `templates/generator/general.md`, **adapted** — mirrors skt-6-2/6-3/6-4's per-section classic-port shape, with the four relational fields + the callout→cta embed foregrounded, and an extra (fourth) template+config pair for the `cta` embed target.
- **Evaluator:** `templates/evaluator/prompt.md`, **adapted** — agent-browser parity check (four relational fields resolve; static-map zero-key; callout→cta embed renders), conditional php-test/TS gate, cross-source parity dimension with a row per relational field, literal working directory.
- **Documentation:** `templates/documentation/deviation.md`.

## Validations rationale

- **browser** — included (base). agent-browser parity check; the four relational fields, the static-map key-absence, and the callout→cta embed are the key signals.
- **Conditional php-test (+ TS checks)** — evaluator runs it only if an in-scope plugin/bundle fix landed (option (a), user-approved). Commands confirmed in `commands.json`.
- **lint-config** — included (Phase-6-review M1 fix). Validates the four section YAMLs (incl. `cta.yaml`); the evaluator handles the classic-`blocks/` glob mismatch (confirm skt-6-1 extended the glob, else flag + hand-validate against a Sage section YAML, incl. `fieldwork`'s `cta.yaml`).
- Validations array in `tasks/index.yaml`: `[lint-config, browser]` (lint-config added in the Phase-6-review M1 fix).
- **L1 fix**: the generator prompt's parity-discipline section now names the React field components' path (`src/components/fields/`).

## Prompt design choices

- **No static context file** — canonical parity sources runtime-read (Sage twin incl. cta.blade.php, vocabulary doc, the four relational React components), matching the cluster siblings.
- **cross-source-schema-parity as the spine**, with **each of the four relational fields** (verified against `PostObjectField`/`TaxonomyField`/`UserField`/`MenuField` — kitchen-sink can't certify them) and the **callout `embeddedCta` sections nesting** (`SectionsField.tsx`) called out explicitly.
- **The `cta` embed target authored here** — mirroring the Sage kit's skt-5-6 iter-2 theme-local `cta` block (resolved by the `sections` field by handle, NOT in the top-level allowlist), because `global-section` is premium and cross-theme reach failed on the Sage side.
- **A4/A8 classic-side + A3/A6 handling** — the doc step records grounded classic-side evidence but leaves the FULL A3/A6 closure to skt-6-review (which diffs all twelve pairs); A4/A8 are already Confirmed on the Sage side and the classic mirror reinforces them.

## Concerns and risks

- **The four relational fields are the cluster's highest silent-blank risk** — each has a distinct shape absent from kitchen-sink; a wrong key on any one renders blank. Per-field parity-table rows + per-field evaluator spot-checks are the guard.
- **The callout→cta embedded-section render path is a plausible in-scope-fix surface** — the Sage side hit an embed-target reachability issue (skt-5-6 iter 2); the classic mirror may surface its own. Bounded fix as Deviation; architectural reshape is a stop-and-surface.
- **A3/A6 full closure is deferred to skt-6-review** — this task completes the classic template set but does not itself certify the twelve-pair parity.
