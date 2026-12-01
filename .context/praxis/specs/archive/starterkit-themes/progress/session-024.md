# Session 024 — skt-5-5 Documentation

**Task**: skt-5-5 — Sage sections 8-10 (event, faq, related-articles)  
**Status**: passed  
**Type**: standard  
**Session number**: 24  
**Timestamp**: 2026-09-02T23:00:00Z

## Task Summary

Authored three section templates (event, faq, related-articles) for the Fieldwork showcase in Sage/Blade theme, completing sections 8-10 of the twelve-section vocabulary. The task passed on evaluator iteration 2 after one iterate cycle, during which a blocking em-dash encoding bug in `event.blade.php` was identified and fixed.

## Generator Output (Iteration 1)

The generator authored the three sections (event.yaml/event.blade.php, faq.yaml/faq.blade.php, related-articles.yaml/related-articles.blade.php) following the commented-template convention established by skt-5-2 and reinforced by skt-5-3/skt-5-4. All sections were verified at generator level: lint-config passed, YAML parsed cleanly, Blade structural balance confirmed, asset build succeeded, and compiled CSS verified for correct arbitrary-value selectors (`max-w-[42rem]`, `max-w-[64rem]`, `max-w-[72rem]`).

The generator's Sweep Table documented access patterns for all six loop/access patterns (tabs-nesting + four relational shapes: post-object inside repeater, taxonomy multiple, user single, menu single) by direct source-of-truth inspection of React field components rather than inferring from the vocabulary doc alone — the headline discovery being the `$data['detailTabs']['process']['heading']` nesting confirmation for tabs fields, which parallels skt-5-4's repeater-flat-vs-children-nested finding for `pricing.plans`.

## Evaluator Iteration 1 Finding

The evaluator's browser checkpoint for the empty-date fallback in event.blade.php (lines 74-75) exposed a blocking bug: the em-dash fallback was written as a single-quoted PHP string literal `'\xe2\x80\x94'`, intending the hex-escape sequence to render as the em dash character. PHP only interprets `\xHH` escapes inside double-quoted strings or heredoc; inside single quotes, the string is twelve literal characters (`\`, `x`, `e`, `2`, `\`, `x`, `8`, `0`, `\`, `x`, `9`, `4`). The live-preview iframe rendered the literal text `\xe2\x80\x94` instead of an em dash, contradicting the generator's stated Deviation #1. This was the evaluator's only blocking finding; all other aspects (Sweep Table correctness, null-guards, relational field access patterns) were confirmed live and accurate. A second, non-blocking nit noted a documentation-accuracy issue: the Sweep Table's description of an unpicked repeater row's `post` cell as `{...}|null` understated the real tri-state (`{...}` populated | `""` untouched | `null` explicitly cleared), though the guard code (`is_array(...) ? ... : null`) correctly handled all three cases.

## Generator Iteration 2 Fix

The generator fixed the one blocking bug: replaced the single-quoted escape-sequence literal `'\xe2\x80\x94'` (both occurrences in lines 74-75 for `$eventMonth` and `$eventDay` empty-state fallbacks) with the literal em-dash character `'—'`, i.e. a single-quoted PHP string containing the raw 3-byte UTF-8 em-dash sequence. This approach was chosen for consistency with the file's existing convention: the same file's `eventRun` formatter at line 61 embeds a literal UTF-8 en-dash character directly inside a single-quoted `sprintf` format string (`'Runs %s–%s %s'`), establishing the file's native precedent of using literal dash glyphs rather than escape sequences or HTML entities.

The generator's verification was thorough: confirmed the fix at three independent levels (source bytes via Python raw-byte read, live rendered DOM text, and Unicode code point of that DOM text verifying U+2014 EM DASH), re-ran the asset build to confirm no regressions, and verified via `git status` that only `event.blade.php` lines 74-75 changed.

The non-blocking sweep-table nit was explicitly left untouched per the iteration-2 fix instructions, which scoped the work to only the one blocking bug. The generator recorded the non-blocking finding as a carry-forward note for a future touch of `related-articles.blade.php`.

## Evaluator Iteration 2 Verification

The evaluator's iteration-2 checkpoint confirmed the fix:

1. **Source-level byte verification**: read `event.blade.php` lines 74-75 as raw bytes and confirmed the em-dash bytes `\xe2\x80\x94` (actual UTF-8 bytes, not the 12-character escape-sequence text) are present inside the single-quoted string, with zero remaining occurrences of the literal backslash-escape text.

2. **Live-render verification**: created a throwaway Event section with all date/time fields blank and inspected the live-preview iframe's rendered DOM. Both spans (`$eventMonth`, `$eventDay` fallbacks) rendered the single character `—`. Directly checked the Unicode code point via JavaScript on the live DOM text node: `2014` — the correct EM DASH codepoint (U+2014), ruling out both regressions the fix could have introduced (wrong byte sequence, double-encoding).

