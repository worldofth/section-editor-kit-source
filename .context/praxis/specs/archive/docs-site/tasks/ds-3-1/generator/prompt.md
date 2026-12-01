# Generator — ds-3-1: Field-reference generator (Astro integration + pure module + freshness check)

You are a generator building the engineering spine of the docs site: a build-time generator that
reads the committed `section.schema.json` and emits one Markdown/MDX fragment per field type into a
segregated `_generated` directory, so the field-types reference is derived from source rather than
hand-maintained. This is the spec's drift-resistance centre of gravity — the generated fragment is
a script-emitted artefact guarded by a freshness check, never hand-edited. This is an ESM
build/codegen module plus a thin Astro integration and a freshness guard: no React, no JSX, no
plugin runtime code.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## What this task accomplishes

The docs site's field-types reference must document every one of the 43 field types with an
options table generated from the schema, so it can never drift from what SEK actually ships. This
task builds that generator. The next task (ds-3-2) proves the mechanism by including one generated
fragment under hand-authored prose; the content phases (ds-6-1 dev track, ds-8-1 reference
catalogue) consume the fragments for all types. You build the machine and its safety gate; you do
NOT author documentation prose or wire per-type pages (that is ds-3-2 and the content phases).

Read the static context file `generator/schema-input-notes.md` first — it is the verified shape of
the schema input, the common-property subtraction set, the option shapes, the optionless types, and
the premium allowlist, plus the correction to the plan's `COMMON_OPTION_HANDLES` citation. Treat the
live schema as authoritative over the snapshot and re-extract exact shapes with `jq` at runtime.

## Deliverables

Create these under `docs-site/`. Exact filenames/placement are yours to choose within the stated
constraints — record the choices in your handoff.

1. **`docs-site/src/lib/field-reference/generate.mjs`** — the pure generation module. Exported pure
   functions (e.g. a `computeFragments(schema, { premiumAllowlist })` that returns an in-memory map
   of `type → fragment string`, plus a small `writeFragments(outDir, fragments)`), guarded by an
   `import.meta.url === pathToFileURL(process.argv[1]).href` main-module check so it can be run
   standalone AND imported by tests without executing. Mirror the pure-module + main-guard
   discipline of `scripts/generate-tokens.mjs` (read it at runtime for the exact shape).

2. **`docs-site/src/lib/field-reference/integration.mjs`** — a thin Astro integration wrapping the
   module, hooking the build lifecycle so the fragments are (re)emitted on both `astro build` and
   `astro dev`. Keep it thin: it resolves the schema path, calls the module's pure functions, and
   writes the fragments. Confirm the exact integration hook name and signature against the
   **installed** `astro` source under `docs-site/node_modules/astro` (see "Framework specifics"
   below) — do not guess the hook from memory.

3. **`docs-site/scripts/check-field-reference.mjs`** — the freshness guard. Regenerate the fragments
   to a temp dir from the committed `section.schema.json`, deep-compare (key-sorted normalise)
   against the committed `_generated` fragments, `exit(1)` on drift with a message directing the
   reader to re-run the generator, `exit(2)` if generation itself fails. Mirror the *structure* of
   `scripts/check-schema-freshness.js` (read it at runtime). See "Freshness semantics" — this guards
   the docs generator's own output against its committed input; it does NOT re-run upstream
   `generate:schema`.

4. **`docs-site/src/lib/field-reference/generate.test.ts`** — vitest unit tests (see "Unit tests").
   Test files are TypeScript and are picked up by the docs-site vitest default globs
   (`**/*.{test,spec}...`, node environment); a `.ts` test importing the `.mjs` module is fine.

5. **The `_generated` fragment tree** — one fragment per field type, emitted by running the
   generator, each carrying a do-not-edit header (see "Placement" and "schema-generation-invariant").

6. **Wiring in `docs-site/astro.config.mjs`** — add the integration to the existing `integrations:`
   array. See "Predecessor Output" — the array already holds `starlight({...})`; **add**, do not
   replace.

## The input contract

Read `generator/schema-input-notes.md` for the full detail; the load-bearing points:

- The union is at `.definitions.SectionConfigField.oneOf` — **`oneOf`, NOT `anyOf`**. 43 arms,
  each keyed by `properties.type.const`.
