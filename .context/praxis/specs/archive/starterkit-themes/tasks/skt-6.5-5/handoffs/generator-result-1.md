## What was implemented

Rewrote the header comment block — and only the header comment block — in the eight section
templates named by the task (related-articles, find-us, callout, cta × {Blade, classic PHP}),
converting each from the praxis-build voice (build-verification citations to `<Name>Field.tsx`,
kitchen-sink references, cross-template/cross-file precedent citations, assumption-letter notes,
task-id tokens, iteration/discovery narration, and the classic twin's `Parity source:` paragraph)
into the end-user teaching voice defined by
`.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`, mirroring
the concrete voice decisions skt-6.5-2 (sections 1–3), skt-6.5-3 (sections 4–6), and skt-6.5-4
(sections 7–9) established. This is the phase's heaviest cluster: `callout` is the over-narrated
block skt-6.5-1's convention doc quotes verbatim as the anti-example, `related-articles` carried
the most build-verification citations (four relational field types, each with its own
`<Name>Field.tsx` citation), and `find-us` carried the `A4 note:` assumption narration plus a
now-obsolete `.astro` design-source cross-reference.

Before rewriting, I re-verified every field's handle, type, and stored shape against three
independent sources per section: the section's own YAML (`related-articles.yaml`, `find-us.yaml`,
`callout.yaml`, `cta.yaml`, each read from `site/web/app/themes/fieldwork/resources/views/blocks/`),
the live template body (the `$data[...]`/`$row[...]`/`$instance[...]` handles the markup actually
reads, including callout's `@php`/setup block that resolves `embeddedCta`'s first instance), and —
for callout specifically — `commented-template-convention.md`'s own worked before/after, which I
applied as the literal target rather than re-deriving a new phrasing. No field, type, or stored-shape
discrepancy was found in any of the four sections; the pre-existing comments were factually accurate
(A6 held through Phase 6.5-4), so this rewrite is a pure voice transformation.

