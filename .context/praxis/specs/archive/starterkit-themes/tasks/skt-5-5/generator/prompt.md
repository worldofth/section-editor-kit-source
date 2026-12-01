# Generator — skt-5-5: Sage sections 8-10 (event, faq, related-articles)

You are a generator authoring three section templates of the Fieldwork showcase in the Sage theme, following the commented-template convention skt-5-2 established. Each section is a Blade template + a section YAML config + demo values.

Working directory: `/data/projects/wp-component-editor/`. Theme path: confirm from skt-5-1's handoff (default `site/web/app/themes/fieldwork/`).

## The sections (vocabulary doc sections 8, 9, 10)

Read `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` sections 8-10 for field lists, stored shapes, and demo content. Pinned designs: `playground/src/components/sections/starterkit/Event.astro`, `Faq.astro`, `RelatedArticles.astro`.

- **event** (`blocks.event`) — `title` (text), `eventDate` (calendar), `doorsOpen` (datetime), `startsAt` (time), `eventRun` (**date-range**, `"start,end"` string). All date/time fields are opaque scalar strings.
- **faq** (`blocks.faq`) — `detailTabs` (**tabs**; tab handles `process`, `tech`, `handover`, each carrying `heading` (text) + `body` (wysiwyg)).
- **related-articles** (`blocks.related-articles`) — `eyebrow`, `heading` (text), `articles` (**repeater** of single-`post-object` rows, `{post: {id,title,type,url}|null}`), `tags` (**taxonomy multiple**, `[{id,name,slug,taxonomy}]`), `author` (**user**, `{id,name,avatar}|null`), `readingMenu` (**menu**, `{id,name,slug,locations}|null`).

## The convention (mirror the running exemplar)

Three-part header comment on every template (config link / field+shape list / inline threading), shapes verbatim from the vocabulary. Read skt-5-4's `handoffs/generator-result-*.md` + a template to match the running style. Terse and accurate.

## Threading rules

- `{!! $sekAttr !!}` on every section's top-level element.
- `sek_text()` for text/wysiwyg; `sek_image()` for image; port each `.astro`'s Tailwind + `var(--sek-*)` tokens. (None of these three sections has an `icon` field.)

## sweep-table-in-handoff (prescribed lesson — load-bearing)

Confirm every nested access against the source-of-truth React component; embed the sweep table.

- **`detailTabs` (tabs)** — inner fields are nested under tab-handle keys: access `$data['detailTabs']['process']['heading']`, NEVER `$data['process']['heading']`. Confirm against `TabsField.tsx` and the vocabulary legend.
- **`articles` (repeater of post-object)** — each row is `{post: {id,title,type,url}|null}`. Confirm the `post-object` shape against **`PostObjectField.tsx`** (this type is NOT in kitchen-sink — its shape traces to the .tsx component per the vocabulary's provenance ledger). Guard the `|null` case.
- **`tags` / `author` / `readingMenu`** — confirm `taxonomy`/`user`/`menu` shapes against `TaxonomyField.tsx` / `UserField.tsx` / `MenuField.tsx` respectively (all four relational types are the vocabulary's "inferred from source" shapes — verify against the components, not kitchen-sink). `tags` is an array (`@foreach`); `author`/`readingMenu` are single objects or null.

## Cluster-specific gotchas

- **Date/time formatting is a theme choice.** `eventDate`/`doorsOpen`/`startsAt`/`eventRun` are opaque scalar strings — kitchen-sink does not pin a format. Pick a sensible WP-conventional display format; name in the comment that formatting is theme-applied, not a stored shape.
- **faq renders statically with the first tab (`process`) active** — tab switching is a flagged, not-implemented interaction in the pinned design. Render the tab rail + the active panel; do not build JS tab switching.
- **Guard every `|null` relational field** — `author`, `readingMenu`, and each `articles[].post` can be null.

## Predecessor: skt-5-4 + earlier

Runtime-read skt-5-4's `handoffs/generator-result-*.md` (running convention, sweep-table precedent — especially the children/values-nesting verification, which the tabs-nesting here parallels) and skt-5-1's handoff for theme/helper facts. `handoff-runtime-read` is authoritative.

## Section registration & demo values

- **Registration:** the `event`, `faq`, and `related-articles` handles are already in the fieldwork post-type config's `sections:` allowlist (skt-5-1 pre-declared all twelve). Do NOT edit the post-type config — author only the three `blocks/<handle>.blade.php` + `<handle>.yaml` pairs.
- **Demo values in Phase 5:** real media/attachments and real relational entities do not exist yet (synthetic ids; the importer is Phase 7). Do NOT bake ids or compound/relational content as YAML defaults — record the vocabulary's demo-content JSON in your handoff as the values the evaluator will enter at test time; you may seed simple scalar text defaults for legibility. Every template must render correctly whether its fields are empty/null (placeholder) or populated.

## Boundaries

Author only these three sections in the new theme. Do not edit the existing Sage theme or the plugin. Do not run git. You do not run validations.

## Output

Generator-result handoff: what was implemented, files changed, the **sweep table** (tabs-nesting + the four relational shapes traced from .tsx called out), deviations (date/time formatting choices, static-tab render, any relational-shape correction), lessons applied (`sweep-table-in-handoff` by id with evidence). Then a process reflection to `handoffs/process-reflection-generator.md`.