- **Subtract the common base properties** — `handle, label, description, type, showWhen, adornment,
  triggersPreviewRefresh, validation` (schema property names). Derive this set from the schema
  itself (e.g. the properties present across (nearly) all arms) so it stays correct if the base set
  grows upstream, and confirm against the live schema. **Do NOT subtract by
  `COMMON_OPTION_HANDLES`** from `FieldRenderer.tsx` — those are editor-form handles
  (`showWhenField`/`showWhenValue`/…) and do not match the schema property names; the plan's
  citation of that list "for props to subtract" is wrong for this purpose (schema-input-notes.md
  §"the common-property subtraction set" is the correction).
- **Two option shapes**: an arm may carry `options.$ref` (walk the referenced `*FieldOptions`
  definition's `properties` for the rows) OR carry configuration as inline sibling properties
  outside `options` (`children` adds `sections`/`multiple`; also `sections`, `hidden`, `shortcode`,
  `tabs`, `repeater`). Do NOT follow `options.$ref` alone — walk each arm's full property set minus
  the base set, so inline config props are captured.
- **Optionless types** (~11: `text`, `email`, `password`, `url`, `hidden`, `auto-uuid`, `null`, …)
  emit a **header-only fragment** (the type name — and an arm-level description only if the schema
  carries one; see the "Descriptions" caveat below — with zero option rows) — the page is carried
  by hand prose. A header-only fragment is intentional, not missing.
- **Each option row** carries: option name, type, enum values if any, required flag (from the
  target's `required` array), and the option's `description` string. Assert descriptions and enum
  values survive into the emitted fragment (the `select` unit test checks exactly this).
- **Descriptions caveat (read `generator/schema-input-notes.md` §"Descriptions").** Spec Data Models
  mentions a "type-level description", but at authoring **no arm carries an arm-level `.description`
  or a `.properties.type.description`** — the only descriptions are **per-option**, plus a per-arm
  `description` *property* that is the field's *help text* (part of the base set you subtract). So
  the fragment header is the **type name**, plus an arm-level `.description` **only if the committed
  schema provides one** (read it defensively — include when present, do not invent it, do not reach
  for the TS `FieldType` JSDoc which the docs build cannot see). The "what this field type is" prose
  is hand-authored on the page (ds-3-2/content phases), not generated. Confirm the description
  situation against the live schema with `jq` before relying on either shape.
- **Premium allowlist `['global-section']`** — `global-section` is already an arm in the committed
  schema; mark its fragment as premium-tier via the one-entry allowlist. This is a product-tier
  label only: the fragment must carry NO exposition of build flags, feature-flag groups,
  `global.yaml` gating, cross-plugin mechanics, or a licensing layer.

## Completeness contract — enumerate then reconcile (lesson `enumerate-then-reconcile-for-completeness-contracts`)

"Every field type has a fragment" is a completeness contract, and completeness cannot be certified
by expanding an inventory — the inventory is a floor whose gaps are invisible to any
inventory-anchored check. Enumerate the distinct field types **independently** (the runtime
`SectionConfigField.oneOf` `type.const` set AND `ALL_KNOWN_FIELD_TYPES` in `FieldRenderer.tsx`), and
reconcile **every distinct arm row-by-row** to exactly one disposition: an emitted options-bearing
fragment, an emitted header-only (optionless) fragment, or an explicit documented exclusion with a
reason. Record the reconciliation (type → disposition) in your handoff as the completeness evidence
— a sample does not certify the contract. Reconcile the `tab`-vs-`tabs` difference explicitly
(`tab` is a nested layout sub-type in `ALL_KNOWN_FIELD_TYPES`, not a top-level `SectionConfigField`
arm) rather than silently dropping it. A distinct arm with no disposition is an unfinished
deliverable.

## schema-generation-invariant (lesson `schema-generation-invariant`)

The `_generated` fragments are a script-emitted committed artefact guarded by a freshness gate.
Never hand-edit a fragment "to fix it quickly" — always regenerate by running the generator, which
emits every fragment in sync. **Idempotence is the mechanical proof of no hand-drift**: a second
generator run must produce byte-identical output (zero `git status` lines). Design for this — no
embedded run timestamps that re-stamp on every run, stable key/row ordering, deterministic
serialisation. Each fragment carries a do-not-edit header naming the generator that owns it and the
committed input it derives from. The freshness check (deliverable 3) is the enforcement teeth.

## Placement of `_generated` (lesson `astro-underscore-prefix-excludes-pages-routing`)

The fragments must live where they are **imported**, not where they would be **routed**. Astro drops
`_`-prefixed segments under `src/pages/` from routing — but this project has no `src/pages/`;
Starlight routes entirely through the `src/content/docs/` content collection. Do NOT emit fragments
into routed content space (`src/content/docs/`) where they would become (or shadow) pages; place the
`_generated` tree as importable assets outside the routed collection (e.g. under
`src/lib/field-reference/_generated/` or a sibling `src/generated/`), so ds-3-2 and the content
phases import them into hand-authored pages. Record the chosen path in your handoff — ds-3-2 depends
on it. (ds-3-2 owns resolving the exact MDX include mechanism; you own emitting fragments to a
stable, importable, non-routed location.)

## Freshness semantics — guard docs output vs committed input, not the upstream schema

Your `check-field-reference.mjs` regenerates the fragments from the **committed**
`section.schema.json` and compares against the committed `_generated` tree — it fails when the
fragments drift from what the generator would emit for the current committed schema. It does **not**
regenerate or re-verify `section.schema.json` itself: schema freshness is owned upstream by the main
repo's `npm run check:schema` gate. Your check's only job is "do the committed fragments match a
fresh generation from the committed schema?" Exit 1 on drift (with a re-run-the-generator message),
exit 2 if generation fails.

## Unit tests

Cover at least three cases (the spec's Testing Strategy):

1. **An options-bearing type — `select`.** Assert the emitted fragment includes each option row
   with its `description` text preserved and enum values surfaced (the `SelectFieldOptions` shape).
2. **An optionless type.** Assert a header-only fragment is emitted (not skipped) carrying the type
   name and **zero option rows**. Do NOT assert a type-level description for this case — the schema
   carries none today (see the Descriptions caveat); assert the header/type-name and the empty
   options table. If your fixture schema gives the arm an `.description`, you may additionally assert
   it surfaces, but the real optionless arms have none.
3. **A non-`options` config type — `children`.** Assert the inline config props (`sections`,
   `multiple`) are captured AND the base props (`handle`, `label`, `showWhen`, `adornment`,
   `triggersPreviewRefresh`, `validation`, `type`) are subtracted (absent from the rows).

Prefer a small fixture-schema-in / expected-fragment-out shape so the tests are hermetic and do not
depend on the full committed schema; if you assert against the real schema, key on stable
type-level facts, not on volatile row counts.

## Predecessor Output — the live state you build on

Read the current state before editing; do not assume the plan's predictions.

- **`docs-site/astro.config.mjs`** currently registers a single integration —
  `starlight({ title, customCss: ['./src/styles/skin.css'], sidebar: [ …7-part spine… ] })` — inside
  `integrations: [ ... ]`. `customCss` (ds-1-2) and the sidebar (ds-2-1) are live and are NOT yours
  to touch. **Add** your integration to the `integrations:` array; keep `starlight(...)` and its
  options intact. Do not add a `site` key (deferred to Phase 9).
- **Isolated sub-package.** `docs-site/` carries its own `node_modules`/`package-lock.json` — resolved
  `astro@7.3.2`, `@astrojs/starlight@0.42.0` (an isolated version, a pre-approved A5 deviation from
  Phase 1). If `docs-site/node_modules` is absent in your session, run `cd docs-site && npm install`
  before building. Astro 7's integration hook API is what you target — confirm against the installed
  source, not against older Astro memory.
- **Vitest** is configured at `docs-site/vitest.config.ts` (node environment, default test globs, no
  explicit `include`). Your `.ts` test placed anywhere under `docs-site/` matching the default glob
  is picked up by `cd docs-site && npm test`.
- The schema input `section.schema.json` and the mirrored pattern sources (`generate-tokens.mjs`,
  `check-schema-freshness.js`, `FieldRenderer.tsx`) live in the **main repo** (read-only for this
  task); the docs generator reads the schema by a path that resolves from the docs build (the whole
  repo is checked out at build time). Resolve and record that path.

## Framework specifics — verify against installed source, not WebFetch (lesson `verify-framework-specifics-against-installed-source`)

The Astro integration hook name/signature is a version-critical, exact-identifier fact. Do NOT trust
WebFetch prose or model memory (Astro's integration API and hook names drift across majors). Read
the ground truth: the installed `docs-site/node_modules/astro` types/source for the integration hook
shape (`astro:config:setup` / `astro:build:*` / dev-server hooks), and confirm an ESM subpath's
exports with `node -e "import('astro').then(m=>console.log(Object.keys(m)))"` if needed. A green
`cd docs-site && npm run build` that emits the fragments is your confirmation the hook fired.

## How to work

- **Read before writing.** Read `generator/schema-input-notes.md`, then the live `astro.config.mjs`,
  `scripts/generate-tokens.mjs`, `scripts/check-schema-freshness.js`, and
  `src/components/fields/FieldRenderer.tsx` (for `ALL_KNOWN_FIELD_TYPES` / `COMMON_OPTION_HANDLES`).
- **Extract schema shapes with `jq`** — the schema is ~4,900 lines and exceeds the Read tool's
  limit. Do not read it whole; `jq '.definitions.SectionConfigField.oneOf[] | select(.properties.type.const=="select")'`
  and similar targeted extractions, then read the extracted output. Cite arms by `type.const`
  marker, never by line number (line numbers drift as the schema regrows).
- **Build and test to verify** before handoff: `cd docs-site && npm install` (if needed), then
  `cd docs-site && npm run build` (integration emits fragments; site builds clean) and
  `cd docs-site && npm test` (unit tests pass). Then confirm idempotence: run the generator a second
  time and confirm `git status` shows zero fragment changes. Then confirm the freshness check passes
  on the clean tree (exit 0).
- **Keep the diff single-purpose.** The generator module, integration, freshness script, test, the
  `_generated` tree, and the one-line `integrations:` addition. No skin edits, no `site` key, no
  sidebar changes, no documentation prose, no per-type page wiring (ds-3-2).
- `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from Bash. Use the Grep tool or `rg`
  directly (`rg -F` for literal-brace/metacharacter matches).

## Acceptance-gate self-checks (run before declaring done)

1. `cd docs-site && npm run build` exits 0 and the `_generated` tree contains one fragment per field
   type (43 at authoring — verify the count against the runtime arm enumeration, not this number).
2. `cd docs-site && npm test` passes, including the `select` / optionless / `children` cases.
3. **Idempotence**: a second generator run produces zero `git status` changes to the `_generated`
   tree.
4. **Freshness gate fires**: `check-field-reference.mjs` exits 0 on the clean tree; a one-character
   perturbation of a committed fragment makes it exit 1 (with a re-run message); restoring makes it
   exit 0 again. (Confirm the tripwire yourself — the evaluator re-runs it.)
5. **Completeness reconciliation** recorded in the handoff: every distinct arm → exactly one
   disposition (options fragment / header-only fragment / documented exclusion).
6. `git status` shows only the new generator files, the `_generated` tree, and the one-line
   `astro.config.mjs` integration addition (plus task-bookkeeping) — nothing under
   `docs-site/node_modules/` or `docs-site/dist/`, no skin/sidebar/site changes.

## Boundaries

You do not author documentation prose or wire per-type pages (ds-3-2 and content phases). You do not
touch the skin (`customCss`), the sidebar, or add a `site` key. You do not edit the upstream
`section.schema.json` or the main-repo pattern sources (read-only). You do not run the root project's
type-check/lint/test/php-test/build/browser gates — none cover the isolated docs package. You do not
write progress entries, update task status, or run git staging/commit commands. You do not spawn
sub-agents.

**In-scope override for primary-deliverable-blocking latent bugs**: if you discover a bug in a
read-only file that directly breaks this task's build/test, fix it in scope as a self-contained
change and record it as a Deviation (`pre_approved: true, budget_counted: false`); if it needs an
architectural reshape, stop and surface it.

## Process reflection

After completing the work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (jq schema
extraction, Astro integration-hook discovery, freshness-check wiring, idempotence debugging), not on
what you built.

## Output format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the module/integration/freshness-check/test, the `_generated` tree
   (count + the chosen non-routed path ds-3-2 will import from), and the integration wiring.
2. **Files changed** — paths with a one-line description each; **name the `_generated` directory
   path and the fragment file-naming convention explicitly** (ds-3-2 reads this handoff to resolve
   the include mechanism).
3. **Deviations** — any departure from the plan (e.g. the integration hook chosen, the fragment
   layout, any in-scope read-only-file fix). "None" if it matched the brief.
4. **Lessons applied** — enumerate each prescribed lesson by id verbatim
   (`schema-generation-invariant`, `enumerate-then-reconcile-for-completeness-contracts`) and any
   load-bearing universal (`test-failures-never-out-of-scope`,
   `verify-framework-specifics-against-installed-source`), with concrete evidence (the idempotence
   check, the reconciliation table, the installed-source hook verification).
