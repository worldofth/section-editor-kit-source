# Evaluator Result: skt-5-5

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  lint-config: passed
  browser: failed
  overall: failed

Validations per `tasks/index.yaml` for skt-5-5: `[lint-config, browser]`. No `typecheck`/`lint`/`test`/`build` in scope for this task.

## lint-config detail

`npm run lint:config` only reaches the sage theme tree by default (confirmed — it ran against
`site/web/app/themes/sage/resources/views/blocks` and `.../sage/config/post-types`, 11 + 3 files,
none of them the new fieldwork sections). Per the prompt's fallback, ran the underlying script
directly against the new theme tree:

```
node scripts/lint-config.js site/web/app/themes/fieldwork/resources/views/blocks
✓ event.yaml
✓ faq.yaml
✓ feature-highlights.yaml
✓ hero.yaml
✓ job-listing.yaml
✓ pricing.yaml
✓ related-articles.yaml
✓ showreel.yaml
✓ team.yaml
✓ testimonial.yaml

10 files checked, 10 passed, 0 failed
```

10/10 pass, including the three new YAMLs. Matches the generator's own reported count exactly.
Structurally hand-checked all three against `cta-1.yaml` (label/handle/templatePath/category/icon
+ fields with label/handle/type/description) — consistent.

## Pre-browser build + compiled-CSS verification (process-reminder items)

- `npm run build` (Vite, `site/web/app/themes/fieldwork/`) — succeeded, `✓ built in 283ms`. Same two
  pre-existing cosmetic Lightning CSS `@media (width >= 100%)` warnings skt-5-3/skt-5-4 already
  documented; unrelated to this task.
- Compiled-CSS grep (`public/build/assets/app-CsEEL2Oj.css`) confirmed present:
  - `.max-w-\[42rem\]{max-width:42rem}` (event) — 1 match
  - `.max-w-\[64rem\]{max-width:64rem}` (faq) — 1 match
  - `.max-w-\[72rem\]{max-width:72rem}` (related-articles) — 1 match
  - Zero occurrences of stock `max-w-2xl`/`max-w-5xl`/`max-w-6xl` selectors anywhere in the bundle
- MaxWidth constraints also confirmed **engaged in the live render** (not full-bleed) — see
  screenshots 03/04/05 below; event's `42rem` tan band is visibly narrower than faq's `64rem`
  cream band and related-articles' `72rem` band.

# Browser Checkpoints

Docker free site brought up (`make up SITE=free`), site reachable (`make isAccessible SITE=free` →
HTTP 200). Login via `admin`/`admin` succeeded on the first attempt (no password-reset needed this
session). `fieldwork` theme activated for the test (was inactive; `sage` was active), then restored
to `sage` at cleanup.

All three sections added via the free editor's "Add a section" picker on a throwaway draft page
(post 142, deleted at cleanup), populated with demo content: event (title, calendar date, doors-open
datetime, starts-at time, a same-month date-range), faq (all three tabs' heading+wysiwyg body filled
via the TinyMCE API — `tinymce.get(id).setContent(...)` + `fire('change')`/`fire('blur')` to sync the
React-controlled field, since `agent-browser type` into the TinyMCE iframe did not register), and
related-articles (eyebrow/heading, a 3-row `articles` repeater with row 2 deliberately left unpicked
to exercise the null-guard, two `tags`, one `author`, one `readingMenu`).

- description: "Event — populate title/eventDate/doorsOpen/startsAt/eventRun with a same-month range, verify date-tile + doors/starts line + run-line + CTA render, `max-w-[42rem]` band engaged"
  status: passed
  screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-5-5/handoffs/screenshots/03-preview-full.png"

- description: "FAQ — populate all three tabs, verify the active tab's panel renders real heading+body text (not blank — the `$data['detailTabs']['process']['heading']` nesting works), rail shows all three headings with only Process visually active"
  status: passed
  screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-5-5/handoffs/screenshots/04-preview-faq-scroll.png"

- description: "Related Articles — 3-row `articles` repeater with row 2's `post` left unpicked, verify only 2 teaser cards render (no blank/broken card for the null row, no PHP fatal), author byline, 2 tags, and the `readingMenu`-sourced 'More reading' link all render from real relational data"
  status: passed
  screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-5-5/handoffs/screenshots/05-preview-related-articles.png"

- description: "`data-section-id` from `{!! $sekAttr !!}` on each section root — confirmed present (3 distinct UUIDs matching the stored section ids) inside the in-editor live-preview iframe's DOM (`document.querySelector('iframe').contentDocument`)"
  status: passed
  screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-5-5/handoffs/screenshots/06-editor-live-preview.png"