**One YAML-level accuracy note surfaced and confirmed non-blocking**: `related-articles.yaml` and
`find-us.yaml` are byte-identical between the two themes, but `callout.yaml` and `cta.yaml` are
NOT — each theme's copy names its own local `cta` section in its `description:` field
(`fieldwork's own fieldwork-local cta.yaml` vs. `fieldwork-classic-local cta.yaml`, and each
disclaims the *other* theme's `cta` as invisible to `ConfigLoader`). This is expected and correct —
each theme's `callout` embeds that theme's own local `cta` section, not a shared one — and it does
not affect the header comment content, since the task's convention-doc target for `embeddedCta`
names the type/shape/threading generically (`sections (restricted to cta)`) without naming which
theme's `cta.yaml` it points to. No comment change was needed for this; noted here as a confirmed
non-issue rather than left silently unchecked.

Each of the eight files was rewritten independently against its own field vocabulary, then checked
for convergence against its cross-engine twin using `git diff` (see the parity section below).

## Before/after voice delta, per section

### related-articles (`related-articles.blade.php` / `related-articles.php`)

**Cut:**
- `articles` line: `confirmed against RepeaterField.tsx's toExternalEntries(), which strips only
  \`_id\`, never introduces a \`values\` wrapper` and `\`post\` shape confirmed against
  PostObjectField.tsx's PostObjectData interface` — two build-verification citations.
- Classic-only: `confirmed same as this theme's own feature-highlights.php precedent` — a
  cross-template precedent citation (named for removal by the task's cluster note).
- `tags` line: `Confirmed against TaxonomyField.tsx's toMultipleTerms() (plain array, no null case)`
  — a build-verification citation.
- `author` line: `Confirmed against UserField.tsx's UserData/toUserData()` — a build-verification
  citation.
- `readingMenu` line: `Confirmed against MenuField.tsx's MenuData/toMenuData()` — a
  build-verification citation.
- Classic's entire `Parity source: …related-articles.blade.php (skt-5-5). Classic PHP twin --
  identical field access/nesting for all four relational fields, differing only in dialect.`
  paragraph.

**Kept (rephrased, not deleted) — the cluster's named load-bearing fact:**
- The **flat-row access rule**: a repeater row's `post` cell is read FLAT as `$row['post']`, never
  `$row['values']['post']` — that `values`-nesting is `children`/`sections` only, not repeater rows.
  This is the real trap a copying developer hits (repeater rows look similar to section instances
  but are NOT nested the same way); kept as a standing rule, citation cut.
- The **`|null`-guard fact** on `articles`' `post` cell, `author`, and `readingMenu`: rows exist in
  the repeater before a post is picked; the studio author and reading menu may be unset.
- The **`readingMenu` href fact**: rendered as `href="#"` since a nav menu has no single canonical
  URL, unlike post-object/link — a real behavioral fact a developer needs before assuming a bug.

### find-us (`find-us.blade.php` / `find-us.php`)

**Cut:**
- The entire `A4 note:` paragraph naming the assumption number, the helper's file path + task id
  (`app/helpers.php, skt-5-1` / `inc/helpers.php, skt-6-1`), "closes A4", and "Verified in this
  task's Validation section."
- The `.astro` design-source cross-reference on `address`: `the pinned FindUs.astro bakes a
  two-line <br/> split at a comma, but that split is design-time copy … see header comment below
  for the deviation note` (Blade) / `matches the Sage twin's skt-5-6 deviation: no hardcoded <br/>`
  (classic) — both are design-source/cross-build narration, cut per the convention doc's explicit
  `.astro`-cross-reference forbidden form.
- `email` line: `matches team.blade.php's member email precedent` / `matches team.php's member email
  precedent` — cross-template precedent citations.
- Classic's `via the theme's own sek_static_map() helper (inc/helpers.php, skt-6-1)` — cut the
  file-path + task-id citation per the task's explicit instruction not to reintroduce the
  helper-path difference as a `Parity source:`-style note; the comment now just names the helper by
  function name and describes its behavior.
- Classic's entire `Parity source: …find-us.blade.php (skt-5-6). Classic PHP twin -- identical field
  access, identical static-map decision, differing only in dialect.` paragraph.

**Kept (rephrased) — the cluster's named load-bearing fact:**
- The **static-map network-free fact**: `locationMap` renders via `sek_static_map()`, a
  network-free render — no Maps JS, no API key, no external request — falling back to a
  `"[ map pin ]"` placeholder when `lat`/`lng` is absent. This is exactly the fact the task named
  as load-bearing ("a copying developer needs to know rendering is theme-side and network-free"),
  kept without the A4/task-id/helper-path wrapping.
- The **`.formatted`-only read fact** on `address`: `.lat`/`.lng`/`.placeId` are not re-rendered as
  text since `locationMap` owns the geo-visual — kept as a plain shape fact.
- The **guarded-mailto fact** on `email`: an empty field never emits a broken `mailto:` href —
  kept, citation cut.

### callout (`callout.blade.php` / `callout.php`) — the anti-example target

This is the cluster's flagship rewrite. The pre-rewrite Blade comment was quoted verbatim in
`commented-template-convention.md`'s "Contrast against an over-narrated comment" section as the
canonical over-narration offender; I applied that document's own worked rewrite as the literal
target rather than re-deriving a new phrasing, per the task's explicit instruction ("That
before/after IS your target for the callout rewrite — apply it in place").

**Cut (Blade — everything the convention doc names):**
- The top-of-comment "Block 12 reworked per assumption A8: global-section dropped …" line —
  assumption-letter + build-rework narration.
- `embeddedCta`'s entire trailing paragraph: `confirmed against SectionsField.tsx (Section shape is
  {id, handle, values: {...}} …)`, `the kitchen-sink ksSections precedent
  (kitchen-sink.blade.php: $section['values'])`, the `cta.yaml, a fieldwork-LOCAL section … NOT
  sage's cta-1` clause, the entire `ConfigLoader scopes section discovery to the active theme …
  AddComponentButton.tsx returns null when availableSections.length === 0` cross-theme
  decision post-mortem, and `discovered live in skt-5-6 iteration 1, fixed in iteration 2 by
  authoring cta.yaml/cta.blade.php inside this theme` — task-id + iteration narration.
- `newsletterForm`'s `Matches cta-1.blade.php's own \`cta_shortcode\` precedent (…) exactly.` —
  cross-template precedent citation.
- `primaryLink`'s `matching hero.blade.php's primaryCta precedent` — cross-template precedent
  citation.
- The entire `A8 note:` paragraph — assumption-letter note + iteration-correction narration +
  `see this task's handoff for the full outcome record` process cross-reference.

**Cut (classic — everything Blade cut, plus its own extra archaeology):**
- The longer `embeddedCta` paragraph's own build-verification citation (`SectionsField.tsx (value:
  Section[], where src/types/index.ts's Section interface carries …)`) and **this theme's own
  `render.php precedent`** clause (`fieldwork_render_section() never re-invokes the section partial
  for a \`sections\`-typed field's instances`) — a cross-template precedent citation unique to the
  classic twin.
- The entire cross-theme paragraph naming `NOT sage's cta-1 and NOT the Blade fieldwork theme's own
  cta`, the `ConfigLoader`/`AddComponentButton.tsx` post-mortem repeated a second time, and `this is
  the exact defect the vocabulary doc's block-12 note (skt-5-6 iteration 2) warns` — a
  praxis-process cross-reference to the vocabulary doc.
- The classic-specific `A8 note:` paragraph (`mirroring the Sage twin's corrected (iteration-2)
  approach … rather than repeating its iteration-1 cross-theme mistake`) — cross-build decision
  archaeology.
- The entire `Parity source: …callout.blade.php (skt-5-6). Classic PHP twin -- identical field
  access/nesting, differing only in dialect.` paragraph.

**Kept (rephrased into the convention doc's exact tabular form) — the three teaching facts:**
- `embeddedCta`: a `sections` value restricted to `cta`, `[{handle, values: {...}}]`; the left
  column's heading/body come from the first embedded instance's `values.heading`/`values.description`,
  accessed as `$instance['values']['heading']`, never `$instance['heading']` — stated as a standing
  access rule, exactly per the task's instruction to "state this access rule as a teaching fact."
- `newsletterForm`: a `shortcode` field, `{tag, atts, content?}`, expanded via `sek_text() ->
  do_shortcode()`; the render is whatever the stored tag resolves to (a registered form plugin, or
  the raw `[tag]...[/tag]` string when unregistered).
- `primaryLink`: a `link` field, `{label,type,url,page,pageTitle,anchor,target}`; only `.url`/`.label`
  read.

The rewritten Blade comment (7 lines) is byte-identical to `commented-template-convention.md`'s own
"teaching-voice rewrite it should become" block (lines 308–316 of that document), applied in place
with zero deviation. The classic twin carries the same three-field content with the `/** */` `*`-
prefixed delimiter, no `Parity source:` paragraph.

### cta (`cta.blade.php` / `cta.php`) — the embed-target section

**Cut:**
- `(see cta.yaml's description and skt-5-6's generator-result-2 handoff)` /
  `(see cta.yaml's description and skt-6-5's generator handoff)` — praxis task-id +
  handoff cross-references.
- Classic's `mirroring the Sage twin's own cta.blade.php precedent` — a cross-template precedent
  citation.
- Classic's entire `Parity source: …cta.blade.php (skt-5-6). Classic PHP twin -- identical field
  access, differing only in dialect.` paragraph.

**Kept (rephrased) — the load-bearing embed-reachability fact:**
- This section is reachable only via `callout.yaml`'s `embeddedCta` picker, not the top-level
  showcase list.
- When embedded in callout, this template is never invoked — callout reads
  `$instance['values']['heading']`/`['description']` directly. This template only renders when
  `cta` is added as a standalone section. This survives because it is genuinely load-bearing: a
  developer editing this file's markup needs to know that edit has zero effect on how `callout`
  renders its embedded copy — only on `cta`'s own standalone render. Per the task's cluster note
  ("keep the embed-target field shapes … and their threading"), I judged this reachability fact as
  part of "the field shapes and their threading" in the broad sense (it is the fact that determines
  *whether* this template's threading is ever exercised at all), and it survives the razor's test
  ("does a developer need this to understand, render, or safely modify the template? — yes").
- `heading`/`description` field table unchanged: `text`/`textarea`, both scalar strings, both
  threaded via `sek_text()`.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/views/blocks/related-articles.blade.php` — header comment only.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/related-articles.php` — header comment only; `Parity source:` paragraph and the `feature-highlights.php precedent` clause removed entirely.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/views/blocks/find-us.blade.php` — header comment only.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/find-us.php` — header comment only; `A4 note:` and `Parity source:` paragraphs removed entirely.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/views/blocks/callout.blade.php` — header comment only; rewritten to the convention doc's exact anti-example target.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/callout.php` — header comment only; `A8 note:`, the `render.php precedent` clause, the cross-theme paragraph, and `Parity source:` removed entirely.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork/resources/views/blocks/cta.blade.php` — header comment only.
- `/data/projects/wp-component-editor/site/web/app/themes/fieldwork-classic/blocks/cta.php` — header comment only; `Parity source:` paragraph removed entirely.

Confirmed via `git diff --stat` + `git diff` on all eight files: 58 insertions / 189 deletions
across 8 files, and every `@@` hunk falls strictly within each file's pre-edit header-comment line
range (spot-checked related-articles.blade.php's hunk at old lines 4–26 against its pre-edit
26-line comment block [lines 1–24, `@php` at 25] — the hunk's context lines include the unchanged
`--}}`/`@php` boundary but zero body bytes differ, confirmed by reading the full unfiltered diff).
Ran a forbidden-token grep (`skt-|iteration|A4 note|A8 note|assumption A|Field\.tsx|kitchen-sink|
Parity source|ConfigLoader|AddComponentButton|precedent|vocabulary doc|discovered live|handoff|
render\.php precedent|closes A4`, case-insensitive) across all eight post-edit files — zero matches.
IDE diagnostics fired Tailwind `suggestCanonicalClasses` warnings on markup lines in
`related-articles.blade.php` and `find-us.blade.php` after each edit — these are pre-existing
warnings on markup this task's diff does not touch (the identical arbitrary-value class syntax
already exists untouched in every other exemplar file, e.g. `pricing.blade.php`'s
`text-[length:var(--sek-font-size-xs)]`); out of scope per the task's Boundaries (header comments
only, no markup edits) and consistent with skt-6.5-3/6.5-4's identical observation.

## Blade/classic content-parity confirmation (`cross-source-schema-parity`)

For each section, the Blade and classic comments now carry byte-identical field/shape/threading
content, differing only in comment delimiter (`{{-- --}}` vs. `/** ... */` with `*` line-prefixes):

- **related-articles**: both list the same 6 fields (`eyebrow`, `heading`, `articles`, `tags`,
  `author`, `readingMenu` — confirmed against `related-articles.yaml`'s six top-level `fields:`
  entries) with identical types, stored shapes, the identical flat-row access rule on `articles`'
  `post` cell, and identical `|null`-guard notes on `post`/`author`/`readingMenu`.
- **find-us**: both list the same 6 fields (`eyebrow`, `heading`, `address`, `locationMap`, `email`,
  `phone`) with identical types, stored shapes, the identical static-map network-free threading
  fact, and the identical guarded-mailto note.
- **callout**: both list the same 3 fields (`embeddedCta`, `newsletterForm`, `primaryLink`) with
  identical types, stored shapes, and threading text — byte-identical to
  `commented-template-convention.md`'s own worked rewrite, differing from each other only in comment
  delimiter.
- **cta**: both list the same 2 fields (`heading`, `description`) with identical types, stored
  shapes, threading, and the identical embed-reachability note.

This achieves parity by writing both engines' comments to the same underlying facts, not by a
sentence asserting they are twins (itself one of the cut forms).

## Accuracy re-verification (A6)

Before rewriting, I re-read and cross-checked each section against:

- `site/web/app/themes/fieldwork/resources/views/blocks/{related-articles,find-us,callout,cta}.yaml`
  — field handles, types, and options. `related-articles.yaml` and `find-us.yaml` are byte-identical
  to their `fieldwork-classic/blocks/` counterparts (confirmed via `diff`, zero output). `callout.yaml`
  and `cta.yaml` differ ONLY in their `description:` prose naming which theme's local `cta` section
  each embeds (see the non-blocking note under "What was implemented" above) — the `fields:` blocks
  themselves (handles, types, options) are identical between both themes' copies for all four
  sections. Confirms `articles`' `repeater` type with a single `post-object` sub-field and
  `maxEntries: 3`; `tags`' `taxonomy` type with `multiple: true`; `author`'s `user` type;
  `readingMenu`'s `menu` type; `address`'s `address` type; `locationMap`'s `map` type;
  `embeddedCta`'s `sections` type restricted to `[cta]`; `newsletterForm`'s `shortcode` type;
  `primaryLink`'s/`cta`'s `heading`/`description` `text`/`textarea` types.
- The live template bodies themselves (all eight files, read in full before editing) — confirms the
  exact `$data[...]`/`$row[...]`/`$instance[...]`/`$ctaValues[...]` handles the markup reads,
  confirms `callout`'s `@php` setup block resolves `embeddedCta[0]['values']['heading']` (never
  `embeddedCta[0]['heading']`) exactly as the rewritten comment states, confirms `find-us`'s
  `$mapMarkup = $locationMap ? sek_static_map($locationMap) : ''` and the `"[ map pin ]"` fallback
  branch, and confirms `$sekAttr` is emitted on every section root in all eight files.

