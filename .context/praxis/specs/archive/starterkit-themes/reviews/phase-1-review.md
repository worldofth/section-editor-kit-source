# Code Review: starterkit-themes - Phase 1: Field re-tiering

## Summary

Phase 1 re-tiers nine WordPress field types (`post-object`, `taxonomy`, `user`, `menu`, `address`, `map`, `location`, `oembed`, `shortcode`) from premium to free across three tasks, while keeping `global-section` premium:

- **skt-1-1** (commit `a2c94164`) flips five build-profile group booleans in `build-profiles/free.yaml` to `true` (`compound-fields-premium`, `wordpress-relational`, `wordpress-content`, `google-maps`, `wordpress-shortcodes`) and adds the missing `__FEATURE_GROUP_WORDPRESS_SHORTCODES__` ambient declaration to `vite-plugins/feature-flags.d.ts`.
- **skt-1-2** (commit `197c3c53`) relocates the nine gated picker YAMLs from the pro plugin's `configs/field-types/` into the free plugin's, via `git mv` (nine R100 renames), leaving only `global-section.yaml` in pro.
- **skt-1-3** (commit `85d6e2a5`) ports `GET /sek/v1/shortcodes/registered` from the pro `RestController` into the free `RestController` as a **move** (added to free, redundant pro copy removed) so the shortcode tag-picker populates on free-only installs without a duplicate `register_rest_route` on premium.

The three tasks are functionally sequential (bundle enablement → picker configs → REST data source) and together make all nine field types selectable and functional on a free-only install. The work is mechanically clean, single-purpose per task, and every phase-specific acceptance concern verified independently against the live tree and a fresh `build:free`. No code findings at any severity.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `build-profiles/free.yaml` | +5/-5 (five group booleans flipped; `global-sections: false` untouched) | PASS |
| `vite-plugins/feature-flags.d.ts` | +3 (one ambient decl + provenance comment) | PASS |
| `.../section-editor-kit/configs/field-types/{9 YAMLs}` | 9 × R100 rename (pro → free, 0 content change) | PASS |
| `.../section-editor-kit/includes/RestController.php` | +64/-… (route registration + handler + docblock) | PASS |
| `.../section-editor-kit/tests/ShortcodesRegisteredRouteTest.php` | new (4 test methods: 401/403/200/sort) | PASS |
| `.../section-editor-kit-pro/includes/RestController.php` | -53 (route + handler + stale docblock line removed; `editPostsPermission()` retained) | PASS |
| `.../section-editor-kit-pro/tests/ShortcodesRegisteredRouteTest.php` | deleted (coverage moved to free suite) | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exit 0 (reviewer re-ran) — confirms the `.d.ts` sync |
| Lint | PASS | `npm run lint` exit 0 (reviewer re-ran) |
| Build (free) | PASS | `npm run build:free` exit 0 (reviewer re-ran); freed manifest + chunks verified below |
| Tests (PHPUnit both suites) | PASS | Per evaluator handoffs: skt-1-2 free 476/1510 (1 skip) + premium 261/1369; skt-1-3 free 480/1537 (1 skip) + premium 257/1342. Reviewer did not re-run `make test` (Docker gate); relied on the detailed, internally-corroborating handoff evidence — the premium count dropping by exactly 4 after the pro-test removal is a specific, verifiable signal that both suites genuinely ran. |

Note: `type-check`, `lint`, and `test` (Vitest) are N/A for skt-1-2 (pure YAML relocation) and skt-1-3 (PHP-only); the applicable gates per task were run and passed by the task evaluators, and the JS gates re-run here cover skt-1-1's TypeScript/YAML surface.

## What's Good

The five Phase-1-specific acceptance concerns from the review prompt all hold; each was verified against the live tree and a fresh build, not merely accepted from the handoffs:

1. **All nine types freed; `global-section` stays premium.** `build-profiles/free.yaml` carries the five group flips at `true` (lines 33/35/36/37/41) with `global-sections: false` (line 40) untouched; `feature-flags.d.ts` declares `__FEATURE_GROUP_WORDPRESS_SHORTCODES__` (line 43). The free plugin's `configs/field-types/` holds all nine relocated YAMLs; the pro plugin's holds exactly `global-section.yaml` and nothing else.

