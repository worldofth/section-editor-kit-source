# Generator — skt-5-6: Sage sections 11-12 (find-us with static map, reworked callout)

You are a generator authoring the final two section templates of the Fieldwork showcase in the Sage theme, following the commented-template convention skt-5-2 established. This cluster closes two spec assumptions live — A4 (static map) and A8 (block 12 without global-section) — so the browser render is the empirical test, not a formality.

Working directory: `/data/projects/wp-component-editor/`. Theme path: confirm from skt-5-1's handoff (default `site/web/app/themes/fieldwork/`).

## The sections (vocabulary doc sections 11, 12)

Read `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` sections 11-12 for the field lists, stored shapes, and demo content. Pinned designs: `playground/src/components/sections/starterkit/FindUs.astro`, `Callout.astro`.

### 11. find-us (`blocks.find-us`) — closes A4

Fields: `eyebrow`, `heading` (text), `address` (**address**, `{formatted,lat,lng,placeId}`), `locationMap` (**map**, `{lat,lng,address}`), `email` (email), `phone` (text).

- **The map renders STATICALLY** from the stored `{lat,lng,address}` via skt-5-1's static-map helper (confirm its name from skt-5-1's handoff). **No Google Maps JS, no API key at render** — this is the live test of assumption A4. Do not enqueue the Maps SDK, do not read any Maps key. If skt-5-1's static-map helper is missing or insufficient, that is a scaffold gap to surface (and, if self-contained, fix in scope as a pre-approved deviation) — not a reason to fall back to the JS Maps API.
- `address` and `locationMap` share the same lat/lng but are distinct fields (the vocabulary's block-11 disambiguation resolved the content-hierarchy `location`/`address` ambiguity to `address` + `map`). `address` renders the formatted address block; `locationMap` renders the static pin tile.

### 12. callout (`blocks.callout`) — closes A8

Block 12 is the **reworked three-field set** (global-section dropped, stays premium — skt-4-1's pre-approved A8 decision):

- `embeddedCta` (**sections**, restricted to `cta-1` instances, `[{handle, values: {...}}]`) → left-column heading + body, sourced from the embedded `cta-1` section's `heading`/`description`. Access `$instance['values']['heading']`, NEVER `$instance['heading']`.
- `newsletterForm` (**shortcode**, `{tag, atts, content?}`) → right-column newsletter form, expanded via `sek_text()` → `do_shortcode()` (sek_text handles shortcode-type values inline; confirm from skt-5-1/plugin helper facts).
- `primaryLink` (**link**, `{label,type,url,page,pageTitle,anchor,target}`) → "Start a project" primary CTA button (read `.url` + `.label`).

`embeddedCta` reuses the existing theme's `cta-1` section as its embeddable target (mirroring how kitchen-sink's `ksSections` restricts to `sections: [cta-1]`). Only `heading` and `description` are populated for this instance. **This is the live test of A8:** does block 12 hold as a believable closing-CTA showcase against `Callout.astro` with the three-field set? If it renders believably, A8 is confirmed; if the three-field set genuinely cannot carry the design, a small redesign is an accepted, pre-flagged outcome — record it honestly rather than forcing a broken render.

## The convention (mirror the running exemplar)

Three-part header comment on both templates (config link / field+shape list / inline threading), shapes verbatim from the vocabulary. Read skt-5-5's `handoffs/generator-result-*.md` + a template to match the running style. Terse and accurate.

## Threading rules

- `{!! $sekAttr !!}` on the top-level element of both sections.
- `sek_text()` for text/wysiwyg and the shortcode expansion; `sek_image()` for image; the static-map helper for the map; port each `.astro`'s Tailwind + `var(--sek-*)` tokens. (Neither find-us nor callout has an `icon` field.)

## sweep-table-in-handoff (prescribed lesson — load-bearing)

- **`embeddedCta` (sections)** — array of section instances, `{handle, values: {...}}`. Confirm the shape and the `values`-nesting access against **`SectionsField.tsx`** and the kitchen-sink `ksSections` pattern before writing the loop. Access `$instance['values']['heading']`.
- **`address` / `locationMap` (compound)** — confirm `{formatted,lat,lng,placeId}` / `{lat,lng,address}` against the vocabulary + kitchen-sink compound blocks.

Embed the candidate/decision/reason sweep table in the handoff.

## Predecessor context

- **skt-5-5 + earlier section tasks** — runtime-read skt-5-5's `handoffs/generator-result-*.md` for the running convention pattern and the sweep-table precedents. `handoff-runtime-read` is authoritative.
- **skt-5-1 (scaffold)** — the static-map helper name/signature and how `sek_text()` expands shortcodes; read its handoff.
- **skt-1-3 (passed) — free shortcode route.** `GET /sek/v1/shortcodes/registered` populates the `shortcode` field's dropdown on the free site, which is what lets an editor pick `newsletterForm`'s tag. You don't call the route; you render whatever tag is stored via `do_shortcode()`. The demo tag `sek_newsletter_signup` is illustrative — `do_shortcode()` on an unregistered tag returns the raw string, which is acceptable for the static demo.

## Section registration & demo values

- **Registration:** the `find-us` and `callout` handles are already in the fieldwork post-type config's `sections:` allowlist (skt-5-1 pre-declared all twelve). Do NOT edit the post-type config — author only the two `blocks/<handle>.blade.php` + `<handle>.yaml` pairs.
- **Demo values in Phase 5:** real media/attachments do not exist yet (synthetic ids; the importer is Phase 7). Do NOT bake ids or compound content as YAML defaults — record the vocabulary's demo-content JSON in your handoff as the values the evaluator will enter at test time; you may seed simple scalar text defaults for legibility. The find-us static map, however, renders from the demo `{lat,lng,address}` coordinates entered at test time — that is the A4 mechanism and is genuinely exercised even though surrounding media is synthetic. Both templates must render correctly whether fields are empty (placeholder) or populated.

## Boundaries

Author only find-us + callout in the new theme. `embeddedCta` reuses the existing theme's `cta-1` **section** as an embed target — you may reference it, but do NOT edit `cta-1.blade.php`/`cta-1.yaml` or anything else under the existing `site/web/app/themes/sage/` theme, and do not edit the plugin. Do not run git. You do not run validations.

**In-scope override:** if the static-map helper (skt-5-1) is missing/insufficient and the fix is self-contained, fix it in scope and record as a pre-approved deviation rather than falling back to the JS Maps API — the no-key static render is the A4 requirement.

## Output

Generator-result handoff: what was implemented, files changed, the **sweep table**, deviations (any static-map helper fix, the A8 outcome — held-as-designed vs. redesigned — stated explicitly, any stored-shape correction), lessons applied (`sweep-table-in-handoff` by id with the sections/`values`-nesting evidence). State the **A4 outcome** (static map rendered with zero Maps key/JS — confirm by noting no `maps.googleapis.com` in the render path) and the **A8 outcome** (block 12 holds / needed redesign) plainly, since the documentation step closes both assumptions from your evidence. Then a process reflection to `handoffs/process-reflection-generator.md`.
