# Generator — skt-6-4: Classic PHP templates for sections 7-9 (job-listing, event, faq)

You are a generator authoring three section templates of the Fieldwork showcase in the
**classic PHP** starter-kit theme. Each is a plain-PHP block template + a section YAML config +
demo values — the plain-PHP **parity mirror** of the Sage Blade blocks authored in Phase 5. The
two engines render the same vocabulary; only the dialect differs.

Working directory: `/data/projects/wp-component-editor/`. Classic theme path: confirm from
skt-6-1's handoff (default `site/web/app/themes/fieldwork-classic/`).

## The sections (vocabulary doc sections 7, 8, 9)

Read `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` sections 7-9
for the exact field lists, stored `_sek_data` shapes, and demo content. Read the matching
pinned designs: `playground/src/components/sections/starterkit/JobListing.astro`,
`Event.astro`, `Faq.astro`.

- **job-listing** (`blocks.job-listing`) — role/meta text fields, an apply `link`, and any
  list/repeater the vocabulary specifies (confirm the exact shape against the twin + component).
- **event** (`blocks.event`) — includes a **date-range** field stored as a `"start,end"` string
  (split on the comma; do not treat as an object), plus location/address and a CTA `link`.
- **faq** (`blocks.faq`) — `detailTabs` is a **tabs** field: inner fields are accessed at
  `$data['detailTabs']['<tab-handle>']['<field-handle>']` (nested under the tab-handle key).

## The parity discipline — cross-source-schema-parity (prescribed lesson, weight 5, load-bearing)

Each classic `blocks/<handle>.php` must be **byte-symmetric in behaviour** with its Sage Blade
twin: same field keys, same nesting depth, same helper calls, same output — differing ONLY in
dialect. A divergent key or nesting level renders blank with no compile-time signal AND breaks
the two-theme parity contract.

For each section:

1. **Runtime-read the Sage Blade block as the canonical source** —
   `site/web/app/themes/fieldwork/resources/views/blocks/<handle>.blade.php` — and mirror its
   field access exactly.
2. **Cross-check the stored shape against the source-of-truth React field component** (not the
   Blade alone, not kitchen-sink): faq `detailTabs` against `TabsField.tsx` (confirm the
   `['detailTabs']['<tab>']['<handle>']` nesting), event `date-range` as a `"start,end"` string,
   job-listing's list/repeater against its component. Blade static analysis is insufficient.
   **These field components live at `src/components/fields/` in the repo-root editor source
   (e.g. `src/components/fields/TabsField.tsx`) — NOT under `site/web/app/plugins/`.**
3. The header comment's field/data-shape list must match the vocabulary doc + the Sage twin
   verbatim.

Embed a **candidate/decision/reason parity table** in your handoff: one row per section (and per
loop/tab), naming the field, the Sage Blade line mirrored, the React component verified against,
the confirmed shape, and the PHP access pattern used. The evaluator re-greps field access across
the Blade/PHP pair.

## Dialect translation rules

- `{!! sek_text($x) !!}` → `<?= sek_text($x) ?>`; `{{ $x }}` → `<?= esc_html($x) ?>` (match Sage
  escaping per field).
- `@foreach` → `<?php foreach (…): ?>` … `<?php endforeach; ?>`; `@if` → `<?php if (…): ?>` …
  `<?php endif; ?>`.
- **`$sekAttr` on the top-level element:** `<section<?= $sekAttr ?>>` — pre-escaped, own leading
  space; do NOT `esc_attr()` or add a space. Missing it silently breaks preview fragment-swap.
- Helpers: `sek_text()` (text/wysiwyg), `sek_image()` (image), `icon()` for icon fields. Links
  read inline as `$data['field']['url']` / `['label']` (no `sek_url`).

## Block-include contract

Each block is included with **only `$data` and `$sekAttr` in scope**. Do not reference any other
variable — the preview path will not provide it.

## Cluster-specific gotchas

