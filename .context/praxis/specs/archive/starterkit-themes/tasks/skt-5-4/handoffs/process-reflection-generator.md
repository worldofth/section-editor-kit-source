# Process Reflection — Generator, skt-5-4

## What worked well

Reading skt-5-3's **iteration-2** handoffs (not iteration-1) before writing anything paid off
directly: iteration-1 shipped `max-w-6xl`/`max-w-3xl` and omitted the asset build, both caught by
the evaluator and fixed in iteration-2. Starting from the corrected iteration meant this task's
three templates used `max-w-[<Nrem>]` arbitrary values from the first draft and ran+verified the
build proactively, instead of repeating a now-documented mistake and burning an iteration cycle to
rediscover it. This is a direct, concrete instance of `cross-category-schema-parity-via-predecessor-read`'s
"latest passing iteration, not iteration-1" sub-clause paying for itself.

The PHP-side verification chain for the `popular` switch field (SwitchField.tsx → PostMeta.php →
kitchen-sink.blade.php's own naive-truthy precedent) was the most valuable single piece of
research in this task. It would have been very easy to pattern-match `kitchen-sink.blade.php`'s
`$data['ksSwitch'] ? 'true' : 'false'` ternary and copy it, since it's the only existing precedent
for rendering a switch field in this codebase. Actually reading `SwitchField.tsx`'s `onChange`
handler (stores the *string* `'true'`/`'false'`) and then checking whether any server-side
transform casts it to a real bool before the Blade template sees it (`PostMeta.php` — no, raw JSON
string round-trips verbatim) surfaced that the existing precedent is itself fragile, and a correct
implementation needs a strict equality check, not a truthy check. This is exactly the shape the
`sweep-table-in-handoff` lesson is designed to catch, but it required going one level deeper than
"read the React field component" — it also required confirming the *absence* of a save-time
transform, which is a negative-result check that's easy to skip.

## What was harder than expected

Determining what data a Blade block template's scope actually has access to (only `$data` and
`$sekAttr`, confirmed via `SectionRenderService::callView`) was necessary to resolve a design
question that isn't obviously a "shape" question: how do you render an option's *label* text
(e.g. "3-month care") when the template only has the option's stored *value*
(`"care-3-month"`)? The vocabulary doc and field-type legend both describe stored *shapes*, not
this label/value asymmetry. Once confirmed that field config is genuinely unavailable at render
time, the hardcoded-lookup-with-generic-fallback pattern followed naturally, but it took an
explicit grep through `SectionRenderService.php`'s render pipeline to be sure this wasn't solvable
some other way (e.g. a `sek_field_options()` helper that just didn't get grepped for yet). This
matters for any future section with option-heavy fields: it's a recurring cost, not a one-off, and
is flagged in this task's Coordination Notes as an extraction candidate if it recurs again.

## A near-miss

An early command-line mistake (`rg -rln <pattern>` — intending `-l` "files only" + `-n` "line
numbers," but `-r` is ripgrep's `--replace` flag and consumed the next characters as its
replacement argument) silently substituted the search pattern with `ln` in several early
exploratory greps against `PostMeta.php` and `kitchen-sink.blade.php`. This produced startlingly
plausible-looking-but-wrong output (`_sek_data` appeared to have been renamed to `ln` everywhere)
that could have been reported as a real finding if not cross-checked against a direct `Read` of
the same files. Caught only because the direct file reads (already done earlier for other reasons)
contradicted the grep output. Worth flagging generally: `rg -rln` and any other flag combination
starting with `-r` should be treated as suspect and cross-verified, since ripgrep's `-r` silently
consumes an argument rather than erroring on a bad combination.

## Confidence in the deliverable

High. All three templates compile cleanly (lint-config, YAML parse, Blade balance, Vite build with
compiled-CSS grep confirmation), the sweep table's five rows are each grounded in a direct read of
the relevant React field component (plus, for `popular`, the PHP save path), and the two riskiest
decisions in the cluster (`children` values-nesting, switch string-vs-bool) both have verbatim
evidence in the handoff. The one area with residual uncertainty is purely visual/layout fidelity
(exact spacing, exact color application) since no live browser render was performed in this
task's scope — that's explicitly the evaluator's job next.
