# Process Reflection — Generator (skt-6-3)

## What went smoothly

Reading skt-6-2's iter-2 handoff (`generator-result-2.md`) before starting anything paid off
directly: it named three traps in advance — (1) the `public/css/app.css` rebuild is a mandatory
part of *each* section-authoring task in this build-optional theme, not a one-time scaffold step;
(2) the `_sek_data` section-instance envelope needs `id`/`handle`/`templatePath`/`values` per
entry, not just `handle`/`values`; (3) the JSON must be passed to `wp post meta update` as a plain
string, never `--format=json` (which PHP-serializes and breaks `json_decode`). All three were
avoided on the first attempt here — no iter-1 → iter-2 cycle was needed, unlike skt-6-2's own
first pass.

Having the three Sage Blade twins (`testimonial.blade.php`, `team.blade.php`, `pricing.blade.php`)
fully read up front, plus the four React field components (`RangeField.tsx`, `ChildrenField.tsx`
via the `Section` type, `RepeaterField.tsx`, `SwitchField.tsx`), made the dialect translation
mechanical rather than exploratory — there was no point where a field's stored shape needed to be
re-derived or guessed mid-authoring.

## What was mildly awkward

The class-coverage verification script (Python, re-run twice) needed a second iteration: the first
pass naively split `class="..."` attribute values on whitespace without first stripping PHP tags,
which shattered PHP ternary expressions like `esc_html($isPopular ? 'rounded-[4px] p-7' : '')`
into garbage pseudo-tokens (`'rounded-[4px]`, `p-7'`, etc.) that were then (correctly) reported
"missing" from the CSS — a false-positive signal that needed a moment to diagnose before
re-writing the extraction to strip `<?php ... ?>`/`<?= ... ?>` blocks first. Once stripped, 0 of 61
literal tokens were missing; a follow-up spot-check separately confirmed the PHP-string-literal
tokens (Tailwind's raw-text scanner picks up class names embedded in PHP string literals, not just
literal HTML `class="..."` attribute text) were also present. Worth noting for the next classic-
theme task: any coverage-verification script must account for Tailwind's scanner being
text-based, not HTML-aware — string-literal class names inside ternaries/lookups are real content
targets, not false negatives to ignore.

## Nothing else notable

No stored-shape surprises, no icon reconciliation, no plugin bug. The task closed clean on the
first pass.
