# Generator — skt-6-5: Classic PHP templates for sections 10-12 (related-articles, find-us, callout)

You are a generator authoring the final section templates of the Fieldwork showcase in the
**classic PHP** starter-kit theme — the plain-PHP **parity mirror** of the Sage Blade blocks
authored in Phase 5. The two engines render the same vocabulary; only the dialect differs. This
cluster completes the twelve-section classic kit.

Working directory: `/data/projects/wp-component-editor/`. Classic theme path: confirm from
skt-6-1's handoff (default `site/web/app/themes/fieldwork-classic/`).

## The sections (vocabulary doc sections 10, 11, 12) + the embedded cta

Read `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` sections
10-12 for the exact field lists, stored `_sek_data` shapes, and demo content. Read the matching
pinned designs: `playground/src/components/sections/starterkit/RelatedArticles.astro`,
`FindUs.astro`, `Callout.astro`.

- **related-articles** (`blocks.related-articles`) — carries **four relational fields**
  (`post-object`, `taxonomy`, `user`, `menu`). These are absent from kitchen-sink, so their
  stored shapes MUST be verified against their React field components, not kitchen-sink.
- **find-us** (`blocks.find-us`) — a `map` field stored as `{lat, lng, address}`, rendered
  **statically via `sek_static_map()`** (skt-6-1's helper) with **no Google Maps JS and no API
  key** (A4). `address.formatted` renders as a single flowing line (the Sage skt-5-6 deviation
  — the stored string carries no reliable break point; do not force a hardcoded `<br/>`).
- **callout** (`blocks.callout`) — the A8-reworked block: **`sections` + `shortcode` + `link`,
  with NO `global-section`**. Its `embeddedCta` is a `sections` field whose instances are
  accessed at `$instance['values']['<handle>']` (`SectionsField.tsx`); the shortcode expands via
  `sek_text()` → `do_shortcode()`.
- **cta** (`blocks.cta`, embed target — author it too) — the Sage kit added a theme-local `cta`
  block (handle `cta`, fields `heading` + `description`) as callout's `embeddedCta` target,
  because `global-section` is premium and cross-theme reach failed (skt-5-6 iter 2). The classic
  theme needs its own `blocks/cta.php` + `cta.yaml` embed target the same way. It is NOT in the
  top-level picker allowlist — it is resolved by handle via the `sections` field. Mirror the
  Sage `cta.blade.php`.

So this task authors **four** template+config pairs: `related-articles`, `find-us`, `callout`,
and `cta`.

## The parity discipline — cross-source-schema-parity (prescribed lesson, weight 5, load-bearing)

Each classic `blocks/<handle>.php` must be **byte-symmetric in behaviour** with its Sage Blade
twin: same field keys, same nesting depth, same helper calls, same output — differing ONLY in
dialect. A divergent key or nesting level renders blank with no compile-time signal AND breaks
the two-theme parity contract.

For each section:

1. **Runtime-read the Sage Blade block as the canonical source** —
   `site/web/app/themes/fieldwork/resources/views/blocks/<handle>.blade.php` (including
   `cta.blade.php`) — and mirror its field access exactly.
2. **Cross-check the stored shape against the source-of-truth React field component** (not the
   Blade alone, not kitchen-sink):
   - related-articles' four relational fields against `PostObjectField.tsx`, `TaxonomyField.tsx`,
     `UserField.tsx`, `MenuField.tsx` respectively — these are the ones kitchen-sink can't tell
     you;
   - callout's `embeddedCta` sections against `SectionsField.tsx` (confirm the
     `$instance['values'][...]` nesting);
   - find-us `map` as `{lat,lng,address}`.
   Blade static analysis is insufficient. **These field components live at
   `src/components/fields/` in the repo-root editor source (e.g.
   `src/components/fields/PostObjectField.tsx`, `.../SectionsField.tsx`) — NOT under
   `site/web/app/plugins/`.**
3. The header comment's field/data-shape list must match the vocabulary doc + the Sage twin
   verbatim.

Embed a **candidate/decision/reason parity table** in your handoff: one row per section/field
(all four relational fields get their own rows), naming the field, the Sage Blade line mirrored,
the React component verified against, the confirmed shape, and the PHP access pattern used. The
evaluator re-greps field access across the Blade/PHP pair.

## Dialect translation rules

- `{!! sek_text($x) !!}` → `<?= sek_text($x) ?>`; `{{ $x }}` → `<?= esc_html($x) ?>` (match Sage
  escaping per field).
- `@foreach` → `<?php foreach (…): ?>` … `<?php endforeach; ?>`; `@if` → `<?php if (…): ?>` …
  `<?php endif; ?>`.
- **`$sekAttr` on the top-level element:** `<section<?= $sekAttr ?>>` — pre-escaped, own leading
  space; do NOT `esc_attr()` or add a space. Missing it silently breaks preview fragment-swap.
- Helpers: `sek_text()` (text/wysiwyg/shortcode/link-label), `sek_image()` (image),
  `sek_static_map()` (find-us map), `icon()` for icon fields. Links read inline as
  `$data['field']['url']` / `['label']` (no `sek_url`).

## Block-include contract

Each block is included with **only `$data` and `$sekAttr` in scope**. Do not reference any other
variable — the preview path will not provide it. (The embedded `cta` is rendered through the same
section-render path, so `cta.php` also reads only `$data`/`$sekAttr`.)

