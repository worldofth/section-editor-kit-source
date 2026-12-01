# Task Creation Result — wpi-3-1

## Task overview

`wpi-3-1` is Phase 3's first task in the `wordpress-integrations` spec. It authors a new global PHP helper, `wce_text($value): string`, in the free `wp-component-editor` plugin. The helper's body is a three-layer pipeline: `do_shortcode((string) $value)` → `wp_kses_post($rendered)` → `apply_filters('wpce_text_value', $filtered, $value)`. The helper lives in a new file `site/web/app/plugins/wp-component-editor/includes/helpers.php`, is `require_once`'d from the plugin entry, and is covered by a new `tests/HelpersTest.php` with at least six PHPUnit methods exercising each layer.

The task matters because the dependent task `wpi-3-2` will sweep every Sage block template that emits a text/textarea/wysiwyg field value and replace `{{ $data['x'] ?? '' }}` (escaped) with `{!! wce_text($data['x'] ?? '') !!}` (raw, via the helper). The helper is the chokepoint: every text-typed Blade output flows through it. Phase 4 (Yoast SEO integration) will also rely on the `wpce_text_value` filter hook to consult the helper-produced HTML. Phase 6 (premium shortcode field) will use the same filter to special-case shortcode-only field values.

The task depends on `wpi-2-2` declared in `tasks/index.yaml`, but transitively also on `wpi-1-1` (CF7 installation for browser-validation in `wpi-3-2`), `wpi-1-2` (docs), and `wpi-2-1` (`SectionRenderService`). **None of the predecessor surfaces are consumed by this task.** The helper is independent — it calls only WordPress core functions (`do_shortcode`, `wp_kses_post`, `apply_filters`). A short static-context briefing at `generator/predecessor-output.md` states this explicitly so the generator does not spend cycles investigating `SectionRenderService` or the REST route.

## Template catalogue patterns referenced

### Generator: adapting `templates/generator/general.md`

The generator prompt uses `general.md` because the deliverable is small-surface PHP helper authoring — one new file, one new test class, one `require_once` line. The task does not refactor anything (not a fit for `generator/refactor.md`); it does not author a REST endpoint (not a fit for `generator/rest-endpoint-php.md`); it does not implement a React component (not a fit for `generator/react-component.md`). `general.md` is the right backbone.

Adaptations beyond `general.md`:

- **Helper Location Decision section** — the prompt embeds an explicit decision-rationale section calling out that the helper lives in the plugin (not the Sage theme), even though the existing `wce_image` / `wce_image_url` helpers live in the theme. The rationale: `wce_image` is a thin one-line wrapper over `wce()->imageTag()`; `wce_text` has real logic (three layers, a filter hook) that doesn't belong in any specific theme; Phase 4 (Yoast) and Phase 6 (premium shortcode field) need the helper available without requiring Sage. Without this explicit decision in the prompt, a generator reading `wce_image`'s pattern would plausibly relocate `wce_text` to the theme.
- **Three-layer pipeline pseudocode + ordering rationale** — the prompt's body includes the exact pseudocode for the function body AND a paragraph explaining why the layer ordering (`do_shortcode → wp_kses_post → apply_filters`) is load-bearing. The kses-then-shortcode inversion is the obvious alternative; the prompt closes it pre-emptively.
- **Filter name discipline** — the spec's filter tag is `wpce_text_value` (with the `wpce` consumer-facing prefix, not the plugin's internal `wce` prefix). The prompt calls this out explicitly: "The filter tag is `wpce_text_value` (with the `wpce` prefix — note the trailing `e`)." The evaluator's dimension 2.2 verifies via two grep checks.
- **Synthetic shortcode for hermetic tests** — the prompt directs the generator to register a synthetic test-only shortcode (`add_shortcode('wpi3_test_sc', ...)`) in `setUp()` rather than depending on CF7's specific output shape. This avoids coupling the unit tests to CF7's HTML; the live CF7 verification happens in `wpi-3-2`.
- **Six required test methods explicitly enumerated** — one per pipeline layer (shortcode expansion, kses sanitisation, CF7-shape form preservation, filter override, non-string input handling, empty-string short-circuit). The evaluator's dimension 2.6 audits each by name.
- **Lessons Applied — empty-array discipline** — the task's `lessons` array is empty. The prompt directs the generator to state this explicitly in the handoff per the enumeration-discipline section, AND to name Phase 3's prescribed lessons (which are on `wpi-3-2`, not this task) so the reviewer can audit the boundary.
- **Working-directory placeholder substituted** with the literal `/data/projects/wp-component-editor/` across the prompt.

