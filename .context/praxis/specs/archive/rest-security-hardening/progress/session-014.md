## Session 014 - 2026-09-29T00:00:00Z

### Task: rsh-5-review - Phase 5 review — CSRF audit, DoS docs & escaping hygiene
**Status**: passed
**Review Type**: review-fix (REQUEST_CHANGES remediation applied)

## Summary

The Phase 5 review recommended APPROVE with one Medium finding (M1: CSS-rule injection via unsanitized `block-padding`) routed forward to Phase 6. The human override decision was REQUEST_CHANGES ("fix all") — apply every severity including M1 now rather than defer. The review-fix step applied all four findings (M1 + L1 + L2 + L3) plus all three template-catalogue edits inline; validation confirms Phase 5 is now clean: both PHPUnit suites green (665 free + 313 premium, +3 new M1 tests), agent-browser live-render confirmed, A5 constraint intact. Phase 5 is complete.

## Review Findings

**Medium (M1) — CSS-rule injection via unsanitized `block-padding`**

The hero templates (`starterkit/resources/views/blocks/hero.blade.php:32,34` and `starterkit-classic/blocks/hero.php:37,39`) interpolate the `block-padding` field into a `<style>` element without validation. The field was stored as free-text via `SectionDataSanitizer::PASS_THROUGH_TYPES`, allowing an authenticated writer to inject CSS rules (e.g., `48px; } body { display:none } .x {`) that alter the site's visual presentation. Both dialects htmlspecialchars-escape `<`, preventing tag-breakout and script execution — pure CSS-rule injection, hence Medium. The review-fix step applied a durable server-side fix: graduated `block-padding` out of `PASS_THROUGH_TYPES` into a dedicated CSS-dimension validator (`CSS_DIMENSION_PATTERN: /^(0|[0-9]*\.?[0-9]+(px|rem|em|%|vh|vw))$/`). The pattern admits bare `0` (the "None" preset) and non-negative dimensions with allowed units; everything else (`;`, `}`, `calc()`, `var()`, disallowed units, negatives) is rejected and renders as an empty dimension (harmless). Three new tests confirm valid dimensions preserved, injections rejected, disallowed units neutralized.

**Low (L1) — Stale line-number citations in rsh-5-1's CSRF evidence table**

The rsh-5-1 task's evidence table in `tasks/rsh-5-1/handoffs/generator-result-1.md` cited CSRF nonce/capability check lines that had shifted during normalization. Review-fix re-verified the actual post-normalization line numbers via `rg -n` against source and corrected the table entries: `ConfigFormHandler.php` 31→34, `AdminPages::handleCreateConfig` 918→921, `AdminPages::handleAction` nonce 1094→1097 + capability 1098→1101, `PostMeta::save` autosave-gate 41→44 + capability 45→48. Prose citations and the method-summary line were also corrected. The table now matches the review report's corrected CSRF table.

**Low (L2) — Coordination-note source token**

The rsh-3-review L3 forward pointer at `project-plan.md:195` was reading `(open)` for the "document `sek_migrations_sweep_chunk_size` in the readme" task. The reviewer flipped this token in-place to `(closed: phase-5-review, from rsh-3-review L3)`, preserving the origin tag + body verbatim and appending a closure clause (disposition (a) resolved-in-phase per template convention). Confirmed that rsh-5-1's readme documentation genuinely closed the substance (verified `sek_migrations_sweep_chunk_size=100`, `[1,200]` clamped). No further action required; the source token is now closed in-place.

**Low (L3) — Redundant `esc_html()` on classic-theme showreel hrefs**

The `starterkit-classic/blocks/showreel.php` template carried `esc_html(esc_url($url))` in href attributes (lines 32 and 50), redundantly outer-encoding. WordPress `esc_html()` runs with `$double_encode = false`, so it does not re-encode the `&#038;` that `esc_url()` already emitted — byte-identical output for query-string URLs. This is a pure redundancy/idiom cleanup. Review-fix removed the outer `esc_html()` on lines 32 and 50 (the link-text `esc_html($reelUrl)` was left intact as correct for text content). Live validation confirmed `esc_url` alone neutralizes `javascript:` to empty and is the correct, sufficient href idiom; zero render-behaviour change.

## Human Decisions

**Decision 1: Code Findings — REQUEST_CHANGES ("fix all")**

