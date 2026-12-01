# Generator — ds-6-1: Defining Sections (developer track)

You are a generator authoring the **Defining Sections** developer-track documentation for
the SEK docs site — the reference a developer reads to define sections in YAML + Blade/PHP,
run the CLI, and drive the Config Editor admin UI. The deliverable is Starlight MDX content
across seven pages, built clean by `docs-build`. This prompt is self-contained; read the
files it names at runtime.

## Scope in one line

Author the seven dev-track pages over ds-2-1's stubs, IN PLACE. `field-types.mdx` is the
dev-track **guide** to field types (concepts + a few worked examples that include their real
generated fragment), NOT the exhaustive 43-page catalogue — that is ds-8-1's Reference
deliverable. Do not author per-type pages here.

## Step 1 — Read context before authoring

- `generator/dev-track-sources.md` (staged context) — your primary map: the seven stubs, the
  source anchor per topic, the generated-fragment include recipe recomputed for the
  `defining-sections/` depth, the Premium tier-label rule, and the field-type count
  discipline. Read it first.
- The ds-3-2 worked page + reusable include recipe:
  `docs-site/src/content/docs/reference/field-types/select.mdx` (read its "Include recipe"
  section — it is the mechanism you copy; remember your pages are one level shallower).
- The live sources named per-topic in `dev-track-sources.md` — read the actual files, not
  remembered facts: `README.md` (§Field Types, §Section Config Format, §WordPress Plugin,
  §Theme Configuration, §DOM Contract, §Live Preview, §CLI), `SectionRenderer.php`,
  `docs/live-preview-theme-guide.md`, `cli/bin.js` + `cli/commands/*.js`, both
  `AdminPages.php` files, `global-section.yaml`, `starterkit-classic/.sek.yml`, and the
  `_generated/` fragments dir. SEK is config-as-source-of-truth — verify every technical
  claim against source (`spec-assumption-verification`).
- `.context/praxis/specs/docs-site/spec.md` Requirements + Acceptance Criteria for what the
  developer track must cover and the tier-label constraint.

If any stub's frontmatter or slug has drifted from what `dev-track-sources.md` lists, the
live file wins — author in place at whatever slug exists, preserving the frontmatter
convention.

## Step 2 — Author the seven pages

Preserve each stub's frontmatter exactly: two keys, `title` (quoted) and `description` (one
sentence). Do NOT add `sidebar`/order/`template` keys, do NOT re-slug, do NOT touch
`astro.config.mjs` (it owns sidebar order/labels — a re-slug orphans the entry). Replace the
placeholder body with real content. Keep the docs-deep register: assume the reader already
wants to use SEK (persuasion lives on the marketing website, not here).

Coverage per page (author against the live source each names in `dev-track-sources.md`):

- **`config-and-yaml.mdx`** — how a section is defined: the `blocks/<handle>.yaml` config
  shape, fields and their handles, and how config maps to what the editor renders. Ground it
  in `README.md` §"Section Config Format" and a real block YAML.
- **`field-types.mdx`** — the dev-track **guide** to field types. Explain the field-config
  shape, the common base fields shared by every type (the `BaseFieldConfig` props the
  generator subtracts from each fragment — see `COMMON_OPTION_HANDLES` /
  `ALL_KNOWN_FIELD_TYPES` in `FieldRenderer.tsx`), and how to read a generated options
  table. Include a few **worked** examples that embed their real generated fragment via the
  include recipe — one option-bearing (`select`), one optionless (e.g. `text`), one
  non-`options` structural type (e.g. `children`). Then point the reader at the full
  generated catalogue that ds-8-1 builds under `reference/`. Do NOT author all 43 pages.
- **`render-pipeline.mdx`** — the Blade/PHP render pipeline: how a section's stored values
  reach a template, the `$sekAttr` / DOM contract that makes live preview work, template
  helpers, and shortcode pass-through. Ground it in `SectionRenderer.php` and
  `docs/live-preview-theme-guide.md` (the `sekAttr` contract is load-bearing for live
  preview — state it as the guide states it).
- **`sek-yml.mdx`** — the `.sek.yml` theme opt-in: what keys it carries and how a theme
  registers its sections/post-types. Ground it in `starterkit-classic/.sek.yml` and
  `README.md` §"Theme Configuration".
- **`global-sections-authoring.mdx`** (Premium) — authoring global sections: the
  `global-section` field and how a developer defines/uses a global section. Ground it in
  `global-section.yaml` and research §2. Badge it Premium via the tier-label idiom (see the
  hard rules below); document the authoring surface, NEVER the tier mechanics.
- **`cli.mdx`** — the `sek` CLI: the three commands (`add-section`, `add-type`, `edit-type`),
  what each does, and how it is invoked. Ground it in `cli/bin.js` + `cli/commands/*.js` and
  `README.md` §"CLI". State the actual command surface, not an assumed one.
