# Evaluator Result: skt-5-6

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  lint-config: passed
  browser: failed
  overall: failed

Validations per `tasks/index.yaml` for skt-5-6: `[lint-config, browser]`. No `typecheck`/`lint`/`test`/`build` in scope.

## lint-config detail

`npm run lint:config` only reaches the sage theme tree (pre-existing coverage gap, documented by every prior
Phase-5 evaluator since skt-5-1). Ran the underlying script directly against the fieldwork tree:

```
node scripts/lint-config.js site/web/app/themes/fieldwork/resources/views/blocks
✓ callout.yaml
✓ event.yaml
✓ faq.yaml
✓ feature-highlights.yaml
✓ find-us.yaml
✓ hero.yaml
✓ job-listing.yaml
✓ pricing.yaml
✓ related-articles.yaml
✓ showreel.yaml
✓ team.yaml
✓ testimonial.yaml

12 files checked, 12 passed, 0 failed
```

12/12 pass, including both new files.

## Pre-browser build verification

- `npm run build` (Vite, `site/web/app/themes/fieldwork/`) — succeeded, `✓ built in 306ms`. Same two
  pre-existing cosmetic Lightning CSS `@media (width >= 100%)` warnings every prior Phase-5 session has
  documented; unrelated to this task.
- Compiled-CSS grep — `72rem` and `64rem` both present in `app-bSoaaOuv.css` (`.max-w-\[72rem\]{max-width:72rem}`,
  `.max-w-\[64rem\]{max-width:64rem}`), confirming the generator's `max-w-6xl`→`max-w-[72rem]` /
  `max-w-5xl`→`max-w-[64rem]` conversions actually compile. Confirmed the generator's separately-flagged
  finding: `hero.blade.php`'s own `max-w-6xl` (skt-5-2, pre-existing) does **not** appear anywhere in the
  compiled front-end bundle — out of this task's boundary per the evaluator prompt's explicit instruction;
  carried forward to the Phase 5 reviewer below, not held against this task's verdict.
- `rg -in "maps.googleapis.com|google.maps|VITE_GOOGLE_MAPS" find-us.blade.php app/helpers.php` and a
  `<script` grep on the same two files — the only matches are inside the header-comment prose itself
  (`find-us.blade.php:25`, which *states* "no maps.googleapis.com fetch" as documentation) — zero matches
  in actual code on either file.

# Browser Checkpoints

Free site. `make up SITE=free` → containers up; `make isAccessible SITE=free` → `OK`. Theme state before
test: `sage` active — activated `fieldwork` via WP-CLI (`wp theme activate fieldwork`).

Logged in via the standard admin/admin flow, created a draft page ("skt-5-6 eval - find-us + callout",
post 146), added both new sections via the free editor's "Add a section" picker (both appear correctly:
"Add Find Us section", "Add Callout section").

- description: "Find Us — scalar fields (`eyebrow`, `heading`, `email`, `phone`) populated via the real free-editor form controls"
  status: passed
  screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-5-6/handoffs/screenshots/00-new-page-initial.png"

- description: "Find Us — `address`/`locationMap` fields correctly show 'Google Maps API key not configured' in the editor (no key is configured in this environment) rather than crashing; this is the expected, pre-existing behavior of `AddressField.tsx`/`MapField.tsx` (both require a live Google Maps JS SDK session for the autocomplete/interactive-picker UX) and is orthogonal to A4, which only constrains the RENDER path, not authoring. Populated both fields' real stored shape directly via `wp eval` (`_sek_data`, matching the vocabulary's demo JSON) to exercise the render path with genuine coordinates."
  status: passed

