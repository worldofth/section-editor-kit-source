# Task Creation Result: cef-1-2

## Task overview

`cef-1-2` is Phase 1's payload task — the one that actually stops the `Array to string conversion` crash when saving `showcase.yaml`. It updates [ConfigTransformer.php](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php) so the `post-object` case in both `buildTypeOptionsForConfig` (save, near lines 527-530) and `unflattenTypeOptionsToEditor` (load, near lines 955-958) treats `post_type` as an array of strings on disk and as an array of `{_id, value}` editor objects in state, mirroring the existing `link.types` / `address.countries` patterns. It also updates the matching PHPUnit round-trip test so the test asserts the new shape rather than the old scalar. The task's real verdict comes from a browser save round-trip on showcase — the exit criterion is "save reloads cleanly", not "the specific crash stopped throwing".

## Template catalogue patterns referenced

The generator prompt is structured around `generator/general.md`'s defaults — surgical edits, no hypothetical error handling, no backwards-compat shim — augmented with a "Predecessor Output" section informed by cef-1-1's actual output and a "What to mirror" block pointing directly at the two sibling patterns already in the same file. The sibling-pattern pointer is the single most valuable thing in this prompt: `link.types` and `address.countries` are already battle-tested against `reconcileValues`, so mirroring them exactly is both the correctness strategy and the `reconciliation-awareness` application. The prompt is explicit that inventing a variant is a failure mode worth naming.

The evaluator prompt is structured around `evaluator/php-evaluator.md` — TypeScript checks stripped, PHP/WordPress review dimensions pre-filled, browser-phase logic retained. The byte-level-diff gate from the generic `evaluator/prompt.md` was lifted in because this is a save-path task, and the composition diagram's round-trip gate applies regardless of which evaluator template is the backbone. The mandatory save-round-trip discipline for form-rendering tasks applies here even though the form's shape is nested — showcase's `relatedPost` field is where the crash reproduces.

The documentation prompt defaults to `documentation/standard.md` with autonomous switching to `documentation/deviation.md` if the generator's handoff reports substantive divergence. The composition diagram's design is that doc-variant selection happens at execution time, not authoring time — the documentation agent reads the generator's Deviations section and picks the correct variant. This task's prompt preserves that autonomy while biasing toward standard for a tightly-specified change.

## Validations rationale

The validations array is `[php-test, browser]`.

`php-test` maps to `make test` per [.claude/config/commands.json](.claude/config/commands.json), confirmed present. It runs PHPUnit inside Docker against the `wordpress_test` database. This is the mechanical gate — if the transformer's unit-level round-trip is broken, PHPUnit catches it cheaply. The generator is instructed to update the test assertion in the same commit so PHPUnit's success is meaningful; the evaluator's expected-failure classification logic covers the case where the generator misses the update, but the primary path is "update the test, pass cleanly".

`browser` is the reality-test per the spec's `root-cause discipline` note and the `reconciliation-awareness` lesson. The evaluator performs an end-to-end save round-trip on showcase (log in → navigate → save → success notice → byte-level diff → reload → verify repeater intact) and a test-data restoration step (`git checkout --`) to keep iterations clean. This is the only way to catch silent data loss at the React mount boundary — PHP tests cannot exercise `reconcileValues`.

`type-check`, `lint`, `test`, and `build` are deliberately omitted. No TypeScript is touched, no bundle changes. Running them would burn evaluator cycles without catching anything the scoped checks do not. The composition diagram's validation-scoping-mismatch rule was considered: this task edits PHP consumed by React, but the React side's contract is unchanged (the repeater-of-`value` shape is what cef-1-1 already declared) — no TypeScript types change.

## Prompt design choices

The generator prompt's spine is "mirror a sibling pattern exactly". This is the most reliable strategy for a transformer edit because the sibling patterns are production-proven for the same data shape. The prompt explicitly calls out three failure modes — inventing a variant, keeping the old path as fallback, adding `is_array` coercion — because those are the shapes a less-disciplined generator might produce.

The "Cross-cutting sanity check" section asks the generator to grep for other `post_type` consumers without auto-fixing them. This is from `refactors-replace`'s cross-cutting discipline but intentionally scoped down to reporting, not acting — scope expansion is exactly the failure mode this task needs to avoid. The grep is cheap and the findings feed Phase 3's audit naturally.

A single static context file, `generator/predecessor-state.md`, is provided. It was the explicit human decision to materialise this as a file rather than inline the content because the same information is useful to the evaluator for its qualitative review. A single source of truth avoids the generator and evaluator drifting on slightly different versions of the predecessor summary. The file points at live-file line numbers as a starting-point only — the prompt is emphatic that live files are authoritative if refactoring moves things around.

The `taxonomy` arm is called out explicitly as out-of-scope — the planning assumption that `taxonomy` crashed the same way was invalidated during /create-plan (A1 in the spec's Assumption Validation Log), and `taxonomy.yaml` already models `taxonomy` as a single string. The prompt names this so the generator does not "helpfully" apply the post-object fix to the taxonomy arm and break working code.

The prompt forbids running `npm run build` because no `src/` files are touched. The composition diagram's "build step before browser validation" rule is load-bearing for src-modifying browser-validated tasks; this one is not, and the prompt says so to avoid wasted evaluator cycles on a fresh `dist/`.

## Concerns and risks

An earlier version of this handoff flagged fixture reachability as a risk under the assumption that `showcase.yaml` lived only under `src/dev/configs/` (the dev-harness path). The user clarified during authoring that the WordPress-reachable canonical fixture is [site/web/app/themes/sage/resources/views/blocks/showcase.yaml](site/web/app/themes/sage/resources/views/blocks/showcase.yaml) and confirmed that the `post_type: [posts, pages]` block (the crashing case) lives at approximately lines 572-580 of that file. The admin config editor loads and saves this theme-level file directly via `admin.php?page=wce-config-edit&type=section&path=showcase.yaml`, so the fixture is reachable end-to-end for the browser round-trip. The generator prompt, predecessor-state.md, and evaluator prompt were updated to reference the theme-level path for both capture and diff operations. Fixture reachability is no longer a blocker.

The primary residual concern is that the `reconciliation-awareness` lesson's real value only shows up under real-world data, not PHPUnit's synthetic inputs. A passing `make test` means the PHP round-trip is isomorphic; it does not mean `reconcileValues` on the React side handles the load-path shape correctly. The browser test is the only catch. The evaluator prompt frames the browser test as a reality-test rather than a formality, but if the browser test is skipped for infrastructure reasons (Docker down, site unreachable), Phase 1 cannot legitimately close.

A smaller risk is that the generator strays into "while I'm in here" territory — fixing the `taxonomy` arm pre-emptively, cleaning up adjacent `setStringOpt` calls, or fixing the `children` load/save path that is a known bug (deferred to Phase 4). The prompt's scope is tight and the sanity-check section is report-only, but generators with a strong fix-it instinct can still expand scope. The evaluator's qualitative-review step specifically checks for unrelated edits.

Finally, the plan noted a possible cef-1-3 browser-verification task that was folded into cef-1-2's evaluator here. The consequence is that cef-1-2's evaluator carries heavier validation weight than a typical PHP task — if the evaluator is brittle, Phase 1 iterates a lot. The evaluator prompt is structured to give specific, mechanical instructions for each phase rather than leaving latitude, which should keep the iteration count low.