- description: "Event date-tile empty/unparsable-date fallback — added a second Event section with every date/time field left blank, checked the live-preview iframe's rendered markup for the day/month tile's fallback glyph"
  status: failed
  screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-5-5/handoffs/screenshots/07-event-empty-state-emdash-bug.png"
  expected: "An em dash (—) in the day/month tile, per the generator's own Deviation #1 ('an unparsable/empty string renders an empty line... em-dash — for the date-tile day/month... rather than a PHP warning')"
  observed: "Literal text `\\xe2\\x80\\x94` (the six characters backslash-x-e-2-backslash-x-8-0-backslash-x-9-4) rendered in both the month and day spans — confirmed via `iframe.contentDocument` DOM inspection and visually in the screenshot"

No PHP warnings/notices/fatals were logged for any of this session's requests — `web/app/debug.log`
inside the container was unchanged (last entry pre-dates this session; `WP_DEBUG_LOG` is on) across
all three populated-data checks and the null-guard/empty-repeater-row check. `is_array(...) ? ... :
null` guards on `post`/`author`/`readingMenu` are correct in practice — no fatal, no notice — despite
one shape imprecision noted below.

No round-trip save was performed through the shipped section YAMLs (test content authored directly
in a throwaway draft page, deleted at cleanup — `wp post delete 142 --force`).

# Errors

- check: browser
  command: "Manual field population + live-preview iframe inspection, event.blade.php lines 74–75"
  exit_code: n/a
  baseline: false
  output: |
    site/web/app/themes/fieldwork/resources/views/blocks/event.blade.php:74:
        <span class="text-[length:var(--sek-font-size-xs)] text-[color:var(--sek-color-on-surface-variant)]">{{ $eventMonth !== '' ? $eventMonth : '\xe2\x80\x94' }}</span>
    site/web/app/themes/fieldwork/resources/views/blocks/event.blade.php:75:
        <span class="font-[family-name:var(--sek-font-family-display)] text-[length:var(--sek-font-size-2xl)] font-semibold">{{ $eventDay !== '' ? $eventDay : '\xe2\x80\x94' }}</span>

    Rendered DOM (live-preview iframe, all four event date/time fields empty):
        <span class="...">\xe2\x80\x94</span>
        <span class="...">\xe2\x80\x94</span>

    Root cause: PHP single-quoted strings do not interpret `\xHH` hex-byte escapes — that
    interpolation only happens inside double-quoted strings (or heredoc). `'\xe2\x80\x94'` is a
    12-character literal (backslash, x, e, 2, backslash, x, 8, 0, backslash, x, 9, 4), not the
    3-byte UTF-8 em dash it was meant to produce. This is confirmed PHP behavior, not an
    environment quirk — reproduced live in the browser via a throwaway Event section with every
    date/time field left blank.

# Qualitative Feedback

- issue: "Empty/unparsable-date fallback glyph in `event.blade.php` (lines 74–75) renders as literal text `\\xe2\\x80\\x94`, not an em dash"
  why: "Directly contradicts the generator's own stated behavior (Deviation #1: 'an unparsable or empty string renders an empty line... em-dash — for the date-tile day/month... rather than a PHP warning, \"1 Jan 1970\", or a broken date'). The PHP-warning avoidance half of that claim is true (confirmed via `debug.log` — zero new entries), but the em-dash half is false as shipped. This is a real, easily-reachable state: any Event section published before its date fields are filled in, or with an unparsable stored date, shows garbled placeholder text instead of a clean fallback — visibly broken in a way a site visitor or editor would notice immediately."
  suggestion: "Either double-quote the string (`\"\\xe2\\x80\\x94\"`, which does interpret `\\xHH` escapes) or — more consistent with this same file's own `eventRun` formatting three lines below, which embeds a literal UTF-8 en dash character directly in a single-quoted `sprintf` format string (`'Runs %s–%s %s'`) rather than an escape sequence — replace both occurrences with the literal `—` character (or the `&mdash;` HTML entity, which is unambiguous regardless of file encoding)."
  files: ["site/web/app/themes/fieldwork/resources/views/blocks/event.blade.php"]

- issue: "Sweep-table row for `related-articles.blade.php`'s `articles` repeater characterizes an unpicked row's `post` cell as `{...}|null`, but the actual stored shape for a genuinely-untouched `post-object` sub-field inside a repeater row is the empty string `\"\"`, not `null` and not an object"
  why: "Verified live: `wp post meta get 142 _sek_data` on a row where the post-object field was never interacted with showed `\"post\":\"\"`, not `\"post\":null`. This doesn't cause a functional problem — `is_array($row['post'] ?? null) ? $row['post'] : null` correctly treats the empty string as falsy-for-array-purposes and falls through to the `null`/`@if($post)` guard exactly as intended — but the sweep table's documented shape (`{post: {id,title,type,url}|null}`) is not quite what's on the wire, and a future reader trusting the table's `|null` framing literally (e.g. writing `$row['post'] === null` instead of an `is_array` check) would get it wrong."
  suggestion: "Non-blocking; optional polish. If touched again, the sweep table / header comment could note the real tri-state (`{id,title,type,url}` populated | `\"\"` untouched | `null` explicitly cleared via the field's 'X' button) rather than the binary `|null` framing — the guard code is already correct for all three cases, this is a documentation-accuracy nit only."
  files: ["site/web/app/themes/fieldwork/resources/views/blocks/related-articles.blade.php"]