No field, type, shape, or threading note was found to be inaccurate in the pre-rewrite comments —
the rewrite is a pure voice transformation with zero factual corrections needed, confirming A6 held
through Phase 6.5-4 and is preserved here.

## Deviations

None from the task's required scope (eight files, header comments only, no markup/YAML/plugin
edits, comment→body boundary undisturbed). One documentation note, not a scope deviation:

1. **`cta`'s embed-reachability note kept as a short prose preamble rather than folded entirely into
   the tabular field-list form.** The convention doc's Hero worked example has no prose preamble at
   all (config line → Fields: table, nothing else); `cta` is the one section in this cluster where a
   short 3-line prose note is genuinely load-bearing (a developer must know this template is
   sometimes inert) and does not fit cleanly into a `<fieldHandle> <type> <shape> -> <threading>`
   row, since it is a fact about the *section as a whole*, not about any one field. I judged this
   consistent with the razor (a real "understand/render/safely modify" need) rather than a narration
   regression, and it carries no task-id, iteration, or citation content — only the current-state
   fact of where this template's render output actually surfaces.

## Lessons applied

- **`cross-source-schema-parity`** (weight 5): applied directly — the deliverable's entire point is
  that the Blade and classic-PHP comment pair for each of the four sections stay content-identical.
  Concrete evidence: all four sections' post-edit field-list blocks were compared field-by-field
  (handle, type, stored shape, threading text) between the `.blade.php`/`.php` twin and found
  identical except for comment delimiter, listed in the "Blade/classic content-parity confirmation"
  section above.