- description: "Callout — `newsletterForm` shortcode-tag `<Select>` only lists genuinely WP-registered shortcodes (`audio`, `caption`, `contact-form`, `contact-form-7`, `embed`, `gallery`, `playlist`, `video`, `wp_caption`, `wpseo_breadcrumb`) — no free-text entry exists in `ShortcodeField.tsx`. The vocabulary's demo tag `sek_newsletter_signup` is deliberately unregistered (pre-accepted 'raw string' outcome per the task prompt and skt-1-3), so it cannot be entered through this control at all; populated it via `wp eval` to test the pre-accepted fallback path. `primaryLink` (`label`/`url`/`type`/`target`) populated via the real form controls."
  status: passed

- description: "**Callout — `embeddedCta` (sections, restricted to `cta-1`) is UNREACHABLE through the live free editor.** No 'Add a section' control ever renders for this field."
  status: failed
  screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-5-6/handoffs/screenshots/01-after-click-add-section.png"
  expected: "An 'Add a section' button scoped to the `embeddedCta` field, restricted to `cta-1`, that lets an author add exactly one `cta-1` instance (matching kitchen-sink's `ksSections` precedent within the sage theme, and matching `AddComponentButton.tsx`'s single-option auto-add behavior when `availableSections.length === 1`)."
  observed: "Only the empty-state text ('No sections added yet. Add one below to get started.') renders. Traced precisely: `AddComponentButton.tsx` returns `null` when `availableSections.length === 0` (line 61-63). `SectionsField.tsx` computes `availableSections` via `resolveSections(config.sections, sectionLists)` → `findByHandle('cta-1', sectionLists)`, which searches only the section configs the current request loaded. `ConfigLoader` (`section-editor-kit/includes/SectionRenderer.php:122`, `AdminPages.php:870,894`) is always constructed against `get_template_directory()` — the ACTIVE theme only. `cta-1.yaml`/`cta-1.blade.php` live under `site/web/app/themes/sage/resources/views/blocks/`, not `site/web/app/themes/fieldwork/resources/views/blocks/`, and `fieldwork/style.css` carries no `Template:` header (it is not a child theme of sage, no inheritance). With `fieldwork` active (required to exercise fieldwork's own 12-section showcase, including block 11/12), `cta-1` is simply absent from the loaded section-config set, `resolveSections` returns `[]`, and the add-control silently disappears — no error, no disabled state, just nothing. Verified this precisely with three independent DOM probes (a naive page-wide 'Add a section' button-position guess first mis-identified an unrelated `InsertionPoint` button at 'Insert section at position 2' whose visible text also happens to read 'Add a section'; a card-scoped `querySelectorAll('button')` filtered by exact text confirmed only that same `InsertionPoint` button exists inside the Callout card's subtree — zero buttons belong to the `embeddedCta` `AddComponentButton`)."