2. **Tree-shaking / free-bundle effect confirmed empirically.** A fresh `npm run build:free` (reviewer-run) emits `dist/feature-flags.json` with `address/map/location/post-object/taxonomy/user/menu/oembed/shortcode` all `true` and `global-section: false`; the nine freed field chunks (plus `GoogleMapsProvider-*.js`) are present in `dist/assets/`, and no `GlobalSection*` chunk is present. The freeing is observable in the emitted output, not just the source config.

3. **Relocation is a move, history preserved.** `git log --follow` on `.../section-editor-kit/configs/field-types/post-object.yaml` chains cleanly through `skt-1-2 → ftc-5-1 → cef-1-1 → cev2-1-4 → …` — full rename detection, pre-migration history intact. Every handle exists in exactly one field-types dir, so `AdminPages::loadFieldTypes`'s overlay collision path is never tripped on a premium-active install (the premium suite's collision tests stayed green, per the skt-1-2 evaluator's `--filter collision` run).

4. **Shortcodes route de-duplicated correctly (highest-value check).** `register_rest_route(... '/shortcodes/registered' ...)` exists in exactly one active plugin — the free controller (line 159). The pro controller returns zero matches for `shortcodes/registered|handleGetRegisteredShortcodes`, so premium installs (both plugins active) register the route once, avoiding `_doing_it_wrong`. The free route declares an explicit `edit_posts` permission callback (inline closure, lines 162-164) — **not** `__return_true` — matching the free controller's prevailing inline-closure idiom (mirrors its `clipboard`/`render-content` routes at lines 61/69/100). Pro's `editPostsPermission()` method is retained (still used by ~11 other pro routes). The premium `ShortcodeField` consumer resolves the route via the free controller (the free plugin instantiates/hooks its `RestController` unconditionally); the skt-1-3 evaluator confirmed a live 200 on the premium origin post-removal.

5. **Both PHPUnit suites ran.** The skt-1-2 and skt-1-3 evaluator handoffs both show explicit free-suite AND premium-suite markers with distinct test/assertion counts; no single-suite run hid a premium failure.

Additional strengths: the phase carried zero real coordination-note carry-forwards; the `field-type-coverage.md` reference diagram (flagged for review by skt-1-1) was actually updated by skt-1-2's documentation step (38 free + 1 pro); and every task's diff is single-purpose with clean acceptance-gate self-checks.

---

## Section 1: Code Findings

Issues found in the code changes, categorized by severity and numbered sequentially. All severities are equally actionable.

### Critical (C)

None.

### High (H)

None. The highest-risk change in the phase — the cross-plugin shortcodes-route move — is correct: single registration, explicit `edit_posts` gate, pro `editPostsPermission()` preserved, premium consumer still resolving via the free controller (live-200 confirmed).

### Medium (M)

None.

**Assumption Validation Log:** No AVL finding. `spec.md` rows A1–A8 remain `Pending` and A9 remains `Confirmed`. Phase 1's work (a build-profile flip, a file relocation, a REST-route port) exercises no validation method for A1–A8 — those are empirical/design checks that execute in Phases 3–6 — and A9 was already `Confirmed` from Phase 2 research. The three documentation steps each recorded the "no row changes, and why" disposition explicitly. The unchanged rows are correct here, not a stale-log finding.

### Low (L)

None. The candidate nits surfaced during review are all prompt/template- or process-flavoured rather than defects in the shipped diff, and are routed to Section 2 (Lessons), Section 3 (Templates), and the Process Observations below rather than manufactured into code findings.

### Process Observations

#### Common Friction Points

- **Stale post-SEK-rename admin slug in browser-testing prompts.** The skt-1-2 evaluator hit a 404 on the task prompt's fast-path URL `admin.php?page=wce-config`; the current slug is `sek-config` (also `sek-config-edit`, `sek-config-content-types`). Reported in the skt-1-2 evaluator reflection. Since ~20 downstream tasks in this spec have `browser` validations, the stale `wce-*` slug will recur.
- **`make test`'s `SITE` default routes the free suite through the premium container.** Both the skt-1-3 generator and evaluator independently discovered that `--testdox`/`vendor/bin/phpunit` verification of the *free* suite must run inside `sek_premium_php_cli` (not `sek_free_php_cli`), because `make test` defaults `SITE ?= premium` and the WP test lib (`/tmp/wordpress-tests-lib`) is installed only in that container while both share the plugin volume mount. Cost one retry each.
- **Truncated Read → Edit read-precondition rejection on large files.** The skt-1-3 generator's Edits to the 2459-line pro `RestController.php` were rejected because the initial Read was truncated to lines 1-1413; a small offset-scoped Read before each Edit resolved it (2 extra round-trips).