### Evaluator: adapting `templates/evaluator/php-evaluator.md`

The evaluator uses `php-evaluator.md` because validations is `[php-test]`. The mandatory Docker preflight (`make up SITE=free && make up SITE=premium && make isAccessible`) is in-template per the `premium-suite-default-test` discipline. TypeScript checks are stripped (not applicable).

Adaptations beyond `php-evaluator.md`:

- **Phase 2 dimensions tuned to the helper's pipeline shape** — 2.1 (helper file shape and layer ordering with verifiable greps), 2.2 (filter name `wpce_text_value`, not `wce_text_value`), 2.3 (`function_exists` guard), 2.4 (non-string input cast vs explicit type-check semantics), 2.5 (`require_once` placement between autoloader and first class instantiation), 2.6 (each of the six test methods present AND actually exercising its layer), 2.7 (existing tests unchanged), 2.8 (Sage theme untouched — Phase 3's sweep is `wpi-3-2`'s deliverable), 2.9 (no cross-plugin imports), 2.10 (Lessons Applied empty-array discipline).
- **Sage theme scope-creep dimension** — dimension 2.8 explicitly checks that the generator did not add any `wce_text()` call site to a Blade template. If the generator added a sample call to `cta-1.blade.php` "for demonstration", that is a HIGH severity scope-creep finding because the sweep is a separate task with its own discipline (`sweep-table-in-handoff` lesson on `wpi-3-2`).
- **PHPUnit `--testdox` discovery verification** — explicit check for `HelpersTest` appearing in the `--testdox` output with its six method names listed.
- **Working-directory placeholder substituted** with the literal `/data/projects/wp-component-editor/`.

### Documentation: adapting `templates/documentation/standard.md`

The documentation prompt uses `standard.md` — no deviation latitude expected for a well-bounded helper authoring task. The deliverable is a new capability, so the commit type is `feat`.

Adaptations beyond `standard.md`:

- **Helper API documentation in the session prose** — the documentation prompt directs the agent to quote the helper's signature and pipeline shape verbatim from the generator handoff in the session entry. Future maintainers and `wpi-3-2`'s author will read the session to understand the contract.
- **Predecessor reality observation** — the prompt directs the agent to note in the session whether the generator confirmed (or didn't) that none of `wpi-2-1`'s and `wpi-2-2`'s surfaces were consumed. Useful for the phase reviewer's task-boundary audit.
- **`require_once` placement file:line cite** — the prompt directs the agent to name the file:line where the helper is loaded. Phase 4 (Yoast) depends on this; the cite makes future spelunking trivial.
- **Empty `lessons_applied` array** — the prompt explicitly directs the agent to record `lessons_applied: []` in the progress index entry, and warns against paraphrasing Phase 3's prescribed lessons (on `wpi-3-2`) as if they were applied here.
- **Pre-baked commit message body** — the prompt includes a complete commit message body for the passed-case, naming the helper file path, the bootstrap placement, and the test coverage. Failure-case alternatives (`fix` for partial work, `chore` for no-op) are named.
- **Assumption Log audit override** — Step 3a is documented as a no-op for this task (A7 is owned by `wpi-3-2`'s documentation step; other rows are out of scope).

## Validations rationale

The task's `validations` array is `[php-test]`. PHPUnit is the canonical regression net for the helper's behaviour.

- `php-test` — applies. `make test` runs both free and premium PHPUnit suites. The new `HelpersTest` must pass; existing tests must pass byte-identical.
- `type-check`, `lint`, `test` (Vitest), `build`, `build:free`, `build:premium` — do NOT apply. PHP-only task, no JS source change.
- `lint-config` — do NOT apply. No YAML config changes.
- `browser` — does NOT apply. The helper's live-browser verification happens via `wpi-3-2`'s agent-browser test with CF7 shortcodes in real fields.

`.context/praxis/config/commands.json` confirms `php-test` maps to `make test`.

## Prompt design choices

The generator prompt is optimised for five failure modes:

1. **Helper location confusion** — a generator reading `wce_image`'s theme-side pattern would plausibly relocate `wce_text` to the theme. The prompt's Helper Location Decision section names the decision and the rationale explicitly, so the generator does not have to derive it.

2. **Filter name typo** — `wpce_text_value` (with the `wpce` consumer-facing prefix) is easy to misspell as `wce_text_value`. The prompt names the filter tag verbatim in three places (the pseudocode, the explanatory paragraph, the self-containment grep). The evaluator's dimension 2.2 runs both negative (`'wce_text_value'`) and positive (`'wpce_text_value'`) greps.

3. **Layer ordering inversion** — running `wp_kses_post` before `do_shortcode` is the obvious alternative and silently changes semantics (the shortcode output never sees the kses pass at the right precedence). The prompt's body includes the exact pseudocode AND a paragraph explaining why the ordering is load-bearing. The evaluator's dimension 2.1 verifies the line ordering of the three calls in the function body.

4. **Test method coverage gap** — a generator could write three smoke tests and call the coverage done. The prompt enumerates six required test methods with one-paragraph specifications for each, and the evaluator's dimension 2.6 audits each by name AND verifies the test actually exercises its named layer (not just a smoke check).

5. **Scope creep into the theme** — a generator thinking "let me demonstrate the helper" might add a sample `wce_text()` call to `cta-1.blade.php`. The Boundaries section forbids it explicitly, the Self-Containment Check includes a grep against `site/web/app/themes/sage/`, and the evaluator's dimension 2.8 enforces it.

The Boundaries section explicitly lists what the generator MUST NOT touch: `SectionRenderer.php`, `SectionRenderService.php`, `PreviewController.php`, `RestController.php`, any other class file in `includes/`, ANY Sage theme file, any TypeScript / React file, existing tests, the Assumption Validation Log, git state, and sub-agents.

The Predecessor Output section is brief but explicit — it cites the static-context briefing file and reminds the generator that none of the predecessor surfaces are consumed. This is unusual (most tasks consume predecessor outputs); naming it explicitly avoids wasted-cycle behaviour.

Static context files placed in the task folder: `generator/predecessor-output.md` (a short briefing naming wpi-1-1/1-2/2-1/2-2's surfaces and explicitly stating none are consumed). No evaluator-side context files.

## Concerns and risks

The principal risk is **filter-name typo**. `wpce_text_value` (with the `wpce` prefix) vs `wce_text_value` (with the `wce` prefix) — both look correct at a glance. The prompt names the right form three times; the evaluator's dimension 2.2 runs both negative and positive greps. A typo would silently break Phase 4 (Yoast) and Phase 6 (premium shortcode field) consumers that hook the filter expecting `wpce_text_value`. The three-layer defence (prompt + evaluator grep + generator's self-containment grep) is the mitigation.

A secondary risk is **layer ordering**. `wp_kses_post` before `do_shortcode` is semantically wrong but the unit tests as designed might still pass for simple cases (an HTML string passes through both layers idempotently). The CF7-shape test (`test_wce_text_preserves_form_elements_for_cf7_shape`) catches the wrong-order case because CF7's output contains `<form action="...">` with attribute strings that kses would need to see in their pre-shortcode-expansion shape to assess correctly. If the test passes, the ordering is right; if it fails because of an attribute-stripping pattern, the order is inverted.

A tertiary risk is **`wp_kses_post` aggressiveness against real CF7 output**. The CF7 6.x family's rendered HTML includes some attributes that `wp_kses_post` may strip (e.g., custom data-* attributes, certain inline event handlers — though CF7 doesn't use those). The generator's `test_wce_text_preserves_form_elements_for_cf7_shape` test uses a synthetic minimal `<form>` shape; the real CF7 form-survival check happens in `wpi-3-2`'s agent-browser test against the live docker site. If `wp_kses_post` proves too aggressive in the live test, `wpi-3-2` may need to either swap to a more permissive filter or document the trust-model trade-off explicitly. This is the spec's documented gotcha (Phase 3, "Gotchas" section).

A quaternary risk is **`require_once` placement**. Placing the `require_once` after the first class instantiation would defer the helper's availability past bootstrap. No current consumer is hooked at bootstrap, so this would not surface as an immediate test failure — but Phase 4 (Yoast) will hook at `plugins_loaded:5` and call `wce_text()` from there. The prompt prescribes placement before the first `new \WCE\...` line; the evaluator's dimension 2.5 verifies via `git diff`.

Risk overall is low. The helper shape is well-trodden (it mirrors WordPress's own `apply_filters('the_content', ...)` semantics), the prompt's discipline is dense (six prescribed test methods, three-layer pipeline pseudocode, four grep checks in the self-containment gate), and the evaluator's mechanical greps catch each load-bearing failure mode. The phase review (`wpi-3-review`) does the architectural sanity-check across both Phase 3 tasks plus the live browser verification at the boundary.
