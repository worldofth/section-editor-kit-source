# Generator Result — skt-5-6 (iteration 2)

## The defect and the fix chosen

The evaluator's blocking finding: `callout.yaml`'s `embeddedCta` field restricted its
selectable sections to `sections: [cta-1]`, but `cta-1` exists only under
`site/web/app/themes/sage/resources/views/blocks/`. The plugin's `ConfigLoader`
(`site/web/app/plugins/section-editor-kit/includes/ConfigLoader.php:13`) is constructed
against `apply_filters('sek/theme_directory', get_template_directory())` — the ACTIVE
theme only, confirmed by tracing both call sites
(`SectionRenderer.php:122`, `AdminPages.php:870,894`) — and loads sections exclusively
from `.sek.yml`'s `sections:` path resolved under that same theme directory
(`ConfigLoader::loadSections()`, lines 359-398, scans yaml files in one directory tree,
keyed by `handle`). `fieldwork/.sek.yml` and `sage/.sek.yml` both point `sections:` at
their own theme-local `resources/views/blocks`, and `fieldwork/style.css` carries no
`Template:` header (not a child theme of sage — confirmed by the iteration-1 evaluator).
With `fieldwork` active, `ConfigLoader::getSection('cta-1')` returns `null`; I traced this
further than the evaluator did into `resolveField()`/`resolveFieldWithVisited()`
(lines 181-277): these are the functions that actually resolve a `sections:` field's
string handles into full inline `SectionConfig` objects **server-side**, before the
config ever reaches the browser. `resolveHandles(['cta-1'])` calls
`$this->getSection('cta-1')`, gets `null`, and silently drops it — the field's `sections`
array arrives at the React app already `[]`. `SectionsField.tsx` → `resolveSections()`
then has nothing to resolve, and `AddComponentButton.tsx`'s `availableSections.length ===
0` guard (line 61-63) returns `null`. No cross-theme aggregation exists anywhere in this
path, and none was invented.

**Fix chosen: option (b) from the task prompt — author a fieldwork-native CTA-style
section as the embed target.** I created two new files, `cta.yaml` / `cta.blade.php`,
under `site/web/app/themes/fieldwork/resources/views/blocks/` — the ACTIVE theme's own
section-discovery path — with handle `cta` and exactly the two fields
`callout.blade.php` already reads (`heading`, `description`). `callout.yaml`'s
`embeddedCta.sections` restriction changed from `[cta-1]` to `[cta]`. Because
`ConfigLoader` scopes discovery to whichever theme is active, this handle now resolves
correctly the moment `fieldwork` is the active theme — no cross-theme reach, no plugin
change, no `global-section` reintroduction.

**Why (b) over the alternatives:**
- **Option (a)** (restrict to one of fieldwork's existing 11 sections) was rejected: none
  of hero/feature-highlights/showreel/testimonial/team/pricing/job-listing/event/faq/
  related-articles/find-us is CTA-shaped (closing heading + short body, nothing else).
  Repurposing e.g. `hero` as the embed target would either drag in unrelated fields
  (backdrop image, eyebrow icon, padding config) into a field the author picks
  specifically for a two-line closing statement, or silently ignore most of the picked
  section's own fields — both worse for authoring clarity than a purpose-built minimal
  section.
- **A field-set redesign** (dropping `sections` from block 12 entirely, e.g. two plain
  text fields for heading/description) was rejected because the evaluator's live render
  test already proved the three-field set (`sections` + `shortcode` + `link`) carries a
  believable closing-CTA showcase against `Callout.astro` — the ONLY thing wrong was
  reachability of the embed target, not the field-type choice itself. Redesigning the
  field types would discard a validated-correct design decision to fix an unrelated
  plumbing bug.
- Naming the new section `cta-1` (identical to sage's handle, to minimize the diff) was
  considered and rejected in favor of `cta`: fieldwork's own naming convention uses
  terse, unsuffixed handles (`hero`, `callout`, `faq`, `team` — no `-1`/`-2` numbering,
  which is a Sage/Relume export artifact specific to that theme). Duplicate handles
  across theme trees are already an established, safe pattern in this codebase — `hero`
  exists as a handle in BOTH `sage` and `fieldwork` with different content and no
  collision, since each `ConfigLoader` instance is scoped to one active theme — so
  naming was a pure style choice, not a technical constraint.

## Files changed (this iteration)

- **New:** `site/web/app/themes/fieldwork/resources/views/blocks/cta.yaml` — handle
  `cta`, category `content`, icon `megaphone` (matching `cta-1`'s icon), two fields:
  `heading` (text, required) and `description` (textarea). Deliberately minimal — only
  the two fields `callout.blade.php` reads — not a full port of `cta-1`'s seven-field
  set (buttons/image/shortcode), since those would never be read by anything and would
  only confuse an author filling in dead fields. Not added to
  `config/post-types/main.yaml`'s `content` sections allowlist — confirmed live (see
  Verification) that it does NOT appear in the top-level "Add a section" picker,
  preserving the twelve-section showcase scope. Reachable only through `embeddedCta`.
- **New:** `site/web/app/themes/fieldwork/resources/views/blocks/cta.blade.php` — header
  comment explains its embed-only role and that it is never invoked via `templatePath`
  when embedded (`callout.blade.php` reads `values.heading`/`values.description`
  directly, same as it always did). Authored as a real, working render (not a stub) —
  centered heading + supporting paragraph in the fieldwork Tailwind/`var(--sek-*)`
  idiom — in case it is ever promoted to a top-level section later.
- **Edited:** `site/web/app/themes/fieldwork/resources/views/blocks/callout.yaml` —
  `embeddedCta.sections` changed `[cta-1]` → `[cta]`; field `description` reworded to
  name the fieldwork-local `cta` section instead of sage's `cta-1`.
- **Edited:** `site/web/app/themes/fieldwork/resources/views/blocks/callout.blade.php` —
  header comment only. Reworded the `embeddedCta` row to name `cta` (not `cta-1`) and
  added the ConfigLoader-scoping explanation + a pointer to this handoff. The PHP body
  (`$ctaValues['heading']`/`['description']` access) was NOT changed — the
  `values`-nesting access pattern is identical regardless of which handle populates the
  instance, so no runtime logic needed touching, only documentation.
- **Untouched, carried forward unchanged:** `find-us.yaml` / `find-us.blade.php` (A4,
  already passed in iteration 1 — no evaluator finding against them, no reason to
  revisit).
- **Edited:** `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md`
  — block 12's field table and prose corrected from "reuses sage's `cta-1`" to the
  fieldwork-local `cta` design, with an explicit "corrected in skt-5-6 iteration 2"
  callout explaining WHY (the ConfigLoader theme-scoping mechanism) and a forward-looking
  warning for Phase 6 (the classic-PHP theme): any theme reworking block 12 the same way
  must author its own local CTA-shaped embed target, not reach into another theme's
  section directory. The demo-content JSON's `embeddedCta[0].handle` changed `"cta-1"` →
  `"cta"` and dropped the now-inapplicable `primary_button_*`/`secondary_button_*`/
  `image`/`cta_shortcode` keys (the new `cta` section doesn't have those fields, so they
  were never real demo values to begin with). This doc is the shared source of truth
  Phase 6 will also read — leaving it saying "reuses sage's cta-1" would have reproduced
  this exact defect one phase later.

No other files were touched. `config/post-types/main.yaml`, `cta-1.blade.php`/`.yaml`,
the sage theme, `hero.blade.php`, and the plugin were not edited — confirmed via
`git status --porcelain` (see Verification), which shows only the fieldwork theme's
block files (four new: callout + cta pairs are new relative to the pre-task baseline;
find-us pair present but unmodified content-wise) and the vocabulary doc.

## Sweep table (carried forward + one addition)

| Candidate loop/access | Stored shape (verified against) | Decision | Reason |
|---|---|---|---|
| `embeddedCta` (sections field) — **discovery path**, new this iteration | `ConfigLoader::$sections` populated by `loadSections()` scanning ONE theme directory (`ConfigLoader.php:359-398`), keyed by `handle`; resolved into the field's `sections` array server-side by `resolveField()`/`resolveFieldWithVisited()` (lines 181-277) before the config reaches the browser | The restricted handle MUST be registered under the currently-active theme's `.sek.yml`-declared sections directory — a handle registered in a different (even role-equivalent) theme's tree is invisible, full stop, no cross-theme fallback exists in `ConfigLoader` | Traced past `getConfigForPostType`/`SectionsField.tsx` (iteration-1's sweep table, still correct for the values-nesting access pattern) into the actual PHP resolution functions — confirms the evaluator's finding precisely and rules out any client-side-only fix (e.g. a frontend fallback list) since the field arrives pre-resolved-to-`[]` from PHP |
| `embeddedCta` (sections field) — **values access**, unchanged from iteration 1 | `Section[]`, each `{id, handle, values: {...}}` | `$embeddedCta[0]['values']['heading']` / `['description']`, never `['heading']` directly | Unchanged — `callout.blade.php`'s PHP body was not touched; this access pattern is correct regardless of which handle (`cta-1` or `cta`) supplies the instance |
| `newsletterForm` / `address` / `locationMap` / `primaryLink` | (unchanged from iteration 1) | (unchanged from iteration 1) | Not touched this iteration; no new evaluator finding against them |

## A4 outcome — unchanged, still closed

Not touched this iteration (no evaluator finding against `find-us.blade.php`/`sek_static_map()`).
Iteration 1's evidence stands: zero Google Maps JS, zero API key, zero network call at
render — re-confirmed passively by this iteration's own live editor session (find-us was
not exercised again, since the evaluator's iteration-1 checkpoints already passed it and
this iteration's fix is scoped to `callout`).

## A8 outcome — held as designed, reachability defect fixed

**Held as designed field-set-wise** (unchanged verdict from iteration 1: the three-field
`sections + shortcode + link` set carries a believable closing-CTA showcase). **The
reachability defect is fixed**: `embeddedCta` now resolves against a fieldwork-local
section and the "Add a section" control renders and is populatable in the live free
editor — see Verification below for the full walkthrough, done entirely through real
form controls, no `wp eval` shortcuts.

## Verification (live, this iteration)

Free site, Docker (`make up SITE=free`), `make isAccessible SITE=free` → `OK`.
`wp theme activate fieldwork`. Created a fresh draft page via `wp post create`
(post 148), opened its edit screen in a real browser session (agent-browser).

1. **Clicked "Add a section" → confirmed the top-level picker still lists exactly the
   twelve fieldwork sections** (Hero, Feature Highlights, Showreel, Testimonial, Team,
   Pricing, Job Listing, Event, FAQ, Related Articles, Find Us, Callout) — `cta` does
   NOT appear here, confirming it did not leak into the top-level showcase scope.
2. **Added a Callout section, expanded it.** Snapshot scoped to the accordion's
   `radix-` content container (avoids the whole-admin-page snapshot noise) showed, for
   the FIRST time across both iterations: `button "Add Call to Action"` — the
   `embeddedCta` field's own add-control, previously completely absent (only the
   `InsertionPoint` "Insert section at position N" button existed in its place per the
   iteration-1 evaluator's precise DOM trace).
3. **Clicked "Add Call to Action"** — a `Call to Action` instance was added inline in the
   accordion with `textbox "Heading *"` and `textbox "Description"` fields rendered and
   editable — the field-driven inline-edit UI ported directly from the section's own
   `fields:` list (`ComponentList`/`SectionCard`, the same mechanism used for every other
   section, e.g. kitchen-sink's `ksSections`).
4. **Filled both fields through the real form controls**: Heading = "Start a project
   with us.", Description = "Tell us what you are building and we will come back with a
   plan." Also filled `primaryLink`'s Link text ("Start a project") and URL
   (`/contact`) fields, present on the same Callout card.
5. **Confirmed the values persisted in the live UI** — a re-snapshot of the same
   accordion showed the filled values echoed back in the collapsed-instance summary text
   (`"Heading * Primary call-to-action heading Start a project with us. Description ...
   Tell us what you are building and we will come back with a plan."`).
