# Generator Result — ds-3-1: Field-reference generator

## What was implemented

The build-time engine that derives the field-types reference from
`section.schema.json` rather than hand-maintaining it, plus the safety gate that
keeps the committed output in sync with its input.

Four moving parts:

1. **Pure generation module** (`generate.mjs`) — exported pure functions
   (`computeFragments`, `deriveBaseProperties`, `writeFragments`,
   `generateFromSchema`, `fragmentFileName`) guarded by an
   `import.meta.url === pathToFileURL(process.argv[1]).href` main-module check,
   mirroring the pure-module + main-guard discipline of the main repo's
   `scripts/generate-tokens.mjs`. It reads the committed schema, walks each
   `SectionConfigField.oneOf` arm, subtracts the common base properties, and
   emits one fragment string per field type.

2. **Thin Astro integration** (`integration.mjs`) — hooks `astro:config:setup`
   (verified against the installed astro@7 source, see Deviations/Lessons),
   which runs on every command (`dev` | `build` | `preview` | `sync`), so
   fragments are (re)emitted before the content build reads their imports on
   BOTH `astro dev` and `astro build`. It also registers the schema as a
   watch file so `astro dev` re-emits on schema change. All logic lives in the
   pure module; the integration only resolves, calls, writes, and logs.

3. **Freshness guard** (`scripts/check-field-reference.mjs`) — regenerates
   fragments in memory from the committed schema, compares against the committed
   `_generated` tree (missing / orphaned / content-drift), `exit(1)` on drift
   with a re-run-the-generator message, `exit(2)` if generation itself throws.
   Mirrors the structure of the main repo's `scripts/check-schema-freshness.js`.
   It guards docs output vs committed input only — it does NOT re-run upstream
   `generate:schema`.

4. **Vitest unit tests** (`generate.test.ts`) — hermetic fixture-schema-in /
   fragment-out tests for the three prescribed cases plus a real-schema
   completeness block.

**Key design decisions:**

- **Fragment format & location.** Fragments are emitted as `<type>.mdx` files
  under `docs-site/src/lib/field-reference/_generated/` — outside Starlight's
  `src/content/docs/` routed content collection (so they can never become or
  shadow pages), with a leading-underscore directory as belt-and-suspenders.
  The do-not-edit header is an MDX comment (`{/* … */}`, not `<!-- … -->`, which
  MDX does not support) naming the owning generator, the source schema arm, and
  the regenerate command. **ds-3-2 imports fragments from this directory; the
  file-naming convention is `<field-type>.mdx` (e.g. `select.mdx`,
  `global-section.mdx`, `tab.mdx`).**

- **Fragment shape.** `### \`<type>\`` heading (h3, so it nests under a page's
  h1/h2 without collision), an optional arm-level description paragraph (emitted
  ONLY when the schema arm carries a root `.description` — see the `tab` note
  below), a `**Premium**` tier label for allowlisted types, then either a
  four-column options table (`Option | Type | Required | Description`) or
  `_No configuration options._` for header-only types.

- **Base-property subtraction is schema-derived, not COMMON_OPTION_HANDLES.**
  `deriveBaseProperties` computes the set of properties present in ≥90% of arms
  (currently the 8 props present in 100% of arms: `adornment, description,
  handle, label, showWhen, triggersPreviewRefresh, type, validation`), so it
  self-adjusts if the base set grows upstream. `type` is force-added (the
  discriminator const). This is the plan-citation correction from
  `schema-input-notes.md` — `COMMON_OPTION_HANDLES` (`showWhenField` /
  `showWhenValue` / …) are editor-form handles that do not match schema property
  names and were NOT used.