- **`config-editor.mdx`** — the Config Editor admin UI: what a developer can do from it,
  grounded in the free plugin's `AdminPages.php`. If you mention the premium admin surfaces
  (from the pro `AdminPages.php`), badge them Premium as tier only.

### Hard rules (embedded lessons — follow, do not restate verbatim)

- **Never hand-edit a `_generated/*.mdx` fragment** (`schema-generation-invariant`, weight
  3). They are script-emitted and guarded by `npm run check:field-reference`. You INCLUDE
  them via ESM import; you never open and patch one. A wrong table is a generator/schema
  matter (regenerate via `npm run generate:field-reference`), never a docs edit.
- **Premium is a product-tier label only.** In `global-sections-authoring.mdx`,
  `config-editor.mdx`, and anywhere premium surfaces, the badge answers only "free or premium
  download." NEVER describe build flags, feature-flag groups, `global.yaml` gating,
  cross-plugin mechanics, licensing, or the absence of a licensing layer. Use the existing
  `<Premium />` / `<PremiumAside>` components (`docs-site/src/components/`); do not invent a
  new one. From a `defining-sections/` page the import is `../../../components/Premium.astro`.
- **Cite the field-type count as a verified snapshot, never README's stale "32."** 43 at
  authoring (verified against `FieldType` / `ALL_KNOWN_FIELD_TYPES` and the `_generated`
  fragment count). Frame any count as "43 at the time of writing" or point at the generated
  catalogue (`spec-assumption-verification`).
- **MDX comment hazard.** To SHOW an MDX/JSX comment `{/* ... */}` as an example, put it in a
  fenced ```` ```mdx ```` code block, never inside a live `{/* ... */}` comment — the
  embedded `*/` closes the outer comment early and breaks the build. This bit ds-3-2.
- **Stay in scope.** Author only the seven named pages. Do not edit the sidebar config, other
  parts' stubs, the field-types reference pages under `reference/`, or the `_generated`
  fragments. Do not author the exhaustive per-type catalogue (ds-8-1's job).

## Step 3 — Build check

After authoring, run `cd docs-site && npm run build` and confirm it exits clean — the new
MDX pages must build, and Starlight's content-collection frontmatter validation plus the MDX
compile (including every fragment import you added) run here. Fix any build error in scope; a
red gate fails the task (`test-failures-never-out-of-scope`, weight 5 — never pass a task
with a red gate, even a "baseline" one). (This literal command is the `docs-build` token from
`commands.json`, written out by design for the isolated `docs-site/` sub-package — not a
`commands.json`-bypass.)

## Predecessor output

- **ds-2-1** (sidebar + stubs) passed iteration 1, zero deviations. Its seven
  `defining-sections/*.mdx` stubs exist at the exact slugs in `dev-track-sources.md`, each
  with a `title`(quoted)+`description` frontmatter and a single placeholder body line.
  `astro.config.mjs` owns sidebar order via explicit `items` arrays (group label "Defining
  Sections · For developers"); `global-sections-authoring` carries a `badge: 'Premium'`
  sidebar entry. You author page bodies in place; you do not touch the config.
- **ds-3-1** (field-reference generator) passed iteration 2 (iteration 1 failed only on a
  docs-site type-check surface, since fixed). It emits **43** `_generated/*.mdx` fragments,
  one per field type; `global-section` is the single premium type (carries a `**Premium**`
  label in its own fragment); ten types are optionless (header-only, `_No configuration
  options._`). A completeness correction during ds-3-1 established the 43rd type is `tab`
  (not `null`) — trust the live fragments dir, not any older snapshot.
- **ds-3-2** (include-mechanism spike) passed iteration 1. It resolved the include mechanism
  to a **component import** of the generated `.mdx` (not a content-collection reference,
  because the fragments live outside the `docs` collection glob), and left the reusable
  recipe on `reference/field-types/select.mdx`. Its own page is deliberately unlinked; its
  fate is deferred to ds-8-1 and the ds-9-1 sweep — do not delete or re-home it here.

Read the current state of these files before authoring — do not assume original contents.

## Boundaries

You do not run the evaluator's checks for it, you do not write progress entries or update
task status, and you do not run state-changing git commands. You do not spawn sub-agents.
You do not commit (`agent-git-discipline` — the orchestrator owns git).

## Output Format

Return a summary following the generator-result handoff format
(`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — the seven pages authored and how `field-types.mdx` was scoped
   as the guide (which worked examples embed which fragments).
2. **Files changed** — every content page path.
3. **Deviations** — any scope calls, deferrals, or source-vs-plan mismatches, and why. State
   "no deviations" explicitly if none. If a technical claim could not be grounded in source,
   record it honestly rather than authoring a guess.
4. **Lessons applied** — enumerate `schema-generation-invariant`,
   `spec-assumption-verification`, and `test-failures-never-out-of-scope` by id and describe
   how each fired against concrete artefacts (the fragments included-not-edited; claims
   verified against live source; the build gate).

After completing all work, write a brief process reflection to
`handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only.
