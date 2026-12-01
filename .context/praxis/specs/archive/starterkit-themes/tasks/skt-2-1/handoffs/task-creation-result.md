# Task Creation Result — skt-2-1

## Task overview

- **ID / title**: skt-2-1 — Add a Google Maps API key setting and emit it into the editor runtime config payload
- **Phase**: 2 (Runtime Google Maps key)
- **What it accomplishes**: builds the PHP half of moving the Maps key off the build-time `import.meta.env` constant. Adds an editable WordPress setting (WP option) for the Google Maps API key + Map ID, and emits both into the `data-cms` runtime config payload that the React editor parses at mount. skt-2-2 consumes this to rewire the React side. Together they satisfy the spec's "no key shipped; read from a runtime global fed by an editable setting" requirement (A7).

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml` (three-step generator/evaluator/documentation).
- **Generator**: adapts `templates/generator/general.md` — the task is PHP + WordPress Settings API, with no matching specialised PHP template in the catalogue (the closest, `rest-endpoint-php.md`, is route-specific and does not fit a settings surface). Departure noted: general.md provides the frame; the prompt supplies WordPress-Settings-API-specific guidance (register_setting/sanitize/add_settings_field, submenu registration, options.php form envelope) plus the concrete two-emit-site payload thread.
- **Evaluator**: adapts `templates/evaluator/php-evaluator.md` (same choice as skt-1-3, the prior PHP task) — `--testdox` named-test verification, both-suites `make test`, browser check, PHP/WordPress qualitative dimensions. TS checks stripped (`not-applicable`).
- **Documentation**: `templates/documentation/deviation.md` — chosen because the settings-surface shape is the spec's open A7 design question, so the generator has genuine design latitude and a departure is plausible.

## Validations rationale

`[php-test, browser]` (unchanged from the index). `php-test` because the deliverable is PHP with a testable option getter + sanitize callback + payload emit (new `SettingsTest`, extended `MetaBoxTest`/`AdminPagesTest`); `make test` runs both suites by default and confirms the free addition didn't break premium. `browser` because the acceptance criterion is behavioural — a key set in the Settings UI must reach the page's `data-cms` payload, which only a live check confirms. No `type-check`/`lint`/`test`(TS)/`build` — this task touches no `.tsx` (that is skt-2-2). Commands confirmed present in `config/commands.json`.

## Prompt design choices

- The generator prompt pins a concrete recommended design (single array option `sek_google_maps` with `api_key`/`map_id`; Settings-API submenu under `sek-config`; static `Settings::getGoogleMapsConfig()` getter reused by both emitters) to prevent iter-1 churn on the unresolved A7 wiring, while explicitly authorising a documented departure — this mirrors the pre-pinned-decision discipline without foreclosing the open design question.
- Both emit sites are named with structural markers (`featureFlagsUrl =>` line) rather than only line numbers, and the "always emit, empty when unset" contract is stated because the React side (skt-2-2) degrades on empty rather than absent.
- A "Contract for skt-2-2" handoff heading is mandated so the successor can runtime-read the exact emitted key names and option shape (`handoff-runtime-read` discipline) — the two tasks share the `data-cms` contract.
- No static context files were created: the prompt's runtime-read list plus the live source (verified current) carry all needed signal; a context file would only restate the prompt.

## Concerns and risks

- **Open design question (A7)**: the settings-surface shape is genuinely unresolved in the spec. Mitigated by pinning a steerable default and using `deviation.md` so a departure is cleanly recordable. `requires_human_review: true` on this task means the Phase 2 review will scrutinise the wiring regardless.
- **Two emit sites**: forgetting the `AdminPages` config-editor emit would leave the key absent in the config-editor context. The prompt names both sites explicitly and the evaluator greps both files.
- **Cross-task contract**: skt-2-2 depends on the exact key names. Mitigated by the mandated "Contract for skt-2-2" handoff heading and the successor's runtime-read instruction.
- **No new catalogue pattern proposed**: a WordPress-Settings-API generator pattern could recur, but one task is below the 3+ threshold; noted here for the phase review to weigh if Phase 4/5/6 add more settings surfaces.
