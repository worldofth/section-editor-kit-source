# Generator Result — skt-5-5 (iteration 2)

## What was implemented

Fixed the one BLOCKING bug the evaluator found in iteration 1: `event.blade.php`'s empty/unparsable-date
fallback for the date-tile (month/day spans) used a **single-quoted** PHP string literal
`'\xe2\x80\x94'`, intending it as the em dash. PHP only interprets `\xHH` hex-byte escapes inside
double-quoted strings (or heredoc) — inside single quotes it is twelve literal characters
(`\`, `x`, `e`, `2`, `\`, `x`, `8`, `0`, `\`, `x`, `9`, `4`). The evaluator reproduced this live: with
every Event date/time field blank, the date tile rendered the literal text `\xe2\x80\x94` in both
spans instead of an em dash.

## Files changed

- `site/web/app/themes/fieldwork/resources/views/blocks/event.blade.php` — lines 74-75 only. Replaced
  the single-quoted escape-sequence literal `'\xe2\x80\x94'` (both occurrences — `$eventMonth`'s and
  `$eventDay`'s empty-fallback ternaries) with the literal em-dash character `'—'`, i.e. a single-quoted
  PHP string containing the raw 3-byte UTF-8 em dash, not an escape sequence. This matches how the same
  file's `eventRun` formatter already embeds a literal UTF-8 en dash character directly inside a
  single-quoted `sprintf` format string three lines below (`'Runs %s–%s %s'`, line 61) — the fix makes
  the date-tile fallback consistent with the file's own existing convention for emitting dash glyphs,
  rather than introducing a third method (double-quoting or an HTML entity).

No other lines in `event.blade.php` were touched, and no other file was touched. `faq.blade.php` and
`related-articles.blade.php` are unchanged from iteration 1.

## Verification

1. **Source-level byte check** — read the file back as raw bytes (Python) and confirmed:
   - Lines 74-75 now contain the actual 3-byte UTF-8 em-dash sequence (`\xe2\x80\x94` as *bytes*, not as
     the six-character escape-sequence text) inside the single-quoted string.
   - Zero remaining occurrences of the literal backslash-escape text (`\xe2` as characters) anywhere in
     the file.
   - `file` reports the file as `Unicode text, UTF-8 text`, so the byte sequence is valid UTF-8 in the
     file's actual encoding (not, say, accidentally double-encoded or in a different codepage) — this
     matters because a single-quoted PHP string is emitted byte-for-byte verbatim with no
     escape-processing needed for it to render correctly; the only requirement is that the source file's
     bytes at that position already *are* the correct 3-byte em-dash sequence, which is now confirmed
     true.
2. **`npm run build`** (Vite, `site/web/app/themes/fieldwork/`) — succeeded: `✓ built in 285ms`, same
   output manifest/asset filenames as iteration 1 (`app-CsEEL2Oj.css` etc. — expected, since Tailwind's
   compiled CSS is class-name-driven and this fix touches only a PHP string literal, no Tailwind class).
   Same two pre-existing cosmetic Lightning CSS `@media (width >= 100%)` warnings already documented by
   skt-5-3/skt-5-4/iteration-1; unrelated to this fix.
3. **No PHP interpreter available in this environment** (`php -l` unrunnable — `php` not on PATH), so no
   local Blade/PHP lint was possible. Reasoning about the compiled/rendered output instead: a
   single-quoted PHP string's only two special sequences are `\\` and `\'`; every other byte, including
   a raw multi-byte UTF-8 character, passes through unchanged to output. Since the source bytes at that
   position are now the correct UTF-8 em dash (confirmed in step 1), PHP's string literal evaluation adds
   no risk of misrendering — this is not "PHP will process an escape" (there is no escape left to
   process) but "PHP will emit the literal bytes verbatim," which is the correct/safe case. Live
   confirmation of the actual browser render (Docker WP + `wp eval`/editor preview) is the evaluator's
   job per this task's boundary, same division of labor as iteration 1.
4. **`git status`** — confirmed only `event.blade.php` shows as changed among the theme's tracked/staged
   working tree (the three section pairs remain untracked new files from iteration 1, no unrelated files
   touched).

## Non-blocking nit — not applied

The evaluator's second finding (sweep-table wording: an unpicked repeater row's `post` cell is really the
empty string `""` on the wire for a genuinely-untouched field, not `null`) was explicitly marked
non-blocking/optional polish. Per the fix instructions ("Do NOT re-introduce the other prior findings... "
and the narrow scope of "After fixing [the blocking bug], run `npm run build`..."), I left
`related-articles.blade.php` and its sweep-table documentation exactly as iteration 1 shipped them —
functionally correct as the evaluator confirmed (`is_array()` guard already handles the `""` case
correctly), and out of scope for this narrowly-targeted fix pass. If a future task touches that file
again, the sweep table's `{post: {...}|null}` framing should be tightened to note the real tri-state
(`{id,title,type,url}` populated | `""` untouched | `null` explicitly cleared).

## Deviations

None. This iteration made exactly the one targeted fix the evaluator specified, using the evaluator's
own suggested approach (literal `—` character, chosen over `&mdash;` or double-quoting for consistency
with the file's existing `eventRun` dash convention, which the evaluator's suggestion explicitly named as
the most-consistent option). `hero.blade.php`, the Sage theme, and the plugin were not touched. No other
prior findings (wysiwyg-in-`<div>`, arbitrary max-width convention, switch/relational-field handling)
were altered — spot-checked `faq.blade.php` line 34 (still `<div>`, not `<p>`, for the wysiwyg body) and
confirmed via `git status`/`git diff` that no file other than `event.blade.php` changed in this
iteration.

## Lessons applied

- **`test-failures-never-out-of-scope`** (project-level, weight 5) — treated the evaluator's blocking
  finding as a real bug to fix immediately, not a pass-through; re-ran the build and did an independent
  byte-level verification rather than assuming the string-literal edit was correct by inspection alone.
- **`sweep-table-in-handoff`** (weight 3, prescribed) — the non-blocking nit is a sweep-table accuracy
  note; left untouched per the explicit non-blocking framing and the narrow scope of this fix pass, and
  recorded here (rather than silently dropped) so a future touch of `related-articles.blade.php` has the
  correction available.