## Cluster-specific gotchas

- **The four relational fields are the load-bearing parity risk.** Each has a distinct stored
  shape; verify each against its own `.tsx` component and mirror the Sage related-articles
  template exactly. A wrong key on any of the four renders that field blank silently.
- **callout is A8 — no `global-section`.** Confirm the classic callout holds only `sections` +
  `shortcode` + `link`; grep your authored files for `global-section` (expect zero field usage).
  The `embeddedCta` sections resolve the theme-local `cta` block by handle.
- **find-us is A4 — static map, no key.** `sek_static_map()` renders `{lat,lng,address}` as a
  deterministic inline card with zero Google Maps JS/key; `address.formatted` as a single line.
  Do not introduce any `maps.googleapis.com` / `google.maps` / API-key read.
- **Icon reconciliation** continues: mirror the Sage side's resolution (map / extend the theme
  manifest + rebuild — never hand-edit the sprite, `schema-generation-invariant` / render per
  design); `icon()` degrades gracefully on an unknown symbol.
- **`@relume` max-width classes** were converted to arbitrary rem on the Sage side (find-us:
  `max-w-[72rem]`, callout: `max-w-[64rem]`) — mirror the converted forms.
- **Rebuild + commit the compiled CSS in the same pass (deliverable checklist item).** A new
  template that introduces Tailwind classes not already present in `public/css/app.css` renders
  unstyled from the committed (stale) CSS. Run `npm run build:css` and commit the refreshed
  `public/css/app.css` in the **same pass** as the templates — do not leave it for the browser
  gate to catch (the skt-6-2 iter-1 failure was exactly a missed rebuild).

## Predecessor: skt-6-1 (scaffold) + skt-6-2/6-3/6-4 (cluster precedent) + the Sage twins

Runtime-read skt-6-1's handoff (theme path, helpers incl. `sek_static_map()`, render loop +
block-include contract), skt-6-2/6-3/6-4's `handoffs/generator-result-*.md` (the classic dialect
+ parity-table precedent + icon reconciliations), and, per section, the Sage
`blocks/<handle>.blade.php` (incl. `cta.blade.php`) + the skt-5-6 authoring handoff (find-us,
callout, cta) and skt-5-5 (related-articles). `handoff-runtime-read`: these are authoritative
over task-creation-time assumptions.

## Live crucible — in-scope fixes

If adding/previewing these sections surfaces a latent preview/plugin bug (the embedded-section
render path for `callout`→`cta` is a plausible surface — the Sage side hit an embed-target
reachability issue), fix it in scope if bounded and record it as a Deviation (`discovery-first-
scope-expansion-vs-phase-boundary-deferral`); an architectural reshape is a stop-and-surface. If
a fix touches `.ts`/`.tsx`, rebuild the bundle before any agent-browser re-check (`bundle-
rebuild-precondition-for-typescript-regressions`). Use **agent-browser**, not Playwright
(`live-user-reproductions-belong-to-agent-browser-not-playwright`).

## Section registration & demo values

- **Registration:** `related-articles`, `find-us`, `callout` are already in the classic theme's
  allowlist (skt-6-1 owns it). `cta` is the embed-only target — it is NOT in the top-level
  allowlist and you must NOT add it there (it is resolved by the `sections` field by handle,
  matching the Sage kit). Do NOT edit the post-type config. Author the four
  `blocks/<handle>.php` + `<handle>.yaml` pairs (related-articles, find-us, callout, cta).
- **Demo values:** record the vocabulary's demo-content JSON in your handoff; do NOT bake
  attachment ids or compound/relational content as YAML defaults; simple scalar text defaults
  are fine. Every template renders correctly whether its fields are empty or populated.
- **Manual smoke-test envelope:** when hand-building a `_sek_data` payload for a `wp eval` smoke
  test, follow `.context/praxis/specs/starterkit-themes/conventions/classic-sek-data-smoke-test.md`
  — `wp_json_encode` the value before `update_post_meta` (the plugin reads it with `json_decode`),
  and give each section record the full `{id, handle, templatePath, values}` envelope (`render.php`
  reads `templatePath` directly, with no handle→config lookup).

## Boundaries

Author only these sections (+ the cta embed target) in the classic theme. Do not edit
`site/web/app/themes/sage/` or `site/web/app/themes/fieldwork/`. Plugin edits are allowed ONLY
as bounded in-scope preview-bug fixes recorded as Deviations. Do not run git. You do not run the
validation gates (you do run agent-browser during implementation to confirm parity + the
callout→cta embed).

## Output

Generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): what was
implemented, files changed (four template+config pairs), the **parity table** (per section/field
— all four relational fields get rows, plus the callout `embeddedCta` nesting and the find-us
map), deviations (icon reconciliations, any stored-shape correction, the callout→cta embed
approach, any in-scope preview fix), lessons applied (enumerate `cross-source-schema-parity` by
id with concrete evidence). Note explicitly that this task completes the twelve classic
templates (+cta) and that A4/A8's classic-side mirror renders (find-us static, callout
three-field set), feeding skt-6-review's A3/A4/A6/A8 closure. Then a process reflection to
`handoffs/process-reflection-generator.md`.
