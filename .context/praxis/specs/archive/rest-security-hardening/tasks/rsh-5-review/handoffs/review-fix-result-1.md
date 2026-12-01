# Review-Fix Result — rsh-5-review: Phase 5 (CSRF audit, DoS docs & escaping hygiene)

Scope executed per the recorded human-decision handoff (`human-decision-result-1.md`):
Decision 1 = REQUEST_CHANGES / "fix all" (M1 now, not deferred; L1; L3; L2 confirm-only);
Decision 2 = APPROVE no-lessons (no lesson-index changes made);
Decision 3 = APPROVE all three template edits (applied inline). No commit made — orchestrator owns the commit.

## Code fixes

### M1 (Medium) — CSS-rule injection via unsanitized `block-padding` — FIXED at the save/sanitizer layer

Durable server-side fix (preferred path): **graduated `block-padding` out of `SectionDataSanitizer::PASS_THROUGH_TYPES` into a validated type**, so both hero dialects (`starterkit/…/blocks/hero.blade.php`, `starterkit-classic/blocks/hero.php`) and any future CSS interpolation of the field are covered by the write boundary rather than by per-template guards. A5 intact — the fix is server-side PHP only; no React/TS touched.

`site/web/app/plugins/section-editor-kit/includes/SectionDataSanitizer.php`:
- Removed `'block-padding'` from `PASS_THROUGH_TYPES` (docblock updated to explain why it is deliberately excluded — its `start`/`end` are free-text CSS dimensions interpolated into a `<style>` element).
- Added `CSS_DIMENSION_PATTERN` const: `/^(0|[0-9]*\.?[0-9]+(px|rem|em|%|vh|vw))$/`. This admits a bare `0` (the shipped "None" preset, `value: "0"` in `hero.yaml` — a plain `^[0-9.]+(unit)$` whitelist would have wrongly rejected it) and a non-negative number with an allowed length unit; everything else (payloads carrying `;`/`}`/whitespace, `calc()`/`var()`, disallowed units, negatives) is rejected.
- Added a `block-padding` branch in `neutralizeLeaf()` dispatching to two new private methods:
  - `neutralizeBlockPadding($value)` — iterates the `[{breakpoint,start,end}]` entry list, validating only the `start`/`end` dimensions (the sole keys the hero templates read back into the `<style>` element); every other key and a non-list value pass through untouched (mirrors the render walker's ignore semantics).
  - `sanitizeCssDimension(string)` — returns the value if it matches the whitelist, else empty string.

An empty-string dimension renders as `padding-block:  48px;` (or `padding-block: ;`) — a harmless/ignored CSS declaration, with no way to terminate the rule and inject siblings.

Tests (`tests/SectionDataSanitizerTest.php`) — extended:
- Kept `test_block_padding_numeric_map_passes_through` (a scalar-valued map has no array entries, so the validator leaves it verbatim — still green) with a clarifying comment.
- Added `test_block_padding_valid_dimensions_preserved` (real `[{breakpoint,start,end}]` shape; `48px`/`0`/`1.5rem`/`112px` survive byte-identically).
- Added `test_block_padding_rejects_css_rule_injection` (`48px; } body { display:none } .x {` → `''`; valid sibling and the `breakpoint` key untouched).
- Added `test_block_padding_rejects_disallowed_units_and_functions` (`calc(...)`, `-5px`, `10pt`, `var(--x)` all → `''`).

### L1 (Low) — stale line-number citations in rsh-5-1's CSRF evidence table — FIXED

Verified actual post-normalization line numbers against source (`rg -n` over the three files) before editing. Re-numbered in `tasks/rsh-5-1/handoffs/generator-result-1.md` (evidence table + the two prose references + the method-summary line) to the confirmed values:
- `ConfigFormHandler.php` capability check `31 → 34`.
- `AdminPages::handleCreateConfig` capability check `918 → 921`.
- `AdminPages::handleAction` nonce `1094 → 1097`, capability `1098 → 1101` (also fixed the two prose mentions of `1094` and the enumeration-narrative `1094`).
- `PostMeta::save` autosave gate `41 → 44`, capability check `45 → 48`.

Nonce-verify lines that had not shifted (`ConfigFormHandler.php:25`, `AdminPages.php:912`, `PostMeta.php:36`) were left as-is (confirmed still accurate). The table now matches the review appendix's corrected CSRF table exactly.

### L2 (Low) — coordination-note source token — CONFIRMED (no re-flip)

Confirmed `project-plan.md:195` already reads `COORDINATION-NOTE (closed: phase-5-review, from rsh-3-review L3): …` with origin tag + body preserved and a closure clause appended (the reviewer's disposition-(a) flip). No open token remains for this note. No action taken, as instructed.

### L3 (Low) — redundant outer `esc_html()` on classic showreel hrefs — FIXED

`site/web/app/themes/starterkit-classic/blocks/showreel.php`:
- Line 32 (reel fallback link): `href="<?= esc_html(esc_url($reelUrl)) ?>"` → `href="<?= esc_url($reelUrl) ?>"`. The link-**text** `esc_html($reelUrl)` was left intact (correct for text content).
- Line 50 (deck-file link): `href="<?= esc_html(esc_url($deckFile['url'])) ?>"` → `href="<?= esc_url($deckFile['url']) ?>"`.

Note on the finding's premise: WordPress `esc_html()` runs with `$double_encode = false`, so it does **not** re-encode the `&#038;` that `esc_url()` already emits — the two forms produce byte-identical output for a query-string URL (demonstrated live: both render `?a=1&#038;b=2&#038;c=3`). So this is a pure redundancy/idiom cleanup with **zero render-behaviour change**, not a visible-bug fix; `esc_url()` alone remains the correct, sufficient href idiom and still neutralizes `javascript:` to empty (`esc_url("javascript:alert(1)") === ""`, confirmed live).

## Template-catalogue edits (Decision 3 — all three applied inline)

1. **`templates/documentation/standard.md`** (Step 3d) — added a "**Closing a note a prior task/review opened — flip the token in its SOURCE location**" block with a 3-item checklist (grep the whole spec dir for the origin token; flip `(open…)` → `(closed: <this-task-id>, from <origin-tag>)` in place preserving tag + body verbatim, appending only a closure clause; re-sweep to confirm zero remaining `(open)`), with the rsh-5-1/L2 and docs-site phase-10→11 origins.
2. **`config/commands.json`** — added a `no-argv` sub-key to the `wp-eval-bootstrap-globals` section plus a `wp-eval-file-no-argv` summary in the `notes` block: `wp eval-file` does not forward trailing positional args as `$argv`; pass a mode via a per-mode file, an env var (`getenv()`), or a sentinel side-channel file — never `$argv[N]`. JSON re-validated (`python3 -m json.tool`, valid).
3. **`templates/generator/general.md`** — added "**`agent-browser` is the browser gate — a `wp eval-file`+curl render check does not satisfy it**" after the build-before-browser rule: when `validations` includes `browser` and `live-user-reproductions-belong-to-agent-browser-not-playwright` applies, the reality-test must run through agent-browser at the generator layer; curl+eval-file is supplementary only.

No lesson-index edits (Decision 2). No template file was added/renamed/removed, so `templates/composition-diagram.md` needs no update.

## Validation

`make test` (SITE=premium; both suites, `WP_TESTS_LOAD_SEK_PRO=1` baked in) — both green:
- **Free suite**: 665 tests, 3296 assertions, 1 pre-existing skip, 0 failures (was 662; +3 from the new block-padding tests).
- **Premium suite**: 313 tests, 1647 assertions, 0 failures.

No new failures introduced; no pre-existing failure to fix. (Docker stack was brought up for the run and torn down afterward.)

### Render / integration checks

- **M1 integration** (real config + real sanitizer via `wp eval`): a malicious `sectionPadding` (`48px; } body { display:none } .x {`) run through `SectionDataSanitizer::sanitize()` → `start` neutralized to `''`, legitimate `112px`/`48px` preserved, bad-unit `999zz` neutralized to `''`.
- **L3** (`wp eval`): `esc_url` vs `esc_html(esc_url)` byte-identical for a query-string URL; `esc_url` neutralizes `javascript:` to empty.
- **Live active render surface** (agent-browser, active `starterkit` theme, `…/starterkit-showcase/`): the hero `<style>` renders `padding-block: 48px 48px;` / `112px 112px` (legitimate stored values preserved unchanged by the new validator); full page (hero, showreel, testimonial, team, pricing, hiring, event, process, articles, find-us, CTA) renders cleanly — no regression. Screenshot: `…/scratchpad/showcase-hero.png`.
  - Note: the classic `showreel.php` I edited (L3) is on the **inactive** `starterkit-classic` theme, and the M1 fix changes the save boundary, not any render template. The active `hero.blade.php` was not modified. The unit + integration layers (not a browser DB-seed, which would bypass the save sanitizer) are the correct and complete validation for M1's transform.

## A5 constraint

Intact — zero `.ts`/`.tsx` changed (`git diff --name-only` + porcelain, filtered: NONE). All code changes are PHP/template/handoff/config/template-doc.

## Files changed by this review-fix

- `site/web/app/plugins/section-editor-kit/includes/SectionDataSanitizer.php` — M1 validator.
- `site/web/app/plugins/section-editor-kit/tests/SectionDataSanitizerTest.php` — M1 tests (+3).
- `site/web/app/themes/starterkit-classic/blocks/showreel.php` — L3 redundant-`esc_html` removal.
- `.context/praxis/specs/rest-security-hardening/tasks/rsh-5-1/handoffs/generator-result-1.md` — L1 line-number renumbering.
- `.context/praxis/templates/documentation/standard.md` — template rec 1.
- `.context/praxis/config/commands.json` — template rec 2.
- `.context/praxis/templates/generator/general.md` — template rec 3.

(`project-plan.md:195` L2 flip was already present from the review — confirmed, not re-touched.)

## Re-review recommendation

**Recommend a re-review — yes.** The M1 fix touches a security-relevant save/sanitizer boundary (a new field-type validation path) and the L3 fix touches a render/escaping template, both of which the pipeline flags for re-review. The change set is well-contained and fully test-covered (unit + integration green, live render confirmed), so a focused re-review of the `block-padding` validator + the two Low doc/template fixes should suffice.