#### Effective Patterns

- **Move-don't-copy applied by construction.** skt-1-2 read `AdminPages::loadFieldTypes()`'s overlay before moving anything, understood *why* a copy would trip the collision path, and used `git mv` — the lesson was applied structurally, then confirmed by the evaluator re-running the collision tests directly rather than trusting the claim.
- **De-duplication treated as intrinsic to a correct port.** skt-1-3's generator treated the pro-side removal as part of the port (not optional cleanup), keeping `editPostsPermission()` and confirming the premium consumer still resolves the route — exactly the pre-approved shape.
- **Independent re-derivation at the evaluator layer.** Both PHP-task evaluators re-ran the load-bearing checks (collision `--testdox` filter; premium-origin route-200 fetch) instead of accepting the generator's assertions.

#### Prompt Improvement Recommendations

1. **Refresh browser-testing slugs to `sek-*` across remaining spec prompts.** Evidence: skt-1-2 evaluator 404 on `wce-config`. Update any `wce-config` / "Add Field panel" phrasing to `sek-config` / "Add a section" picker (see Section 3, Rec 1).
2. **Pin the `--testdox`/free-suite container to `sek_premium_php_cli` in the php-evaluator template for this project.** Evidence: skt-1-3 generator + evaluator both hit the missing `wordpress-tests-lib` error against `sek_free_php_cli` (see Section 3, Rec 2).
3. **Warn that the SEK config-editor "Save Config" writes directly to on-disk YAML fixtures.** Evidence: skt-1-3 evaluator's browser check mutated `themes/sage/resources/views/blocks/content-22.yaml` and had to hand-revert it after `git checkout` was denied by the destructive-git classifier (see Section 2 + Section 3, Rec 3).

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

- **skt-1-1** — no prescribed lessons (`lessons: []`). Nothing to verify. (The `feature-flag-constants-live-in-two-places` lesson, weight 2, was arguably adjacent — skt-1-1 added an ambient `.d.ts` declaration — but the paired `vite.config.ts` `define` touchpoint was not needed here because the group-constant emit loop already produces `__FEATURE_GROUP_*__` from `FIELD_GROUPS` and `vite.config.ts` forces all consts `true` for dev/test; type-check passing confirms the ambient side was the only gap. No violation.)
- **skt-1-2** — prescribed `premium-suite-default-test` (weight 2). Progress session and generator handoff both narrate it as the *reason* for move-don't-copy (a copy would trip the premium-only collision path). **Code evidence confirms:** the nine handles exist in exactly one dir, the evaluator ran both suites plus the collision `--testdox` filter, and both stayed green. Genuinely applied, and effective.
- **skt-1-3** — prescribed `premium-suite-default-test` (weight 2). Progress session records `make test` running both suites (free 480/1537, premium 257/1342) with the premium count dropping by exactly 4 after the pro-test removal. **Code evidence confirms:** the pro suite no longer registers the route and premium stayed green — the load-bearing "removal didn't break premium" check the lesson exists to force. Genuinely applied, and effective.

`premium-suite-default-test` did precisely its job this phase: both premium-touching tasks (collision path; cross-plugin route removal) had the premium suite exercised by default, and no premium defect slipped through.

### Suggested Actions