- **Two option shapes handled by walking, not by following `options.$ref`
  alone.** For each non-base arm property: if it is `options` and `$ref`s a
  `*FieldOptions` definition, the target's properties are EXPANDED into rows
  (required from the target's own `required`); every other remaining property
  (inline config: `sections`, `multiple`, `fields`, `value`, `placeholder`) is
  emitted as a row of its own (required from the arm's `required`). Tabs and
  repeater carry BOTH an inline `fields` prop and an expanded `options` ref —
  merged into one table, sorted by option name for determinism.

- **Union types rendered with " or " (never a raw `|`)** and pipes escaped in
  cells, so union/array types never break the Markdown table.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/lib/field-reference/generate.mjs`
  — NEW. Pure generation module (schema read, base-prop derivation, arm walk,
  fragment render, write) + standalone main guard.
- `/data/projects/wp-component-editor/docs-site/src/lib/field-reference/integration.mjs`
  — NEW. Thin Astro integration hooking `astro:config:setup`.
- `/data/projects/wp-component-editor/docs-site/scripts/check-field-reference.mjs`
  — NEW. Freshness guard (exit 0 / 1 / 2).
- `/data/projects/wp-component-editor/docs-site/src/lib/field-reference/generate.test.ts`
  — NEW. Vitest unit tests: select / optionless / children + real-schema
  completeness facts (16 tests, all pass with the pre-existing smoke test).
- `/data/projects/wp-component-editor/docs-site/src/lib/field-reference/_generated/*.mdx`
  — NEW. **43 fragments**, one per `SectionConfigField.oneOf` arm. Directory:
  `docs-site/src/lib/field-reference/_generated/`. Naming: `<field-type>.mdx`.
  (This is the path + convention ds-3-2 imports from.)
- `/data/projects/wp-component-editor/docs-site/astro.config.mjs`
  — MODIFIED. Added `import fieldReferenceIntegration` and prepended
  `fieldReferenceIntegration()` to the existing `integrations:` array (kept
  `starlight({...})` and its options intact; no `site` key added).
- `/data/projects/wp-component-editor/docs-site/package.json`
  — MODIFIED. Added `generate:field-reference` and `check:field-reference`
  scripts.

## Completeness reconciliation (enumerate-then-reconcile)

Two independent enumerations were run and are **set-equal**: the runtime
`SectionConfigField.oneOf` arm set (resolving the one bare-`$ref` arm) and
`ALL_KNOWN_FIELD_TYPES` in `src/components/fields/FieldRenderer.tsx`. Both are
**43 types with zero symmetric difference** (`only in schema: []`, `only in
ALL_KNOWN_FIELD_TYPES: []`). Every distinct arm reconciles to exactly one
disposition below.

**Critical correction to the static context.** `schema-input-notes.md` listed
`null` as a field type and claimed `tab` is "NOT a top-level SectionConfigField
arm." Both are wrong against the live schema. There is **no `null` field type**:
arm index 20 is a bare `{"$ref": "#/definitions/TabFieldConfig"}` whose
`type.const` is `"tab"`. The note's `null` was a jq `-r` artefact (JSON `null`
printed as the literal string "null" when `.properties.type.const` is absent on
a bare-`$ref` arm). The real 43rd type is `tab`, and it reconciles cleanly
against `ALL_KNOWN_FIELD_TYPES` (which contains `tab`, not `null`). The generator
resolves bare-`$ref` arms, so `tab` is emitted correctly. This is exactly the
class of drift the "live schema is authoritative" instruction and the
enumerate-then-reconcile lesson exist to catch.

Dispositions:

- **Options-bearing fragment (expanded `*FieldOptions` and/or inline config
  rows) — 33 types:** `number, textarea, range, select, radio, checkbox,
  button-group, color, calendar, time, datetime, date-range, icon, block-padding,
  link, address, map, location, gallery, post-object, taxonomy, user, menu,
  wysiwyg, oembed` (options.$ref expanded); `tabs, repeater` (inline `fields` +
  expanded options); `tab` (inline `fields`); `children` (inline `sections`,
  `multiple`); `sections`, `section-picker` (inline `sections`); `hidden`
  (inline `value`); `shortcode` (inline `placeholder`).
- **Header-only (optionless) fragment — 10 types:** `text, email, password,
  url, switch, image, file, auto-uuid, migration-path, global-section`. Each
  emits the type-name heading + `_No configuration options._` with zero rows
  (intentional, not missing — hand prose carries the page).
- **Documented exclusions — 0.** No arm was dropped.
- **`tab` vs `tabs`:** `tab` (TabFieldConfig) IS a top-level arm here and gets
  its own fragment; `tabs` is the wrapper with an inline `fields: TabFieldConfig[]`
  row. Both reconciled explicitly; neither dropped.
- **Premium tier label:** `global-section` (the one-entry allowlist) carries a
  `**Premium**` label only — no build-flag / feature-flag / `global.yaml` /
  licensing exposition.
- **Arm-level description:** only `tab` (TabFieldConfig) carries a root
  `.description` in the committed schema; its fragment includes it. All other 42
  arms carry none, so the defensive-read path emits no description for them
  (confirmed with `jq`: 0 arms have a top-level `.description`, 0 have
  `.properties.type.description`).

## Deviations

- **Integration hook: `astro:config:setup`.** The prompt left the exact hook to
  verification. I confirmed against the installed source
  (`docs-site/node_modules/astro/dist/types/public/integrations.d.ts`, lines
  316–331): `astro:config:setup` receives `{ command, logger, addWatchFile, … }`
  and runs on `dev | build | preview | sync`, making it the correct single hook
  to re-emit on both `astro build` and `astro dev`. A green `npm run build`
  logged `[sek-field-reference] emitted 43 field-type fragment(s)`, confirming
  the hook fired.
- **`null` → `tab` correction** (see Completeness reconciliation) — a departure
  forced by the live schema over the static-context snapshot.
- **Added two package.json scripts** (`generate:field-reference`,
  `check:field-reference`) — in-scope wiring so the do-not-edit header and
  freshness message reference a real command.
- No read-only-file bug fixes were needed; the main-repo sources are untouched.
- Otherwise matched the brief.

## Coordination notes

- **ds-3-2 (mechanism proof) and content phases (ds-6-1, ds-8-1) consume this
  output.** The import contract they depend on: fragments at
  `docs-site/src/lib/field-reference/_generated/<field-type>.mdx`, MDX with a
  leading `{/* … */}` comment, an h3 type-name heading, and a GFM options table
  or `_No configuration options._`. ds-3-2 owns resolving the exact MDX include
  mechanism (e.g. `import Content from '…/select.mdx'`); this task guarantees a
  stable, importable, non-routed location and naming.
- **Upstream schema ownership unchanged.** The freshness check deliberately does
  NOT re-verify `section.schema.json`; that remains the main repo's
  `npm run check:schema` responsibility.

## Acceptance-gate self-checks (all pass)

1. `cd docs-site && npm run build` → exit 0; `_generated` contains 43 fragments
   (verified against the runtime arm enumeration, not the hardcoded number).
2. `cd docs-site && npm test` → 16 tests pass, including select / optionless /
   children cases.
3. **Idempotence** — a second generator run produced byte-identical output
   (sha256 of all fragments diff = empty). A fresh `npm run build` re-emitted the
   same 43 fragments.
4. **Freshness gate** — exit 0 on the clean tree; a one-line perturbation of
   `select.mdx` → exit 1 with the re-run message; regenerate → exit 0 again.
5. **Completeness** — reconciliation table above; 43 arms → exactly one
   disposition each; independent enumerations set-equal.
6. `git status` (docs-site, excluding gitignored `node_modules/`, `dist/`) shows
   only: `M astro.config.mjs`, `M package.json`, and the new untracked
   `scripts/` + `src/lib/field-reference/` trees. No skin/sidebar/site changes.

## Lessons applied

- **`schema-generation-invariant`** — the `_generated` tree is a script-emitted
  committed artefact guarded by `check-field-reference.mjs`; fragments carry a
  do-not-edit header naming the owning generator + source; the generator prunes
  orphan fragments and emits deterministically (sorted types, sorted rows, no
  timestamps). Idempotence proven mechanically: second run = zero byte changes.
- **`enumerate-then-reconcile-for-completeness-contracts`** — enumerated field
  types two independent ways (runtime `oneOf` arms AND `ALL_KNOWN_FIELD_TYPES`),
  proved set-equality (43 = 43, empty symmetric difference), and dispositioned
  every distinct arm (33 options / 10 header-only / 0 exclusions) including the
  explicit `tab`-vs-`tabs` reconciliation. The inventory floor (the note's
  43-value list) was NOT trusted — re-enumeration caught the `null`/`tab` gap.
- **`verify-framework-specifics-against-installed-source`** — the Astro hook was
  read from `docs-site/node_modules/astro/dist/types/public/integrations.d.ts`,
  not from memory or WebFetch; confirmed firing via the green-build log line.
- **`test-failures-never-out-of-scope`** — the full `npm test` (16 tests incl.
  the pre-existing smoke test) and `npm run build` both run green; nothing left
  red or caveated.
- **`astro-underscore-prefix-excludes-pages-routing`** (placement) — fragments
  emitted to `src/lib/field-reference/_generated/`, outside the routed
  `src/content/docs/` collection; the build produced 34 pages with no route for
  the fragments (no leak into `dist/`).
- **`spec-assumption-verification`** — verified the static-context assumptions
  (`null` type, `tab` not top-level, "no arm-level descriptions") against the
  live schema with `jq` before relying on them; two were false and corrected.