The human directed to fix every finding: M1 immediately (overriding APPROVE's Phase-6 deferral), L1 (renumber citations), L2 (confirm already-flipped token; no re-flip needed), L3 (remove redundant esc_html). All code fixes routed to review-fix.

**Decision 2: Lessons — APPROVE (no changes)**

The reviewer found no new lessons and no weight adjustments to existing ones. The human approved "no changes." No lesson-index edits were required.

**Decision 3: Template Catalogue — APPROVE ALL THREE**

Three template catalogue improvements were applied inline by review-fix:

1. **`templates/documentation/standard.md` (Step 3d)** — Added a "Closing a note a prior task/review opened — flip the token in its SOURCE location" block with a 3-item checklist: grep the whole spec dir for the origin token; flip `(open…)` → `(closed: <this-task-id>, from <origin-tag>)` in place preserving tag + body verbatim, appending only a closure clause; re-sweep to confirm zero remaining `(open)`. Illustrated with rsh-5-1/L2 and docs-site phase-10→11 examples.

2. **`config/commands.json`** — Added a `no-argv` sub-key to the `wp-eval-bootstrap-globals` section and a `wp-eval-file-no-argv` summary note: `wp eval-file` does not forward trailing positional args as `$argv`; pass a mode via a per-mode file, an env var (`getenv()`), or a sentinel side-channel file — never `$argv[N]`. JSON re-validated.

3. **`templates/generator/general.md`** — Added "**`agent-browser` is the browser gate — a `wp eval-file`+curl render check does not satisfy it**" after the build-before-browser rule: when `validations` includes `browser` and `live-user-reproductions-belong-to-agent-browser-not-playwright` applies, the reality-test must run through agent-browser at the generator layer; curl+eval-file is supplementary only.

## Remediation Applied

### M1 (Medium) — CSS-rule injection via unsanitized `block-padding`

**File: `site/web/app/plugins/section-editor-kit/includes/SectionDataSanitizer.php`**

- Removed `'block-padding'` from `PASS_THROUGH_TYPES` with updated docblock explaining why it is deliberately excluded (its `start`/`end` fields are free-text CSS dimensions interpolated into a `<style>` element).
- Added `CSS_DIMENSION_PATTERN` const: `/^(0|[0-9]*\.?[0-9]+(px|rem|em|%|vh|vw))$/` — admits bare `0` (the shipped "None" preset) and non-negative dimensions with allowed length units; everything else (payloads with `;`, `}`, `calc()`, `var()`, disallowed units, negatives) is rejected.
- Added `block-padding` branch in `neutralizeLeaf()` dispatching to two new private methods:
  - `neutralizeBlockPadding($value)` — iterates the `[{breakpoint,start,end}]` entry list, validating only the `start`/`end` dimensions (the sole keys the hero templates read into the `<style>` element); every other key and a non-list value pass through untouched.
  - `sanitizeCssDimension(string)` — returns the value if it matches the whitelist, else empty string.
- An empty-string dimension renders as `padding-block: ;` (harmless/ignored CSS with no way to terminate and inject siblings).

**File: `site/web/app/plugins/section-editor-kit/tests/SectionDataSanitizerTest.php`**

Extended with three new tests:
- `test_block_padding_valid_dimensions_preserved` — real `[{breakpoint,start,end}]` shape; `48px`/`0`/`1.5rem`/`112px` survive byte-identically.
- `test_block_padding_rejects_css_rule_injection` — `48px; } body { display:none } .x {` → `''` (sibling injection blocked); legitimate `breakpoint` key untouched.
- `test_block_padding_rejects_disallowed_units_and_functions` — `calc(...)`, `-5px`, `10pt`, `var(--x)` all → `''`.

The original `test_block_padding_numeric_map_passes_through` was retained with a clarifying comment (scalar-valued map has no array entries, so validator leaves it verbatim).

### L1 (Low) — Stale line-number citations

**File: `tasks/rsh-5-1/handoffs/generator-result-1.md`**

Re-verified actual post-normalization line numbers against source via `rg -n` over the three files before editing:
- `ConfigFormHandler.php` capability check: 31 → 34
- `AdminPages::handleCreateConfig` capability check: 918 → 921
- `AdminPages::handleAction` nonce: 1094 → 1097, capability: 1098 → 1101
- `PostMeta::save` autosave gate: 41 → 44, capability check: 45 → 48

Nonce-verify lines that had not shifted (`ConfigFormHandler.php:25`, `AdminPages.php:912`, `PostMeta.php:36`) were left as-is (confirmed still accurate). Evidence table + two prose references + the method-summary line all updated. Table now matches the review report's corrected CSRF table exactly.

### L2 (Low) — Coordination-note source token

**File: `.context/praxis/specs/rest-security-hardening/project-plan.md:195`**

Confirmed already reads `COORDINATION-NOTE (closed: phase-5-review, from rsh-3-review L3): …` with origin tag + body preserved and a closure clause appended (the reviewer's disposition-(a) flip). No open token remains for this note. No action taken — the flip was already applied.

### L3 (Low) — Redundant `esc_html()` on classic showreel hrefs

**File: `site/web/app/themes/starterkit-classic/blocks/showreel.php`**

- Line 32 (reel fallback link): `href="<?= esc_html(esc_url($reelUrl)) ?>"` → `href="<?= esc_url($reelUrl) ?>"`. Link-text `esc_html($reelUrl)` was left intact.
- Line 50 (deck-file link): `href="<?= esc_html(esc_url($deckFile['url'])) ?>"` → `href="<?= esc_url($deckFile['url']) ?>"`.

WordPress `esc_html()` with `$double_encode = false` does not re-encode the `&#038;` that `esc_url()` already emitted — byte-identical output for query-string URLs (demonstrated live: both render `?a=1&#038;b=2&#038;c=3`). This is a pure redundancy/idiom cleanup with zero render-behaviour change. `esc_url()` alone neutralizes `javascript:` to empty and remains the correct, sufficient href idiom.

### Template Catalogue Edits (all three applied inline)

1. **`templates/documentation/standard.md`** — Added Step 3d guidance for "Closing a note a prior task/review opened" with a 3-item checklist for in-place token flips.
2. **`config/commands.json`** — Added `wp-eval-file-no-argv` note explaining that `wp eval-file` does not forward trailing positional args.
3. **`templates/generator/general.md`** — Clarified that `agent-browser` is the browser gate (curl+eval-file is supplementary only).

No lesson-index edits. No template files were added/renamed/removed, so `templates/composition-diagram.md` requires no update.

## Deferrals

**None.** All four findings were resolved in this phase: M1 via the durable save/sanitizer-layer fix (not deferred to Phase 6 as the reviewer originally suggested), L1/L3 via documentation/template edits, L2 via the reviewer's in-place token flip.

## Follow-on Tasks Suggested

**None.** The review-fix step's validation was complete and comprehensive. The M1 fix introduces no future follow-on work — it is the durable solution at the write boundary and covers all current and future CSS-interpolation sites by design.

## Lessons Applied

No new lessons were added to the spec. The review-fix step reaffirmed six existing lessons applied during rsh-5-1 and rsh-5-2 (`sweep-table-in-handoff`, `enumerate-then-reconcile-for-completeness-contracts`, `live-user-reproductions-belong-to-agent-browser-not-playwright`, `test-failures-never-out-of-scope`, `premium-suite-default-test`, `agent-git-discipline`), but no new ones were generated by the review process itself. The human approved "no lesson recommendations."

## Validation

**PHPUnit — both suites green** (no pre-existing failures, all +3 M1 tests passing):
- **Free suite**: 665 tests, 3296 assertions, 1 pre-existing skip, 0 failures (was 662; +3 from block-padding tests)
- **Premium suite**: 313 tests, 1647 assertions, 0 failures

**Integration (M1 sanitizer via `wp eval`)**: A malicious `sectionPadding` with `48px; } body { display:none } .x {` run through `SectionDataSanitizer::sanitize()` neutralizes the `start` field to `''`, legitimate `112px`/`48px` preserved, bad-unit `999zz` neutralized to `''`.

**Render / L3 (`wp eval`)**: `esc_url` vs `esc_html(esc_url)` confirmed byte-identical for a query-string URL; `esc_url` neutralizes `javascript:` to empty.

**Live active render surface (agent-browser, active `starterkit` theme)**: The hero `<style>` renders `padding-block: 48px 48px;` / `112px 112px` (legitimate stored values preserved unchanged by the new validator); full page (hero, showreel, testimonial, team, pricing, hiring, event, process, articles, find-us, CTA) renders cleanly — no regression.

**A5 constraint**: Intact — zero `.ts`/`.tsx` changed (`git diff --name-only` porcelain scan confirms NONE). All code changes are PHP/template/handoff/config/template-doc only.

## Coordination-note Closure Confirmation

The rsh-3-review L3 coordination note at `project-plan.md:195` ("document `sek_migrations_sweep_chunk_size` in the readme") was opened during Phase 3 review and was scheduled to close via rsh-5-1. The closure is confirmed: rsh-5-1 genuinely documented the substance in the readme (verified `sek_migrations_sweep_chunk_size=100`, `[1,200]` clamped), and the reviewer flipped the source token from `(open)` to `(closed: phase-5-review, from rsh-3-review L3)` using disposition (a). The token flip is recorded in `project-plan.md:195`. No open coordination notes remain for Phase 5.

## Assumption Validation Log

A3 ("Save-time-only sanitization (no migration of already-stored content) is acceptable for v1") was correctly left `Pending` by rsh-5-2 with a recorded rationale (template escaping is render-time pedagogy backstopped by the Phase-2 save sanitizer; not a direct test of the save-vs-migrate decision — Phase 6 synthesizes). The A3 row in `spec.md` reflects no status change — it remains `Pending` with no new validation evidence. Neither stale nor prematurely flipped. No finding. Phase 5 owns no other AVL rows for potential update.

## Diagrams

The task's diagrams array is empty. Phase 5 is CSRF confirmation + docs + template escaping (behavioural/pedagogy), not an architectural reshape — no diagram is implicated. The M1 fix changes the write boundary (save sanitizer), not any render/architectural pattern. No diagrams affected.

## Re-review Recommendation

**Yes, a re-review is recommended.** The M1 fix touches a security-relevant save/sanitizer boundary (a new field-type validation path introduced at the write layer), and the L3 fix touches a render/escaping template. The pipeline flags both code-change types for re-review. The change set is well-contained and fully test-covered (unit + integration green, live render confirmed), so a focused re-review of the `block-padding` validator + the two Low doc/template fixes should suffice. No additional investigation is needed.
