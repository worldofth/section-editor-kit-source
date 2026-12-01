# Task Creation Result: cef-4-1

## Task Overview

- **ID**: cef-4-1
- **Title**: Fix children.sections + repeater nested fields preservation (DL-1 + DL-4)
- **Phase**: 4
- **Complexity**: 2hr
- **What it accomplishes**: Restores round-trip fidelity for two showcase.yaml structures (`featureList.sections` inline objects and `socialLinks.fields` nested fields) by fixing the children-mechanism root cause shared between DL-1 and DL-4 across the PHP transformer, repeater field-type config, and React reconciliation layer.

## Template Catalogue Patterns Referenced

### Generator: `templates/generator/general.md` (adapting)

Adapted with the following customisations:

- **Embedded the two specific findings** (DL-1, DL-4) with their transformer line ranges and load/save citations from findings.md, plus a sibling-finding sweep so the generator does not accidentally fix DL-2/DL-3/SD-1/SD-2b
- **Embedded `fix-all-errors` lesson** via explicit "sweep both sites" instruction — the prompt frames the two findings as one root cause and tells the generator the task is incomplete if only one site is fixed
- **Embedded `reconciliation-awareness` lesson** via instruction to grep for and read the React reconciliation logic before changing it, plus a reminder that browser testing in WordPress is the only reliable verification (dev harness was removed in cef-2-2)
- **Added Predecessor Output section** pointing at findings.md DL-1/DL-4 specifics and noting the audit's line numbers may have drifted
- **Added explicit backward-compatibility constraint**: handle BOTH inline-object AND handle-string children.sections on load/save (legacy fixtures may still use bare strings)
- **Added round-trip verification recipe** in the informational section so the generator can self-verify before handoff

### Evaluator: `templates/evaluator/prompt.md` (adapting)

Adapted with:

- Kept all four TS mechanical checks (type-check, lint, test, build) plus php-test plus browser
- Added a "Build Output Currency" callout linking the build pass to the browser scenario (stale dist looks identical to broken source in browser)
- Tuned Phase 3 qualitative review toward reconciliation safety, transformer load/save symmetry, backward-compat with handle-string fixtures, and out-of-scope creep detection
- Added explicit DL-1 + DL-4 verification steps to the browser scenario — the test fails hard if either remains unfixed
- Added an "Expected Drifts (Out of Scope)" list naming DL-2/DL-3/SD-1/SD-2b/cosmetic so the evaluator does not flag those as task failures
- Added a Backward-Compatibility Scenario for any existing handle-string fixtures

### Documentation: `templates/documentation/standard.md` (as-is)

Used the standard variant. Doc agent will switch to deviation autonomously if generator reports significant deviation from the prompt's recommended fix shape.

## Validations Rationale

`[type-check, lint, test, build, php-test, browser]`

- `type-check` + `lint` + `test` + `build`: React reconciliation lives in `src/` (TypeScript). All four required.
- `php-test`: ConfigTransformer.php changes need PHPUnit coverage.
- `browser`: round-trip verification is the load-bearing check. Unit tests cannot catch silent reconciliation drops.

All commands confirmed present in `.claude/config/commands.json`.

## Prompt Design Choices

The prompt is optimised for a generator working across three stacks (PHP, React, YAML field-type config) with a coordinated single-purpose fix. Key choices:

- **Findings extracted to a separate context file** (`generator/findings-extract.md`) so the generator does not need to re-read the entire 188-line findings.md to get the two relevant findings. Includes the out-of-scope sibling list for sweep discipline.
- **Three-part fix shape pre-described** with two plausible options for the reconciliation change (config-only vs reconciliation-only vs both). The generator picks based on what reading the reconciliation code reveals — design call delegated to the agent, not pre-decided.
- **No code snippets** in the prompt — the generator must read current state. Audit line numbers may have drifted slightly; explicit instruction to verify before editing.

## Concerns and Risks

- **Reconciliation code location**: the prompt assumes the generator can find React reconciliation via `rg -l 'reconcile' src/`. If the reconciliation logic uses different terminology, the generator may need broader search. Acceptable risk — the audit's DL-4 analysis names the symptom precisely enough that the generator should locate it within a few greps.
- **Backward-compat scope**: the prompt asks the generator to grep for `type: children` under `site/web/app/themes/sage/resources/views/blocks/` and inspect bare-string usage. If no fixtures currently use bare strings, the constraint is theoretical. The evaluator's Backward-Compatibility Scenario explicitly handles the "no fixtures exist" case (skip and note).
- **Diagram impact**: `architecture/crud-operations.md` is listed in `diagrams`. The doc agent will evaluate impact during the documentation step — the change is structurally significant (children/repeater handling shifts) so a flagged-outdated update is plausible.

## Predecessor Deviations

None — cef-3-1 produced findings.md as planned, scope contained, no shape deviation. The audit's transformer line numbers and analyses landed in the prompt without re-interpretation.
