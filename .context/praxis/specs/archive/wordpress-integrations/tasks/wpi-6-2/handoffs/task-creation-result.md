# Task Creation Result — wpi-6-2

## Task Overview

- **ID**: wpi-6-2
- **Title**: Premium plugin — add `GET /wce/v1/shortcodes/registered` REST route
- **Phase**: 6 (Premium shortcode field)
- **Complexity**: 2hr
- **Dependencies**: none (independent of wpi-6-1; Phase 6 has three implementation tasks that can technically run in parallel — sequential execution per `feedback_sequential_only.md` user preference)
- **Validations**: `[php-test]`

This task adds the REST surface that the wpi-6-3 ShortcodeField will consume. It is intentionally narrow — one new GET route, one handler method, one PHPUnit test class — so wpi-6-3 can focus on the React component + helper + cross-plugin field-type discovery without REST scope coupled in.

## Template Catalogue Patterns Referenced

- **Generator**: `templates/generator/rest-endpoint-php.md` (upgraded from advisory_template `generator/general.md`). The deliverable is a textbook REST endpoint authoring task — exact-shape match to what `rest-endpoint-php.md` codifies (route registration shape, permission callback discipline, args validation, PHPUnit test patterns, Bootstrap setUp reset). wpi-2-2 used the same template for the structurally identical task `POST /wce/v1/render-content/{postId}` and landed cleanly first iteration.
- **Evaluator**: `templates/evaluator/prompt.md` (standard). Browser section removed entirely; PHPUnit-specific phases (Docker preflight, dot-progress vs --testdox discipline) inlined per the template's named sections. Phase 3 qualitative review tuned to REST-endpoint-shape concerns.
- **Documentation**: `templates/documentation/standard.md`. Generator has no architectural latitude beyond following the template's named patterns; deviation variant not needed.

## Validations Rationale

| Validation | Included | Why |
|---|---|---|
| `php-test` | ✅ | The deliverable is PHP-only (RestController.php edit + new PHPUnit test class). `make test` runs both free + premium suites unconditionally; the new test class lands in the premium suite per `premium-suite-default-test` discipline. |
| `type-check` | ❌ | No TypeScript source changes. |
| `lint` | ❌ | No JS/TS source changes; PHP lint is not a validation in this project. |
| `test` | ❌ | Vitest is JS-side; PHP tests are PHPUnit (covered by `php-test`). |
| `build:free` | ❌ | No JS/TS source changes — bundling is not affected. |
| `build:premium` | ❌ | Same. |
| `browser` | ❌ | REST endpoint has no direct user-facing surface until wpi-6-3's React consumer lands. Browser testing for the shortcode field is wpi-6-3. |

`php-test` confirmed present in `.context/praxis/config/commands.json`.

## Prompt Design Choices

### Generator prompt is optimised for…

1. **Direct delegation to `rest-endpoint-php.md`.** Most of the canonical patterns (route registration, args validation, permission callback shapes, test patterns, Bootstrap setUp reset) live in the template, not duplicated in the prompt. The prompt's job is to specify what this task adapts FROM the template — not to re-author the template's content.

2. **Constructor-arity advisory negation.** The `rest-endpoint-php.md` template's "Existing-Test Constructor-Arity Collision Advisory" assumes new tasks may add constructor parameters. This task does NOT — the shortcodes handler reads only from `$GLOBALS['shortcode_tags']`, no plugin-state collaborator needed. The prompt explicitly names this trap upfront ("Constructor — DO NOT EXTEND") so the generator does not pre-emptively add a 5th constructor parameter and trigger the template's nullable-default discipline unnecessarily.

3. **Permission floor pre-resolved.** The choice between `edit_posts` and `manage_options` is settled in the prompt (with the named rationale: editors need it for the tag-picker workflow). Without pre-resolution, the generator may default to `manage_options` (the more-restrictive shape that feels safer) and break the editor workflow.

4. **Cross-plugin route-pattern collision pre-flight (per review-fix L2: front-loaded as a Required Pre-Flight section).** The prompt now opens with a dedicated "Required Pre-Flight (Before Any Code Edits)" section that includes the cross-plugin collision check as Pre-Flight 1. The earlier task-creation iteration had this guidance buried in a "Cross-Plugin Route-Pattern Collision Pre-Flight" mid-prompt subsection AND duplicated in the evaluator's check 3h — the front-loaded shape makes it a required first step rather than a discovered-later evaluator-finding shape. The duplicate mid-prompt subsection has been removed. This is the load-bearing application of `wp-cross-plugin-hook-contract` (weight 3). Both plugins share the `wce/v1` namespace; route-pattern collision would result in silent last-registration-wins behaviour.