- description: "Front-end render, `embeddedCta`/`address`/`locationMap` populated directly via `_sek_data` (matching vocabulary demo content) to isolate whether the RENDER path (as opposed to the editor's add-control) holds"
  status: passed
  screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-5-6/handoffs/screenshots/02-published-render-full.png"

  Both sections render as a believable, structurally correct two-column showcase: Find Us shows eyebrow/heading/formatted-address/mailto-email/phone left, a static icon+address+coords card right (`sek_static_map()`'s own markup, no interactive map). Callout shows the embedded `cta-1` instance's heading ("Start a project with us.") and description in the left column, the "Start a project" pill button below it, and the unregistered `sek_newsletter_signup` tag's raw `[tag attr="..."]content[/tag]` string in the right column — exactly the pre-accepted fallback behavior, not a JSON/object dump. This confirms the render-side code (`find-us.blade.php`, `callout.blade.php`, `sek_static_map()`) is correct; the defect above is isolated entirely to the editor's `AddComponentButton` reachability, not to anything in this task's Blade/YAML authoring.

- description: "Find Us — empty-state degrade (`address`/`locationMap` both `null`)"
  status: passed
  screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-5-6/handoffs/screenshots/03-findus-empty-map-address.png"

  Address paragraph correctly omitted entirely (no empty `<p>`); map tile correctly falls back to the `[ map pin ]` placeholder text. No PHP warnings/fatals.

- description: "A4 — zero Google Maps JS / API key / network call at render"
  status: passed

  Enumerated every `<script src>` on the published page — none reference any Maps SDK (only the theme's own
  `app-*.js`, WP core/admin-bar/emoji scripts, and Contact Form 7's own JS). `document.documentElement.outerHTML`
  contains `googleapis` exactly once — `fonts.googleapis.com` (Google Fonts `@import`, unrelated to Maps) —
  and zero occurrences of `maps.googleapis.com` or an `AIza...`-shaped API key string anywhere in the rendered
  HTML.

- description: "`data-section-id` from `{!! $sekAttr !!}` on both section roots"
  status: passed
  screenshot: "/data/projects/wp-component-editor/.context/praxis/specs/starterkit-themes/tasks/skt-5-6/handoffs/screenshots/04-editor-preview-iframe.png"

  Confirmed in the live-preview iframe: two `<section data-section-id="...">` elements, IDs matching the two
  section instances. Published front-end page correctly omits the attribute entirely (matches
  `SectionRenderService`'s preview-only design, same precedent skt-5-2/skt-5-5's evaluators already confirmed).

- description: "No PHP warnings/notices/fatals attributable to `find-us.blade.php`/`callout.blade.php`"
  status: passed

  `debug.log` entries during the whole session are all pre-existing WP-core deprecation noise
  (`str_replace()`/`strpos()`/`strip_tags()` null-argument deprecations in `wp-includes/functions.php` and
  `wp-admin/admin-header.php`) — none reference either new template.

Cleanup: test page (146) deleted (`wp post delete 146 --force`), theme restored to `sage`
(`wp theme activate sage`), temp PHP script removed from the container, browser session closed, `make down
SITE=free`. `git status --porcelain` after cleanup shows only the four new theme files (untracked, as the
generator left them) plus this task's own handoff artifacts — no drift elsewhere.

# Qualitative Feedback

- issue: "`embeddedCta` (sections field, restricted to `cta-1`) cannot be populated through the live free editor on a fieldwork-theme page — the 'Add a section' control silently fails to render because `cta-1` is not part of the active theme's discoverable section-config set."
  why: "This is the load-bearing mechanism for A8's rework: `embeddedCta` is supposed to let a real author embed the existing `cta-1` section's heading/description. `ConfigLoader` scopes section discovery to `get_template_directory()` (the currently active theme) with no cross-theme aggregation and no parent/child-theme relationship between `fieldwork` and `sage`. `cta-1.yaml`/`cta-1.blade.php` live only under the `sage` theme's `resources/views/blocks/`, so while `fieldwork` is active (required for the rest of the 12-section showcase to render at all), `resolveSections(['cta-1'], sectionLists)` always returns `[]`, and `AddComponentButton.tsx`'s explicit `if (availableSections.length === 0) return null` guard means the control never appears — not disabled, not an error state, just absent. I confirmed the render path itself is fully correct by writing the vocabulary's exact demo shape directly into `_sek_data`: the blade template reads `values.heading`/`values.description` correctly and produces a believable closing-CTA (screenshot 02). The defect is entirely in reachability, not in `callout.blade.php`/`callout.yaml`'s own code. The generator's handoff states 'Held as designed — no redesign needed' and explicitly flags (Deviation #3) that it performed no live browser/WP-CLI validation — this is exactly the gap that surfaced the issue."
  suggestion: "This needs a real redesign decision, not a one-line fix: either (a) restrict `embeddedCta` to a section handle that genuinely lives inside the `fieldwork` theme (none of fieldwork's other 11 sections is CTA-shaped, so this likely means authoring a small fieldwork-native CTA-style section config purely as the embed target — permitted under this task's boundaries, which only forbid editing `sage`'s copy, not creating a new one under `fieldwork`), or (b) treat this as the task prompt's own pre-flagged 'three-field set genuinely cannot carry the design' outcome and redesign block 12 to drop the cross-theme `sections` embed in favor of something reachable (e.g. two plain text fields for heading/description, still paired with `shortcode` + `link`). Either path should be verified live in the free editor before the next evaluator pass, not just at the render layer."
  files: ["site/web/app/themes/fieldwork/resources/views/blocks/callout.yaml", "site/web/app/themes/fieldwork/resources/views/blocks/callout.blade.php"]

- issue: "`lint:config` npm script still does not scan the `fieldwork` theme tree (only `sage`)."
  why: "Pre-existing, cross-task coverage gap already documented by every Phase-5 evaluator since skt-5-1; not introduced by this task. Worked around by invoking `node scripts/lint-config.js site/web/app/themes/fieldwork/resources/views/blocks` directly, same as every predecessor."
  suggestion: "Non-blocking; carry forward to the Phase 5 review as a candidate fix (the script should accept the theme path or scan both trees)."
  files: ["scripts/lint-config.js"]

- issue: "`hero.blade.php`'s `max-w-6xl` class (skt-5-2) does not compile into the front-end bundle at all."
  why: "Confirmed again this session via compiled-CSS grep (absent from `app-bSoaaOuv.css`, present only in the separately-scanned `editor-*.css`). Pre-existing, out of this task's boundary per the evaluator prompt's explicit instruction not to fail skt-5-6 for it."
  suggestion: "Carry forward to the Phase 5 reviewer as a one-line candidate fix (`max-w-6xl` → `max-w-[72rem]`, matching every other section's already-established conversion)."
  files: ["site/web/app/themes/fieldwork/resources/views/blocks/hero.blade.php"]

## Stored-shape parity (sweep table verification)

Sweep table is present, correctly formatted, and every claim verified live/against source, not just cited:

- `embeddedCta` — confirmed against `SectionsField.tsx` (`Section { id, handle, values?: Record<string, Field> }`,
  `src/types/index.ts:1395-1420`) and, live, the injected `_sek_data` shape `[{id, handle, values:{...}}]` rendered
  correctly via `$embeddedCta[0]['values']['heading']` (never `['heading']` directly) — matches the sweep table's
  claimed access pattern exactly.
- `newsletterForm` — confirmed against `ShortcodeFieldValue` (`ShortcodeField.tsx:19`) and
  `sek_compose_shortcode_value()`/`sek_text()` (`section-editor-kit/includes/helpers.php:13-90`); live-rendered
  both the empty-tag case (renders nothing, `[ newsletter form ]` fallback engages) and the populated unregistered-tag
  case (raw string, not a JSON dump).
- `address`/`locationMap` — confirmed `{formatted,lat,lng,placeId}`/`{lat,lng,address}` against the vocabulary and,
  live, `sek_static_map($locationMap)` (`app/helpers.php:99-120`) correctly reads `.lat`/`.lng`/`.address` with no
  remapping; `address['formatted']` renders as a single line (documented, self-contained deviation from the pinned
  design's hardcoded `<br/>` split — reasonable, since the real demo string has no embedded line break to split on).
- `primaryLink` — `.url`/`.label` only, matches `hero.blade.php`'s `primaryCta` precedent exactly.

## No global-section anywhere

`callout.yaml` carries exactly three fields (`embeddedCta`, `newsletterForm`, `primaryLink`); grepped both new
files for `global-section` / `global_section` / `globalSection` — zero matches. Confirmed correctly excluded per
skt-4-1's A8 pre-approval.

## Convention adherence

Three-part header comment (config link → field/shape table → threading notes) present, terse, and accurate on
both templates. Both name their A4/A8 role explicitly in the comment, consistent with the running exemplar
established since `hero.blade.php` (skt-5-2).

## `{!! $sekAttr !!}`

Present on the single top-level `<section>` of both templates; confirmed live via `data-section-id` in the
preview iframe (see checkpoint above).

# Verdict
verdict: iterate
iteration: 1
next_step: generator