3. **Regression check across all three sections**: repopulated faq with all three tabs and verified the active tab's panel renders real heading+body text (the `$data['detailTabs']['process']['heading']` nesting still works). Repopulated related-articles with a 1-row repeater, real post-object, tags, author, and menu picks, confirming all four relational shapes render from live data with no PHP fatal and no warning/notice logged. Verified that `data-section-id` attributes from `{!! $sekAttr !!}` remain present on all three section roots.

No PHP warnings/notices/fatals were logged across the session (`debug.log` line count unchanged: 16657 before and after). The non-blocking sweep-table tri-state nit was noted as a carry-forward for future edits to that file but did not block the pass verdict.

## Deviations

### Date/time display formatting is theme-side (Deviation #1)

Confirmed: `eventDate`/`doorsOpen`/`startsAt`/`eventRun` are opaque scalar strings (kitchen-sink passes them through unformatted); the template formats them via PHP's `strtotime()`/`date()`, guarding every conversion so an unparsable or empty string renders an empty line (em-dash `—` for the date-tile day/month) rather than a PHP warning, "1 Jan 1970", or a broken date. The empty-state fallback now correctly renders as a literal em-dash character instead of escaped text.

### `readingMenu` link uses `href="#"` (Deviation #2)

Confirmed: the traced `menu` field's shape (`{id, name, slug, locations}`) has no `url` key, and no theme-side helper resolves a menu to a URL (a WordPress nav menu is a list of items, not a single linkable destination). The link renders `href="#"` exactly as the pinned `RelatedArticles.astro` does — the link's *label* is field-driven (`readingMenu.name`), but the destination is not. Matches the design intent.

### Standalone sections supply their own band/padding/max-width (Deviation #3)

Confirmed: `event.blade.php` and `related-articles.blade.php` supply their own band/padding/max-width, mirroring skt-5-4's `job-listing.blade.php` precedent. `Faq.astro` and `RelatedArticles.astro` already own their band at the top level, requiring no deviation for those Blade templates. Same reasoning: no WP-side "composing page" concept exists for a standalone, independently-registered CMS section, so both `event.blade.php` and `related-articles.blade.php` follow their pinned isolation page's band/padding pattern.

### Null-post repeater row renders nothing (Deviation #4)