6. **Published the page and fetched the live front-end URL.** The rendered HTML showed
   exactly: "Start a project with us." / "Tell us what you are building and we will come
   back with a plan." / "Start a project" button — the full closing-CTA copy, populated
   entirely through the live editor's own "Add a section" + inline-field UI, not via
   `wp eval`/`_sek_data` injection (which was the iteration-1 evaluator's necessary
   workaround for the very defect this iteration fixes).
7. **Checked `debug.log`** during the whole session — every entry is the same
   pre-existing WP-core deprecation noise (`str_replace()`/`strpos()`/`strip_tags()`
   null-argument deprecations in `wp-includes/functions.php`/`wp-admin/admin-header.php`)
   already documented by every prior Phase-5 session; nothing attributable to
   `cta.blade.php`/`callout.blade.php`.
8. **`node scripts/lint-config.js` against the fieldwork tree** — 13/13 pass (12 original
   + the new `cta.yaml`). First pass on `cta.yaml` caught a real YAML syntax error (a
   folded multi-line `description:` plain scalar with bad continuation indentation) —
   fixed to a single-line description, matching every other file's convention.
9. **`npm run build`** (fieldwork theme) — succeeded, `✓ built in 278ms`, same two
   pre-existing cosmetic Lightning CSS `@media (width >= 100%)` warnings every prior
   Phase-5 session has documented; unrelated to this change.