5. **Response shape verbatim from spec.** The `{shortcodes: [{tag: string}]}` shape is the spec's documented contract; the prompt names it explicitly with the sort discipline. Without explicit naming, the generator may flatten to `{shortcodes: ["tag1", "tag2"]}` (a different shape) or skip the sort (non-deterministic response order breaking wpi-6-3's browser snapshots).

6. **Test fixture lifecycle named.** The prompt requires `add_shortcode('wpi6_test_sc', ...)` in setUp AND `remove_shortcode('wpi6_test_sc')` in tearDown. Without the cleanup, the test shortcode leaks into sibling tests in the same suite.

### Static context staging declined

No static context files. The premium `RestController.php` is the canonical pattern source — runtime-read at execution time per the canonical-project-file pattern. The file is large (~2330 lines) but the relevant section (the `register()` method, lines ~160-300) is targeted-readable via offset/limit or grep.

### Evaluator prompt is optimised for…

1. **PHPUnit --testdox named-test verification.** Per the `evaluator/prompt.md` PHPUnit-dot-progress section, the default `make test` output's dot-stream does NOT confirm individual test method discovery. The evaluator explicitly runs `--testdox` against the new test class and asserts the four required named methods appear.

2. **Per-aspect qualitative review tuned to REST shape.** Ten named qualitative checks (3a-3j) cover route registration shape, permission rationale visibility, handler implementation correctness, response shape correctness, auth-rejection coverage, Bootstrap setUp reset presence, fixture lifecycle discipline, cross-plugin collision verification, constructor signature preservation, and scope containment. Each check has a concrete grep pattern or read instruction.

3. **Cross-plugin collision re-verification.** The evaluator independently re-runs the route-pattern collision pre-flight sweep the generator was supposed to do. The double-verification IS the discipline — the generator may report cleanup-complete; the evaluator's sweep confirms it.

## Concerns and Risks

- **Cross-plugin field-type discovery gap** (relevant to wpi-6-3, surfaced here for awareness): the premium plugin has no `configs/field-types/` directory and no equivalent loader. `AdminPages::loadFieldTypes()` in the free plugin hardcodes the free-plugin directory. wpi-6-3 will need to add cross-plugin discovery infrastructure (per user's Q2 = (b) decision during task creation). This task (wpi-6-2) is REST-only and does not touch this gap; the gap is named here so reviewers tracking Phase 6 context know it is wpi-6-3's scope, not a wpi-6-2 omission.

- **Permission floor — `edit_posts` vs `manage_options`.** The prompt settles on `edit_posts`. If a reviewer disagrees, the rationale is captured in the inline comment and in the wpi-6-2 commit message — a future security-audit pass can reverse the decision in a follow-up task without re-litigating it here. The wpi-6-review will explicitly assess this choice as part of qualitative review.

- **PHP-test-only deliverable means the runtime cannot be exercised end-to-end until wpi-6-3.** The endpoint is reachable via curl / wp-cli after wpi-6-2 lands, but no React consumer exists yet. Browser-test coverage of the round-trip (React → REST → response) is wpi-6-3's scope.

- **`$GLOBALS['shortcode_tags']` is shared state.** The test class registers `wpi6_test_sc` in setUp and removes it in tearDown. If the cleanup is omitted (or the generator forgets the tearDown), sibling test classes that iterate registered shortcodes may see the test fixture and fail non-deterministically. The evaluator's check 3g enforces both directions of the lifecycle.

## Manifest Customisations Summary

The manifest at `manifest.yaml` records:

- Base: `templates/base/standard-pipeline.yaml`
- Steps: `generator/rest-endpoint-php.md`, `evaluator/prompt.md`, `documentation/standard.md`
- 14 customisations capturing template-selection rationale (upgrade from `general.md` to `rest-endpoint-php.md`), the constructor-arity advisory negation, the Bootstrap setUp pattern, the permission rationale, the response shape + sort discipline, the cross-plugin collision pre-flight, the boundary deferrals to wpi-6-3, the PHPUnit --testdox verification, and the working-directory substitution.