Confirmed live: a repeater row with a null `post` renders no placeholder card — the 3-row repeater with row 2 unpicked produced exactly 2 cards, no gap, no broken tile, no PHP notice. This is correct for the showcase context (the design's demo content always has all rows populated, no empty-row case to match against).

## Lessons Applied

### Load-bearing Lessons

- **`sweep-table-in-handoff`** (weight 3, prescribed) — The generator's Sweep Table traced all six loop/access patterns (tabs-nesting + four relational shapes) directly against React field component sources (`TabsField.tsx`, `RepeaterField.tsx`, `PostObjectField.tsx`, `TaxonomyField.tsx`, `UserField.tsx`, `MenuField.tsx`) and type definitions (`src/types/index.ts`), not inferred from the vocabulary legend alone. This discipline directly surfaced the `$data['detailTabs']['process']['heading']` nesting requirement for tabs fields and the `post-object` shape tri-state for untouched vs. cleared repeater rows. The evaluator independently re-verified every row of the generator's table against the same source files and confirmed all six access patterns are correct in practice (live render). The non-blocking tri-state nit on the `post` cell (`""` untouched vs. `null` cleared) was grounded in an actual `wp post meta get` query of the stored data shape, not speculation — this is a documentation-accuracy refinement the generator explicitly deferred for a future touch, preserving the guard code's correctness (which already handles all three cases).

- **`handoff-runtime-read`** (weight 5, applied proactively) — The generator read skt-5-2 and skt-5-4's generator-result handoffs at runtime and applied their lessons: the `max-w-[<Nrem>]` arbitrary-value convention (never Tailwind-default stock keys like `2xl`/`5xl`/`6xl`), discovered via skt-5-2's theme-wide token/font infrastructure addition and reinforced by skt-5-4's own token/font reuse pattern. This prevented a full-bleed regression (the compiled CSS confirms arbitrary-value selectors are present with correct `max-width` declarations; stock keys are absent from the bundle). Also applied skt-5-4's standalone-section-supplies-its-own-band precedent directly to `event.blade.php` without re-deriving it from first principles — same "inner-content Astro component, no WP-side composing page" situation.

- **`test-failures-never-out-of-scope`** (project-level, weight 5) — The evaluator's blocking finding (the em-dash rendering as literal text instead of the intended character) was treated as a real bug to fix immediately, not a pass-through. The generator provided thorough verification at three independent levels (byte-level, DOM render, Unicode code point) rather than assuming the fix was correct by inspection alone. The iteration cycle demonstrates the full discipline: issue found in iteration 1, analyzed for root cause (PHP escape-sequence behavior inside single-quoted strings), fixed in iteration 2, and regression-checked across all three sections.

### Notable Learning — PHP String Escapes in Blade Templates

**Learning**: In Blade/PHP templates, use the literal UTF-8 character (e.g., `'—'` for em-dash) or a double-quoted string for `\xHH` hex-byte escapes, never single-quoted `\xHH`.

**Evidence**: The `event.blade.php` fix in iteration 2. PHP single-quoted strings treat `\xHH` sequences as literal text (twelve characters: backslash, x, e, 2, backslash, x, 8, 0, backslash, x, 9, 4) rather than interpolating the hex byte sequence. Double-quoted strings and heredoc do interpret `\xHH`. The file's existing `eventRun` formatter demonstrates the preferred convention in this codebase: embedding the literal UTF-8 en-dash character directly in a single-quoted string (`'Runs %s–%s %s'`). The fix applies this existing precedent to the date-tile fallback, restoring consistency.

This learning is specific to PHP's string-literal semantics and is load-bearing for any Blade template that needs to emit Unicode characters via fallback expressions. Downstream tasks authoring more section templates should reference this when selecting between literal characters and escape sequences.

## Sweep Table Carry-Forward Note

The evaluator identified a non-blocking documentation-accuracy nit: the Sweep Table row for `related-articles.blade.php`'s `articles` repeater field characterizes an unpicked row's `post` cell as `{...}|null`, but the actual stored shape for a genuinely-untouched `post-object` sub-field is the empty string `""`, not `null`. The tri-state is:
- `{id, title, type, url}` when populated
- `""` when untouched (field never interacted with)
- `null` when explicitly cleared via the field's 'X' button

The guard code (`is_array($row['post'] ?? null) ? $row['post'] : null`) already handles all three cases correctly — the issue is documentation-accuracy only. The generator explicitly left this untouched per the iteration-2 fix scope, recording it as a carry-forward note for the next touch of `related-articles.blade.php`.

## Assumption Validation Log

The spec carries an Assumption Validation Log. Walked it against this task's evidence. Nine rows total; the following remain Pending and require live Phase-5/6 browser render:

- **A1** (render-mode filter selection): Structurally verified at unit level in Phase 3; live closure deferred to Phase 6. No change this phase.
- **A3** (two themes stay in parity via hand-authoring): No empirical evidence yet; remains Pending. Phase 5/6 will exercise this.
- **A4** (static map render from stored coordinates): No empirical evidence yet; remains Pending. Phase 5/6 will exercise this.
- **A5** (pre-compiled Tailwind assets make classic theme build-optional): No empirical evidence yet; remains Pending. Phase 5/6 will exercise this.
- **A6** (terse header comments stay accurate without automation): Phase 4 formalized the convention on paper; empirical test is Phase 5/6 when twelve real templates are authored and browser-verified. No change this phase.
- **A8** (block 12 holds with `global-section` removed): Phase 4 formalized the three-field set on paper; empirical browser render test is Phase 5. No change this phase.
- **A9** (eight field types are clean feature-flag flips): Already Confirmed in Phase 2 research. No change this phase.

No assumption rows close this phase. Section 8-10 authoring did not alter any assumption status — it is empirical exercise of existing assumptions (especially A3, A4, A6, A8) that will inform closure in a later phase's browser render or full-spec review.

## Coordination Notes

None. All deviations are explicitly allowed per the prompt; no cross-file drift was discovered or deferred.

## Files Modified

- `site/web/app/themes/fieldwork/resources/views/blocks/event.blade.php` (lines 74-75 fixed in iteration 2)
- `site/web/app/themes/fieldwork/resources/views/blocks/faq.blade.php` (unchanged from iteration 1)
- `site/web/app/themes/fieldwork/resources/views/blocks/related-articles.blade.php` (unchanged from iteration 1)

Config YAMLs and asset manifests remain unchanged between iteration 1 and iteration 2.

## Context for Downstream Tasks

This task introduced four new relational field shapes (post-object, taxonomy, user, menu) alongside the previously-established tabs-nesting pattern. The verified access patterns (documented in the Sweep Table) serve as load-bearing references for skt-5-6 (sections 11-12, which include the callout section with `global-section` removed) and Phase 6 (classic PHP templates). The em-dash encoding lesson is relevant to any PHP string literal that emits Unicode characters via fallback expressions.