**Screenshots:**
`.context/praxis/specs/starterkit-themes/tasks/skt-5-6/handoffs/screenshots/05-iter2-published-render.png`
(published front-end render) and
`.../06-iter2-editor-addcallout-control.png` (editor state after publish).

**Cleanup:** test page (148) deleted (`wp post delete 148 --force`), theme restored to
`sage` (`wp theme activate sage`, confirmed via `wp theme list`), browser session closed,
`make down SITE=free` (containers/network removed, confirmed via `docker compose down`
output), site unreachable afterward (confirmed via `curl` — 404 through the reverse
proxy with no backend, the expected down-state signature for this Traefik-fronted setup,
not a raw connection-refused since a proxy layer sits in front). `git status --porcelain`
post-cleanup shows only the fieldwork theme's block files (callout + cta pairs new,
find-us pair unmodified) and the vocabulary doc — no drift in `config/post-types/main.yaml`,
the sage theme, `hero.blade.php`, or the plugin.

## Deviations

1. **Vocabulary doc edited.** The original prompt's boundaries name specific
   off-limits files (`hero.blade.php`, the sage theme, the plugin) but do not forbid
   editing spec/vocabulary documentation, and the doc's block-12 text was factually
   describing the now-disproven cross-theme design. Left uncorrected, Phase 6 (the
   classic-PHP theme, explicitly named in the doc's own opening line as building "the
   same twelve sections") would read the stale "reuses sage's cta-1" guidance and
   reproduce the identical defect. Corrected in place with an explicit "corrected in
   iteration 2" marker naming the mechanism and warning forward, rather than silently
   rewriting history.
2. **`hero.blade.php`'s non-compiling `max-w-6xl` class** — still present, still
   out of scope (explicitly listed as a boundary in this iteration's own prompt), still
   flagged for the Phase 5 reviewer. Not re-verified this iteration since nothing in this
   iteration's change touches compiled CSS classes beyond what iteration 1 already
   established.
3. No other deviations. `find-us.yaml`/`find-us.blade.php` were read but not modified.
