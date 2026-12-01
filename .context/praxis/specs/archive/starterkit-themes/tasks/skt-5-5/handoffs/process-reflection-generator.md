# Process Reflection — Generator, skt-5-5

## What went smoothly

By this point in Phase 5 (fifth generator dispatch touching `resources/views/blocks/`), the
commented-template convention and the theme-wide infrastructure it depends on (`--sek-*` tokens,
Bitter/Manrope fonts, the `sek_text()`/`sek_image()`/`icon()` helpers) are fully settled and
required zero rediscovery. Reading skt-5-2's and skt-5-4's handoffs at runtime up front (per
`handoff-runtime-read`) meant the `max-w-[<Nrem>]` arbitrary-value trap and the
standalone-section-supplies-its-own-band pattern were known before writing a single line of
`event.blade.php`, rather than being discovered the hard way in a later iteration. Precedent
compounding is working as intended across this phase's sequence.

## Where the sweep discipline earned its keep

`related-articles` is the field-type-density outlier of the whole twelve-section vocabulary: it is
the only block in Phase 5 combining all four "inferred from source, not in kitchen-sink" relational
types (`post-object`, `taxonomy`, `user`, `menu`) in one section, and it nests one of them
(`post-object`) inside a `repeater`. Reading the five relevant `.tsx` field components directly
(rather than trusting the vocabulary doc's legend, which is itself sourced from those same
components) surfaced one nuance the legend doesn't spell out: `MenuData`'s shape has no `url` key,
which is what drove Deviation #2 (the "More reading" link uses `href="#"`, not a synthesized
`?menu=slug` URL). A pattern-match against `post-object`'s `link`-like "has a url, use it" shape
would have produced a plausible-looking but fabricated destination with no backing helper — the
kind of thing that reads fine in a code review and only fails when someone actually clicks it.

The `TaggedTabsValue`'s `__kind: 'tabs'` runtime discriminator (found while reading
`src/types/index.ts` alongside `TabsField.tsx` for the `detailTabs` sweep-table row) was a genuine
surprise — the vocabulary doc's legend doesn't mention it. It turned out to be inert for this
specific template (no iteration over `detailTabs`'s own keys), but it's exactly the kind of thing
that would silently break a future section if a static `tabs` render is later changed to a dynamic
one (e.g. real tab-switching via `@foreach($detailTabs as $handle => $tab)` without filtering
`__kind`). Flagged forward in the handoff's coordination notes rather than fixed pre-emptively,
since no remaining Phase 5/6 section actually needs `tabs` iteration.

## A small self-correction worth naming

The first compiled-CSS validation pass for `bg-[var(--sek-color-surface-variant)]` and
`border-[var(--sek-color-outline)]` came back with zero matches, which momentarily looked like a
build regression. Rather than either (a) assuming the build was fine and skipping the check, or
(b) reporting a false "missing class" finding, re-deriving from a known-present token name
(`sek-color-surface-variant`) narrowed it to a selector-escaping artifact in the minified CSS
(Lightning CSS backslash-escapes brackets/parens in class selectors: `.bg-\[var\(...\)\]`) rather
than a real compile gap — confirmed by finding the literal escaped selector and the correct
`background-color:var(...)` declaration a few lines later. Small, but it's the shape
`test-failures-never-out-of-scope` asks for: an unexplained red/empty result gets chased to a
verified explanation, not passed through.

## Nothing to flag as a process gap

No iteration was burned; no static-context briefing inaccuracy surfaced (unlike some earlier
phases' `static-context-briefing-inaccuracy-as-iter-1-signal` cases) — the task prompt's framing of
the sweep-table requirements, the date/time-formatting-is-a-theme-choice gotcha, and the
static-FAQ-tab gotcha all matched what the source components and pinned designs actually showed.
The one open question the prompt left genuinely open (how to reconcile `Event.astro`'s
inner-content shape with a standalone Blade section) had a direct, already-precedented answer in
skt-5-4's `job-listing` deviation, so it resolved in one read rather than requiring a fresh
decision.