- **faq `detailTabs` is a tabs field — the load-bearing nesting.** Access inner fields at
  `$data['detailTabs']['<tab-handle>']['<field-handle>']`, mirroring exactly what the Sage faq
  template did (verified against `TabsField.tsx`). A wrong nesting level renders blank silently.
- **event `date-range`** is a single `"start,end"` string — `explode(',', …)` and format each
  end; do NOT treat it as an object or a dual `range` band. Confirm the format against the Sage
  event template + the vocabulary.
- **Icon reconciliation** continues (event/job-listing/faq demo icons): mirror the Sage side's
  resolution (map / extend the theme manifest + rebuild — never hand-edit the sprite,
  `schema-generation-invariant` / render per design); `icon()` degrades gracefully on unknown.
- **`@relume` max-width classes** were converted to arbitrary rem on the Sage side — mirror the
  converted forms.
- **Rebuild + commit the compiled CSS in the same pass (deliverable checklist item).** A new
  template that introduces Tailwind classes not already present in `public/css/app.css` renders
  unstyled from the committed (stale) CSS. Run `npm run build:css` and commit the refreshed
  `public/css/app.css` in the **same pass** as the templates — do not leave it for the browser
  gate to catch (the skt-6-2 iter-1 failure was exactly a missed rebuild).

## Predecessor: skt-6-1 (scaffold) + skt-6-2/6-3 (cluster precedent) + the Sage twins

Runtime-read skt-6-1's handoff (theme path, helpers, render loop + block-include contract),
skt-6-2/6-3's `handoffs/generator-result-*.md` (the classic dialect + parity-table precedent +
any icon reconciliation), and, per section, the Sage `blocks/<handle>.blade.php` + its skt-5-4
authoring handoff (job-listing) and skt-5-5 (event, faq). `handoff-runtime-read`: these are
authoritative over task-creation-time assumptions.

## Live crucible — in-scope fixes

If adding/previewing these sections surfaces a latent preview/plugin bug, fix it in scope if
bounded and record it as a Deviation (`discovery-first-scope-expansion-vs-phase-boundary-
deferral`); an architectural reshape is a stop-and-surface. If a fix touches `.ts`/`.tsx`,
rebuild the bundle before any agent-browser re-check (`bundle-rebuild-precondition-for-
typescript-regressions`). Use **agent-browser**, not Playwright
(`live-user-reproductions-belong-to-agent-browser-not-playwright`).

## Section registration & demo values

- **Registration:** the `job-listing`, `event`, `faq` handles are already in the classic
  theme's allowlist (skt-6-1 owns it). Do NOT edit the post-type config — author only the three
  `blocks/<handle>.php` + `<handle>.yaml` pairs.
- **Demo values:** record the vocabulary's demo-content JSON in your handoff; do NOT bake
  attachment ids or compound content as YAML defaults; simple scalar text defaults are fine.
  Every template renders correctly whether its fields are empty or populated.
- **Manual smoke-test envelope:** when hand-building a `_sek_data` payload for a `wp eval` smoke
  test, follow `.context/praxis/specs/starterkit-themes/conventions/classic-sek-data-smoke-test.md`
  — `wp_json_encode` the value before `update_post_meta` (the plugin reads it with `json_decode`),
  and give each section record the full `{id, handle, templatePath, values}` envelope (`render.php`
  reads `templatePath` directly, with no handle→config lookup).

## Boundaries

Author only these three sections in the classic theme. Do not edit `site/web/app/themes/sage/`
or `site/web/app/themes/fieldwork/`. Plugin edits are allowed ONLY as bounded in-scope
preview-bug fixes recorded as Deviations. Do not run git. You do not run the validation gates
(you do run agent-browser during implementation to confirm parity).

## Output

Generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): what was
implemented, files changed, the **parity table** (per section/loop/tab: Sage line mirrored,
React component verified, confirmed shape, PHP access — call out the faq `detailTabs` tabs-
nesting and the event `date-range` string format explicitly), deviations (icon reconciliations,
any stored-shape correction, any in-scope preview fix), lessons applied (enumerate
`cross-source-schema-parity` by id with concrete evidence). Then a process reflection to
`handoffs/process-reflection-generator.md`.
