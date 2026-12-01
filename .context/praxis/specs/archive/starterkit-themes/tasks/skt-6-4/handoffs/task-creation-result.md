# Task Creation Result — skt-6-4

## Task overview

- **ID / title:** skt-6-4 — "Classic PHP templates for sections 7-9 (job-listing, event, faq)"
- **Phase:** 6 (Classic PHP starter kit — live conformance crucible)
- **What it accomplishes:** Authors the classic-PHP parity mirror of the Sage job-listing/event/faq blocks — `blocks/<handle>.php` + `<handle>.yaml` + demo values each, rendering the same vocabulary as the Sage twins. This cluster carries the tabs-nesting risk (faq `detailTabs`) and the date-range string-format subtlety (event).

## Template catalogue patterns referenced

- **Base:** `templates/base/standard-pipeline.yaml`.
- **Generator:** `templates/generator/general.md`, **adapted** — mirrors skt-6-2/6-3's per-section classic-port shape, with the faq tabs-nesting + event date-range gotchas foregrounded.
- **Evaluator:** `templates/evaluator/prompt.md`, **adapted** — agent-browser parity check (faq tabs must render), conditional php-test/TS gate, cross-source parity dimension, literal working directory.
- **Documentation:** `templates/documentation/deviation.md`.

## Validations rationale

- **browser** — included (base). agent-browser parity check; the faq tab-body rendering is the key signal (blank tab body = wrong-nesting bug), and event's date-range must render as a range.
- **Conditional php-test (+ TS checks)** — evaluator runs it only if an in-scope plugin/bundle fix landed (option (a), user-approved). Commands confirmed in `commands.json`.
- **lint-config** — included (Phase-6-review M1 fix). Validates the three section YAMLs; the evaluator handles the classic-`blocks/` glob mismatch (confirm skt-6-1 extended the glob, else flag + hand-validate against a Sage section YAML).
- Validations array in `tasks/index.yaml`: `[lint-config, browser]` (lint-config added in the Phase-6-review M1 fix).
- **L1 fix**: the generator prompt's parity-discipline section now names the React field components' path (`src/components/fields/`).

## Prompt design choices

- **No static context file** — canonical parity sources runtime-read (Sage twin, vocabulary doc, React field components), matching the cluster siblings.
- **cross-source-schema-parity as the spine**, with the **faq `detailTabs` tabs-nesting** and the **event `date-range` `"start,end"` string** called out explicitly in both the generator prompt and the evaluator — the cluster's specific drift points, verified against `TabsField.tsx` and the vocabulary/Sage twin.
- **Predecessor chain** — runtime-reads skt-6-1 (scaffold), skt-6-2/6-3 (dialect + parity-table precedent), and each Sage twin + its skt-5-4/5-5 handoff.

## Concerns and risks

- **faq `detailTabs` tabs-nesting is the cluster's highest silent-blank risk.** A wrong nesting level renders a blank tab body with no error; the parity table + targeted grep + browser check (tabs must render) are the triple guard.
- **event `date-range` format** — a `"start,end"` string, easy to mis-handle as an object or a dual range; the prompt pins the `explode(',', …)` treatment.
- **A3/A6 do not close here** — partial evidence only; both close at skt-6-review.