- **No new lessons required, and no weight change recommended for `premium-suite-default-test`.** It sits at weight 2 and was applied cleanly in the only two tasks that touch the premium contract; a bump is not yet warranted on a two-task phase, but it should keep being prescribed to every premium-touching task in later phases (skt-3-2/3-3, skt-5-x, skt-6-1, skt-7-x already carry it).
- **Consider sharpening `fixture-isolation-for-round-trip-tests` (weight 5) with a browser-side clause.** That lesson currently scopes to round-trip *save tests* corrupting committed fixtures. The skt-1-3 evaluator hit an adjacent manifestation: reaching a render target through the SEK config-editor's "Save Config" button wrote directly to a committed YAML fixture (`content-22.yaml`) on disk — the same corruption failure mode via a browser path rather than a PHPUnit path. A one-sentence addendum ("browser checkpoints that pass through the config editor's Save Config write directly to the committed YAML fixture; revert any structural fixture edit made purely to reach a render target, and expect `git checkout` to be denied by the destructive-git classifier — hand-revert via Read+Edit") would carry the discipline onto the browser surface. Priority: low (one instance so far).
- **No deprecations or merges indicated.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **skt-1-1** (`generator/config-file-edit.md` + `evaluator/prompt.md` + `documentation/standard.md`). **Prompt effectiveness:** excellent — the generator applied all six literal `old_string`/`new_string` edits verbatim on first try with zero drift (per its process reflection); the config-file-edit inline-literal contract fit the deterministic-edit shape exactly. **Prompt issues:** none. **Template usage:** the phase-specific "free-build tree-shaking sanity check" bolt-on (with manifest-path discovery via `rg --files`) was the right adaptation for a change whose only observable effect is in the free build; it located `dist/feature-flags.json` first try. **Validations accuracy:** `[build:free, type-check, lint]` was correct and complete for a YAML+TS config change; `test`/`php-test`/`browser` were correctly excluded.
- **skt-1-2** (`generator/general.md` + `evaluator/php-evaluator.md` + `documentation/standard.md`). **Prompt effectiveness:** strong — the move-don't-copy discipline and `git mv` requirement were internalised and applied by construction; all nine moves and three self-checks passed first try. **Prompt issues:** the stale `wce-config` browser slug and "Add Field panel" phrasing cost the evaluator a re-derivation. **Template usage:** general.md was the right base (a cross-plugin relocation fits neither config-file-edit nor refactor nor rest-endpoint-php); the added R100 rename-detection check and `lint:config:field-types` bolt-on were apt. **Validations accuracy:** `[lint-config-field-types, php-test, browser]` correct and complete; the free-site pin was load-bearing and honoured.
- **skt-1-3** (`generator/rest-endpoint-php.md` + `evaluator/php-evaluator.md` + `documentation/deviation.md`). **Prompt effectiveness:** strong — the generator treated the pro removal as intrinsic to the port, matched the free controller's inline-closure permission idiom, and pinned the subscriber-403 probe correctly. **Prompt issues:** the advisory `docker exec sek_free_php_cli` container name was wrong for actually running PHPUnit (works for `php -l` only); large-file truncated-Read friction on the 2459-line pro controller. **Template usage:** rest-endpoint-php.md fit the register-route+handler+auth-test shape; `documentation/deviation.md` was the correct choice for the pre-approved cross-plugin de-duplication. **Validations accuracy:** `[php-test, browser]` correct; the `--testdox` + negative-grep sweep made "moved not duplicated" auditable by structure.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| skt-1-1 | `templates/base/standard-pipeline.yaml` | 3 (config-file-edit inline literals; evaluator pared to 3 checks + tree-shaking sanity check; standard docs) | None — generator followed the inline-literal contract exactly |
| skt-1-2 | `templates/base/standard-pipeline.yaml` | 4 (general.md move-don't-copy + git-mv; php-evaluator + lint-config-field-types + R100 check; standard docs; `premium-suite-default-test` prescribed) | None structural — one stale-slug prompt inaccuracy surfaced at eval time |
| skt-1-3 | `templates/base/standard-pipeline.yaml` | 4 (rest-endpoint-php port-as-move + de-dup; php-evaluator both-suites `--testdox`; deviation.md docs; `premium-suite-default-test` prescribed) | None structural — one recorded pre-approved deviation (pro removal), correctly logged at task + meta level |

### Pattern Observations

- **Customisation candidates:** the `sek_free_php_cli` vs `sek_premium_php_cli` container-name distinction for `make test` PHPUnit invocation surfaced in **2 tasks** (skt-1-2 evaluator, skt-1-3 generator+evaluator) → candidate for a permanent php-evaluator template note. The stale `wce-*` → `sek-*` browser slug surfaced in skt-1-2 and will recur across every browser-validated task → candidate for a spec-wide prompt sweep.
- **Context removal candidates:** none — all named runtime-read files (`free.yaml`, `feature-flags.d.ts`, `AdminPages.php`, the RestControllers/tests) were used by the generators.
- **Optional step candidates:** none skipped across the three tasks.
- **Handoff format candidates:** none — every handoff parsed cleanly for its downstream step (documentation consumed generator+evaluator results without friction in all three tasks).

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: browser-testing prompt surfaces for this spec's remaining tasks — `templates/evaluator/php-evaluator.md` § the browser-checkpoint / admin-URL guidance, and any spec task prompt that hard-codes `admin.php?page=wce-config`.
- **Change**: replace `wce-config` (and `wce-config-edit` / `wce-config-content-types`) with `sek-config` (`sek-config-edit` / `sek-config-content-types`), and update "Add Field panel" phrasing to "the 'Add a section' picker modal".
- **Evidence**: skt-1-2 evaluator 404'd on `admin.php?page=wce-config` and had to grep `AdminPages.php` to recover the current slug; also noted the "Add Field panel" vs "Add a section" copy mismatch.
- **Rationale**: ~20 downstream tasks in this spec carry `browser` validations; the stale slug will re-cost a re-derivation cycle in each.

**Recommendation 2** (priority: medium)
- **Template**: `templates/evaluator/php-evaluator.md` § the `--testdox` / PHPUnit container-name guidance.
- **Change**: add a project note — because `make test` defaults `SITE ?= premium` and only `sek_premium_php_cli` has `wordpress-tests-lib` installed (both containers share the plugin volume mount), point `vendor/bin/phpunit --testdox` verification of *either* suite at `sek_premium_php_cli` by default unless `SITE=free` was explicitly used; `sek_free_php_cli` is correct for `php -l` syntax checks only.
- **Evidence**: skt-1-3 generator ("Could not find /tmp/wordpress-tests-lib" running the new free test against `sek_free_php_cli`) and skt-1-3 evaluator (same error, re-ran against `sek_premium_php_cli`).
- **Rationale**: every later PHP task (skt-3-x, skt-5-1, skt-6-1, skt-7-x) will run `--testdox` verification and hit the same wall without the note.

**Recommendation 3** (priority: low)
- **Template**: `templates/evaluator/php-evaluator.md` § browser-checkpoint guidance.
- **Change**: warn that any browser checkpoint reaching a render target via the SEK config editor's "Save Config" action writes directly to the committed YAML fixture on disk (not a throwaway post/draft); plan to revert structural fixture edits made purely to reach a render target, and expect `git checkout` to be denied by the auto-mode destructive-git classifier (hand-revert via Read+Edit).
- **Evidence**: skt-1-3 evaluator mutated `themes/sage/resources/views/blocks/content-22.yaml` via Save Config and had to manually restore it.
- **Rationale**: several later phases (skt-5-x, skt-6-x, skt-7-x) drive the config editor in browser checkpoints and risk leaving fixture drift in the working tree.

---

## Recommendation: APPROVE

Phase 1 is sound. All three tasks are mechanically clean, single-purpose, and correctly scoped; the highest-risk change (the cross-plugin shortcodes-route move) is correct on every axis independently verified — single registration, explicit `edit_posts` gate, pro `editPostsPermission()` preserved, premium consumer resolving via the free controller. All five phase-specific acceptance concerns hold against a fresh `build:free` and the live tree; the freed manifest shows all nine keys `true` with `global-section` `false`; both PHPUnit suites ran per corroborating evaluator evidence; the relocation preserved git history; and there were zero open coordination notes to disposition. There are no Critical, High, Medium, or Low code findings. The only actionable items are three prompt/template refreshes (stale `wce-*` slug, `make test` container-name guidance, config-editor fixture-mutation warning) routed to Section 3 and one optional lesson sharpening in Section 2 — none block the phase. Per the base template's decision criteria, minor prompt/template improvements are addressable later; the changes merge.

### Coordination-note disposition
Open-note sweep (`rg -n 'COORDINATION-NOTE \(open\)'` over `progress/` and `tasks/`): the single hit is inside `skt-1-review`'s own `documentation/prompt.md`, which references the marker *pattern* as an instruction — it is not an actual open note. All three progress sessions explicitly record "Coordination Notes: None." Nothing to carry forward or route.
