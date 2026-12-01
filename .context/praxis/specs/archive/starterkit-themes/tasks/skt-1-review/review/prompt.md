# Review — skt-1-review: Phase 1 (Field re-tiering)

You are conducting the single-phase code review for Phase 1 of the `starterkit-themes` spec. Follow `.context/praxis/templates/review/phase-review.md` as your methodology and output-format contract — read it in full and produce the report exactly to its structure. This prompt supplies the placeholder substitutions and the Phase-1-specific focus areas; it does NOT restate the base template's methodology or output format (doing so would compete with the template the reviewer already follows).

## Placeholder substitutions

- `{{spec_name}}` = `starterkit-themes`
- `{{phase_number}}` = `1`
- `{{phase_title}}` = `Field re-tiering`
- `{{spec_path}}` = `.context/praxis/specs/starterkit-themes`
- Save the report to `.context/praxis/specs/starterkit-themes/reviews/phase-1-review.md` (or `phase-1-re-review.md` if a prior Phase 1 review exists).

## The spine is non-negotiable

Produce the three-section spine verbatim per the base template: `## Section 1: Code Findings`, `## Section 2: Lesson Recommendations`, `## Section 3: Template Catalogue Recommendations`, plus the pre-spine headers (`## Summary`, `## Changes Overview`, `## Validation Results`, `## What's Good`) and the sub-headers inside Sections 2 and 3. The Phase-1 focus areas below are NOT spine peers — each folds into Section 1 as a finding (or subsection) if it produces a code-level finding, or routes to Section 2/3 if lesson- or template-flavoured. Phase 1 needs no phase-specific appendix.

## Tasks in scope

skt-1-1 (flip free.yaml groups + sync feature-flags.d.ts), skt-1-2 (relocate nine picker YAMLs pro→free), skt-1-3 (port `/sek/v1/shortcodes/registered` into the free RestController as a move). Load their task-creation-result handoffs, progress sessions, manifests, and process reflections per the base template's Context Loading Procedure, and run the open-coordination-note sweep.

## Phase-1-specific focus areas (fold into the spine)

Validate these against the diff and the live tree; each becomes a Section 1 finding at the appropriate severity if it fails, or a "What's Good" note if it holds:

1. **The free build actually lists all nine freed types, and `global-section` stays premium.** The acceptance criterion is that a free build lets an editor add and use `post-object`, `taxonomy`, `user`, `menu`, `address`, `map`, `location`, `oembed`, and `shortcode`, while `global-section` remains premium. Confirm: `build-profiles/free.yaml` has the five group flips (`compound-fields-premium`, `wordpress-relational`, `wordpress-content`, `google-maps`, `wordpress-shortcodes`) at `true` and `global-sections` at `false`; the nine picker YAMLs are in the free plugin's `configs/field-types/` and `global-section.yaml` is NOT; `feature-flags.d.ts` declares `__FEATURE_GROUP_WORDPRESS_SHORTCODES__`.

2. **Tree-shaking / free-bundle effect.** The freeing is only observable via `npm run build:free` (dev/test forces all consts true). Confirm the freed field types resolve to `true` in the free build's emitted `feature-flags.json` and the freed field chunks are present in the free dist — the evaluator should have checked this; verify the evidence in the skt-1-1 handoffs and, if in doubt, re-run `npm run build:free` and inspect.

3. **Relocation collision-safety (move, not copy).** skt-1-2 must be a `git mv` move: each of the nine handles must exist in exactly one field-types dir. A copy would trip `AdminPages::loadFieldTypes`'s overlay collision path (`AdminPages.php:509-523`) when pro is active. Confirm the moves are renames (history preserved) and the pro dir retains only `global-section.yaml`.

4. **Free+pro shortcodes-route de-duplication.** skt-1-3 ported the route as a *move*: added to the free RestController and REMOVED from pro (registration + handler + pro `ShortcodesRegisteredRouteTest.php`), while retaining pro `editPostsPermission` (other pro routes use it). Confirm there is no duplicate `register_rest_route('/shortcodes/registered')` across the two active plugins on premium (which would emit `_doing_it_wrong`), that the free route declares an explicit `edit_posts` permission callback (not `__return_true`), and that the premium ShortcodeField consumer still resolves the route via the free controller. This is the highest-value correctness check in the phase.

5. **Both PHPUnit suites actually ran (`premium-suite-default-test`).** skt-1-2 and skt-1-3 both prescribe `premium-suite-default-test`. Verify — from the evaluator handoffs and, if needed, by re-running — that `make test` ran BOTH the free and premium suites (not just free), since the collision path and the pro-route removal are premium-touching. A single-suite `make test` that hid a premium failure is a High finding.

## Lesson alignment

For skt-1-2 and skt-1-3 (prescribed `premium-suite-default-test`), run the three-step lesson-alignment verification (prescribed vs self-reported vs code evidence) per the base template. skt-1-1 has no prescribed lessons.

## Recommendation

Close with `APPROVE | REQUEST_CHANGES | BLOCK` per the base template's decision criteria.
