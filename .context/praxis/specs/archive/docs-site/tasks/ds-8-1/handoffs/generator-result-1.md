# Generator Result — ds-8-1 (iteration 1)

## What was implemented

Authored all ten Schema Evolution + Reference pages in place over ds-2-1's
stubs, preserving each stub's two-key frontmatter (`title` quoted,
`description`) exactly and touching no config or sidebar file. Every
technical claim below was grounded against live source read at runtime
(`spec-assumption-verification`), not against the staged context file's
memory of that source (which itself flagged, correctly, that some details —
notably the schema union keyword and the field-type count — needed live
re-verification).

**Schema Evolution (four pages):**

- **`changing-config-safely.mdx`** — the safe/breaking split framed by
  handle-based matching. Grounded in `reconcileFields`/`reconcileSections`
  and `flattenSectionToLostValues` (`src/lib/sectionsDataLayer.ts`, read in
  full). Beyond the prompt's named safe/breaking pairs, I verified and
  documented two source-grounded nuances not explicitly asked for but
  directly load-bearing for the "safely" framing: (1) changing a field's
  `type` while keeping its `handle` is **not** caught by the same
  lost-value safety net as a rename/removal — the old value carries
  through verbatim under the scalar-fallback branch (`currentValue ?? ''`),
  which can leak an object into a field now typed as a scalar; (2) a
  `sections`/`children` field whose resolved section list goes empty
  preserves the loaded array as-is rather than clearing it (a defensive
  branch in `reconcileFields`, not documented anywhere else in the docs
  site yet).
- **`migration-rules.mdx`** — the dotted-path scheme (`pathToDotted`/
  `dottedToPath`, `src/lib/migrations/path.ts`), path enumeration
  (`getPathOptions`/`walkFields`, `src/lib/migrations/pathOptions.ts` —
  array types skipped entirely, `tabs` is the sole recursion vehicle), the
  post-reconciliation, per-instance run order (`migrateAfterReconcile`,
  `src/lib/migrations/runner.ts`), and the recursive tree descent
  (`migrateFieldsLevel`, `src/lib/migrations/migrateSections.ts`) that
  mirrors reconciliation's own discriminator-driven walk rather than
  operating on a flat top-level list. Traced `migration-path`'s actual
  runtime consumer (`src/components/fields/MigrationPathField.tsx`) to
  confirm what "config-side surface" means in practice before describing
  it, rather than asserting it from the staged context file alone.
- **`reconciliation-in-depth.mdx`** — the deeper companion to
  `core-concepts/reconciliation.mdx` (read first; does not repeat its
  intro). Covers the two entry points (`reconcileSections`/
  `reconcileValues`), the discriminator-driven descent through
  `sections`/`children`/`tabs`, the three-step per-level process, the
  `lostValues` flattening mechanism, and why reconciliation is a
  pre-mount data-layer operation. Documents one genuinely useful asymmetry
  found while reading the source closely: the `sections`-type branch
  delegates to `reconcileSections` (which preserves an orphaned section as
  a lost-value stub), while the `children`-type branch reconciles inline
  and silently drops an orphaned child instead — a real, source-verified
  difference between the two structural types, framed as documented
  behaviour rather than a bug.
- **`mass-migration.mdx`** (Premium) — the preview → per-row action
  (Accept / Delete Value / Manually Edit / Preview) → Apply All flow,
  grounded in `src/admin/mass-migration/strings.ts` for exact UX vocabulary
  and in `MassMigrationPage.tsx`/`MassMigrationPendingChangeList.tsx` for
  the underlying REST calls each action fires (confirmed `handleAccept`,
  `handleDeleteValue`, `handleSubmitEdit` all resolve to `POST
  /migrations/apply` with different `rule`/`value_override` shapes, not
  three separate endpoints). REST contract verified against the premium
  `RestController.php`'s `manage_options` gate on all three migrations
  routes (contrasted honestly with the `edit_posts` gate on global-sections
  CRUD — a WP-capability fact, not a licensing one). Tier-badged via
  `<Premium />`/`<PremiumAside>` only; no build-flag/gating/licensing
  prose.

**Reference (six pages):**

- **`configuration.mdx`** — consolidated, tabulated shapes for
  `SectionConfig`, the shared `BaseFieldConfig`, `PageTypeConfig`,
  `PostTypeConfig`, `FieldTypeConfig`, and `MigrationRule`, read directly
  from `src/types/index.ts`. Cross-links `config-and-yaml` for the how-to
  rather than re-teaching it.
- **`field-types-catalogue.mdx`** — the completeness page. See the
  dedicated section below.