**Everything else reviewed and confirmed correct:**

**Stored-shape parity (sweep table cross-check).** Independently re-verified every row of the
generator's sweep table against the same source files it cited:

- `TabsField.tsx` (`tabsValue[tab.handle]?.[fieldConfig.handle]`, `TaggedTabsValue` type) —
  confirms `detailTabs` inner fields nest under tab-handle keys.  `faq.blade.php`'s
  `$data['detailTabs']['process']['heading']` access (never `$data['process']['heading']`) is
  correct, and renders real text live (confirmed screenshot 03/04 — "How we work" heading + full
  body paragraph in the active panel, not blank).
- `RepeaterField.tsx`'s `toExternalEntries()` (strips only `_id`, no `values` wrapper) — confirms
  repeater rows are flat. `related-articles.blade.php`'s `$row['post']` (never
  `$row['values']['post']`) is correct.
- `PostObjectField.tsx`'s `PostObjectData` interface + `handleRemove`'s `onChange(null)` — confirms
  the `{id,title,type,url}` shape and the reachable-null case (see the shape-imprecision note above
  for the one nuance: genuinely untouched is `""`, explicitly cleared is `null` — both handled
  correctly by the `is_array` guard).
- `TaxonomyField.tsx`'s `toMultipleTerms()` (plain array, `[]` fallback, no null case) — confirms
  `tags`; two real terms ("Architecture", "Handover") rendered correctly as a tag row.
- `UserField.tsx`'s `UserData`/`handleRemove` — confirms `author` is `{id,name,avatar}|null`; "By
  ADMIN" byline rendered correctly, reused across both populated cards per the demo pattern.
- `MenuField.tsx`'s `MenuData`/`handleSelect` — confirms `readingMenu` is
  `{id,name,slug,locations}|null`, no `url` key. The "SEK E2E Fixture Menu →" link rendered with
  `href="#"` exactly as the generator's Deviation #2 describes — the menu shape genuinely has no
  linkable URL, so this is correct, not a shortcut.

**Convention adherence.** All three templates carry the three-part header comment (config link /
field+shape list / inline threading), terse and accurate (aside from the one shape-precision nit
above), matching the running exemplar. `{!! $sekAttr !!}` is present on each section's top-level
element (verified both statically and live — see Browser Checkpoints).

**Wysiwyg wrapping.** `faq.blade.php`'s `body` field is wrapped in a `<div>` (line 34), never a
`<p>` — confirmed.

**Cluster gotchas — all confirmed live:**
- Date/time fields formatted theme-side (`g:ia` time, day/month tile, same-month/year date-range
  collapse) — confirmed live: "Doors 12:00pm · Starts 6:00pm", "Runs 11–12 September 2026" (the
  same-month collapse branch, correctly triggered by a same-month/year range).
- FAQ renders statically with only Process active — confirmed: rail shows all three tab labels
  (How we work / Stack / Handover), panel shows only Process's heading + body, no JS tab-switch
  wiring present or expected.

**Blade structural balance.** Independently re-derived (not just trusting the generator's
self-report): `event.blade.php` `@if`/`@endif` 5/5, `related-articles.blade.php` `@if`/`@endif`
4/4 and `@foreach`/`@endforeach` 2/2 (the raw 3-vs-2 grep count is the header-comment prose
containing the literal word `@foreach`, at the line describing the `tags` field — confirmed by line
number, not a real directive), `faq.blade.php` has no `@if`/`@foreach` at all (0/0, by design — the
tab access is fixed-key, no conditionals or loops needed for the static render). All balanced.

**Deviations (all reviewed):**
1. Date/time display formatting is theme-side, not a traced shape — correct call, matches the task
   prompt's own framing. The PHP-warning-avoidance half of this deviation's guarding claim is true
   (confirmed via `debug.log`); the em-dash-fallback half is not (see Errors above).
2. `readingMenu` link uses `href="#"`, not a synthesized URL — correct, the traced shape has no
   `url` key and the pinned `RelatedArticles.astro` does the same.
3. `event.blade.php`/`related-articles.blade.php` supply their own band/padding/max-width — sound,
   same precedent as skt-5-4's `job-listing.blade.php`, confirmed engaged live (not full-bleed).
4. A repeater row with a null `post` renders nothing (no placeholder card) — confirmed live: the
   3-row repeater with row 2 unpicked produced exactly 2 cards, no gap, no broken tile, no PHP
   notice.

# Verdict
verdict: iterate
iteration: 1
next_step: generator