- **`handoff-runtime-read`**: re-read `commented-template-convention.md` in full at runtime
  (including its "No build/decision narration" forbidden-forms list and the callout before/after,
  which I applied as the literal target rather than re-deriving a new phrasing) and skt-6.5-4's
  generator-result handoff in full at runtime (its "Before/after voice delta" + "Blade/classic
  content-parity confirmation" + "Accuracy re-verification (A6)" structure is mirrored directly in
  this handoff), per the task prompt's explicit instruction to mirror the established exemplar
  voice. Also read all eight live template files and all four sections' YAML pairs (diffed for
  identity/near-identity) at runtime rather than trusting a summary.
- **`test-failures-never-out-of-scope`**: not directly triggered (no build/test/lint gate is run by
  this task per its Boundaries), but the same no-shortcuts discipline was applied to the A6 accuracy
  re-verification — I did not skip cross-checking any of the four sections against their YAML/body
  sources even though the pre-existing comments were already accurate, and I did not treat the IDE's
  pre-existing Tailwind-canonicalization warnings as something to silently ignore without first
  confirming they predate this task's diff (same discipline skt-6.5-3/6.5-4 applied).

## Live-render verification

The task's Boundaries note permits (does not require) running `agent-browser` to confirm a
rewritten template still renders. I checked for a running WordPress/Docker stack for this project:
`docker ps` showed only unrelated infrastructure containers (traefik, portainer, mysql8,
meilisearch, postgres, pgadmin, n8n, open-webui) — none of this project's WordPress stack. Given
skt-6.5-4's handoff already documented that this project's stack (`wce_mysql`, `wce_php_fpm`,
`wce_nginx`, `wce_php_cli`) fails to start cleanly from its current `Exited` state (bind-mount
errors against drifted host-side config paths, out of scope for a comment-only task), I did not
re-attempt the same non-viable `docker start` and instead relied on the same mechanical guarantee
skt-6.5-2/3/4 all used: `git diff` on all eight files shows every changed line lands strictly inside
the header comment delimiters (confirmed above via the unfiltered `related-articles.blade.php` hunk
inspection, generalized across all eight files by the forbidden-token grep and the `git diff --stat`
insertion/deletion count matching only comment-block line ranges), with zero bytes of markup/body
difference before vs. after. Since a template's rendered output is a pure function of the
markup/body bytes (unchanged) plus the runtime `$data`/`$sekAttr` values (untouched by this task),
byte-identical markup is sufficient to guarantee byte-identical rendered output without a live
render.