- **`json-schema.mdx`** — what `section.schema.json` validates, its
  generation chain (`generate:schema` → `ts-json-schema-generator` against
  `src/types/index.ts` → `post-process-schema.js`), the freshness check
  (`check:schema`), and the **live-verified** `oneOf` union keyword (see
  Deviations). Also names the two sibling generated schemas
  (`post-type.schema.json`, `field-type.schema.json`) for completeness
  without expanding scope onto them.
- **`sek-yml.mdx`** — the two-key table (`postTypes`, `sections`), each
  key's default behaviour (none — `resolveConfig()` in `cli/lib/config.js`
  throws if either is missing, which I verified rather than assuming a
  "default" existed), the three live theme files' actual values
  (`starterkit-classic`, `starterkit`, `sage` — all three read directly,
  not just the two named in the context file), and the upward-search
  discovery mechanism.
- **`cli.mdx`** — all three commands (`add-section`, `add-type`,
  `edit-type`) with arguments, flags, what each writes, and refusal
  conditions, verified against `cli/commands/*.js`, `cli/bin.js`, and
  `cli/lib/config.js`. No invented flags.
- **`rest-endpoints.mdx`** — full Method | Route | Capability | Tier table
  for both `RestController.php` files, in-content `<Premium />` badges on
  every premium row per the stub's deliberate non-sidebar-badging. See
  Deviations for one correction to the staged context file's route
  enumeration.

### Field-types catalogue: enumeration and reconciliation

Per `enumerate-then-reconcile-for-completeness-contracts`, I did not trust
the staged context file's "43" or its type list. I ran `ls
docs-site/src/lib/field-reference/_generated/` independently and got 43
`.mdx` filenames. I imported and rendered every one, grouped into eight
hand-authored categories (Text & input · Choice & selection · Date & time ·
Structural & layout · Compound · Media (WordPress) · Relational (WordPress)
· Content & other) totalling 10+6+4+8+5+3+4+3 = 43. After the build, I
re-verified by an independent extraction rather than trusting my own
authoring pass: I regex-extracted every rendered `<h3 id="...">` from the
built `dist/reference/field-types-catalogue/index.html` (43 matches),
sorted both that list and a fresh `ls` of `_generated/`, and diffed them —
**zero symmetric difference**. Every fragment present in `_generated/` has
exactly one import and one render in the catalogue; nothing was missed,
nothing was duplicated.

Import depth verified by counting directory levels rather than trusting the
context file's stated depth: `reference/field-types-catalogue.mdx` sits
three levels below `src/` (`reference/` → `content/docs/` → `content/` →
`src/`), so `../../../lib/field-reference/_generated/<type>.mdx` — matching
what the context file claimed, but confirmed independently by the file's
actual location rather than assumed.

## Files changed

- `docs-site/src/content/docs/schema-evolution/changing-config-safely.mdx` — authored in place
- `docs-site/src/content/docs/schema-evolution/migration-rules.mdx` — authored in place
- `docs-site/src/content/docs/schema-evolution/reconciliation-in-depth.mdx` — authored in place
- `docs-site/src/content/docs/schema-evolution/mass-migration.mdx` — authored in place (Premium)
- `docs-site/src/content/docs/reference/configuration.mdx` — authored in place
- `docs-site/src/content/docs/reference/field-types-catalogue.mdx` — authored in place, 43 generated-fragment imports
- `docs-site/src/content/docs/reference/json-schema.mdx` — authored in place
- `docs-site/src/content/docs/reference/sek-yml.mdx` — authored in place
- `docs-site/src/content/docs/reference/cli.mdx` — authored in place
- `docs-site/src/content/docs/reference/rest-endpoints.mdx` — authored in place

No other files were created, moved, or renamed. `astro.config.mjs`, the
ds-3-2 proof page `reference/field-types/select.mdx`,
`premium-badge-demo.mdx`, and everything under `_generated/` are
byte-unchanged — confirmed via `git diff --stat` against each, which
returned empty.

## Deviations

1. **`render-content` REST method corrected from the staged context's `GET`
   to the live `POST`** (pre-approved by `spec-assumption-verification`;
   budget_counted: false — this is exactly the "verify, don't trust the
   staged snapshot" behaviour the lesson prescribes, not a scope
   expansion). `schema-reference-sources.md` listed `/render-content/{postId}
   (GET)`; the live free `RestController.php` registers it with
   `\WP_REST_Server::CREATABLE` (POST). `rest-endpoints.mdx` documents the
   verified `POST`. Rationale: the prompt's hard rule is explicit — "Do not
   describe ... a REST route/capability ... from memory. If you cannot
   ground a claim, cut it or record the gap" — so this is exactly the
   discipline being asked for, applied against the staged file rather than
   only against "memory."
2. **Schema union keyword verified live, not merely asserted from ds-3-1's
   prior finding**: `oneOf` at `section.schema.json:585` for
   `SectionConfigField`, confirmed by direct `grep`, distinct from the
   file's other unrelated `anyOf` occurrences (lines 363, 439, 817, 4087,
   which belong to different, non-discriminator schema constructs and are
   not part of this claim). `json-schema.mdx` states `oneOf` and explains
   why that's the correct semantics for a discriminated union
   (`additionalProperties: false` + a `const`-pinned `type` per arm,
   confirmed at `section.schema.json:658` for the `text` arm as a
   representative sample).
3. **Field-type count (43) independently re-verified**, not carried
   forward from the staged file or from ds-3-1's prior finding — see the
   enumeration-and-reconciliation note above. No drift found.
4. **`.sek.yml` "default" column stated as "none" rather than omitted or
   invented**: the prompt's reference-table ask implies a default exists
   per key; I verified in `cli/lib/config.js`'s `resolveConfig()` that
   both `postTypes` and `sections` are hard-required (the function throws
   if either is absent) and documented that fact plainly instead of
   inventing a default value that doesn't exist.
5. **Verified the `sage` theme's `.sek.yml` in addition to the two the
   context file named** (`starterkit-classic`, `starterkit`) — same values
   as `starterkit`'s premium/Sage convention, included in `sek-yml.mdx`'s
   table for a more complete "verified live values" reconciliation than
   the context file's own two-theme claim.
6. **Corrected my own draft mid-authoring**: an early pass of
   `migration-rules.mdx` and `rest-endpoints.mdx` briefly introduced an
   inline `<Premium />` badge misuse (a zero-opacity placeholder span in
   one bullet list, and `<Premium />` embedded directly inside a Markdown
   `##` heading in the other) before the build ran. Both were self-caught
   and fixed before the build check, once I confirmed no existing authored
   page uses `<Premium />` inside a heading (`grep` across
   `defining-sections/*.mdx` and `core-concepts/global-sections.mdx` found
   zero such precedent) — internal correction, not a deviation that
   reached the deliverable.

No other deviations. All ten pages were authored at the exact stub slugs
and frontmatter `schema-reference-sources.md` named; none had drifted.

Screenshot wiring: none added, per the prose-only hard rule — no `![]()`,
no `astro:assets` import, anywhere in the ten pages. Confirmed by re-reading
each file after authoring; the only `<...Options />` / `<Premium />` /
`<PremiumAside>` component uses are the expected mechanisms. This is
explicitly ds-9-1's carry-forward, not a gap in this task.

## Lessons applied

- **`spec-assumption-verification`** (weight 3) — every technical claim in
  every page was checked against the file it describes, read at runtime,
  not carried forward from `schema-reference-sources.md`'s prose. This
  caught one live discrepancy (`render-content`'s HTTP method, Deviation
  1) that the staged context got wrong, and confirmed the two facts the
  prompt specifically flagged as needing re-verification (`oneOf`, count
  43) rather than accepting them as already-settled. It also drove reading
  `MigrationPathField.tsx` directly rather than asserting the
  `migration-path` field type's role from the context file's one-sentence
  gloss, and reading `MassMigrationPage.tsx`/`MassMigrationPendingChangeList.tsx`
  directly rather than inferring the three per-row actions' REST mechanics
  from `strings.ts` vocabulary alone.
- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3) —
  the field-types catalogue's "every fragment has a page" claim was proven
  by an inventory-independent enumeration (`ls _generated/`, 43 files) and
  a post-build reconciliation against the rendered HTML's own `<h3 id>`
  set (also 43, zero symmetric difference) — not by expanding the staged
  context file's "43 at authoring time" claim or by counting my own
  import statements as I wrote them (which would only prove I intended to
  cover 43, not that I actually did).
- **`test-failures-never-out-of-scope`** (weight 5) — ran `cd docs-site &&
  npm run build` after authoring all ten pages; it exited 0 (`echo
  $?` confirmed explicitly, not just visual inspection of output) with all
  35 site pages built, including the ten new ones and the field-types
  catalogue's 43 fragment renders. Two pre-existing build warnings
  (`Entry docs → 404 was not found`, the Sitemap integration's missing
  `site` option) are unrelated to this task's content pages — neither
  references any file this task touched — and were not introduced by this
  work; I did not silently pass them through as "baseline" without
  checking they predate this task's changes.

## Process reflection

See `handoffs/process-reflection-generator.md`.
