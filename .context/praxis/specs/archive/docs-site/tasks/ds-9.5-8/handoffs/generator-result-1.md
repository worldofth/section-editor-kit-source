# Generator Result — ds-9.5-8: Source-path & build-internal scrub

## What was implemented

Scrubbed internal-implementation exposition (repo source paths, build/generator
script names, docs-self-edit prose, and one repo-example-path convention) out of
the reference / dev-track / schema-evolution pages, reframing every hit as
reader-facing behaviour where the underlying fact was reader-relevant, and
dropping it outright where it was pure provenance/build residue. The genuine
public API surface (REST routes, `.sek.yml` keys, hook/filter names, the
`sek_text()`/`sek_image()`/`icon()` helpers, and the load-bearing `_generated`
import/render mechanism in the two field-types pages) was left completely
untouched.

Applied `enumerate-then-reconcile-for-completeness-contracts`: ran the
prescribed regex across all 11 target files plus a full read of every page
(the "read of each page" clause in the task prompt), reconciled every hit to
one of five dispositions, and recorded the reconciliation as a durable
greppable table below (not just prose). Two extra provenance-residue items
surfaced by the required page-read (not caught by the regex) are included in
the table.

## Enumerate-then-Reconcile Table

| page:line | token | disposition | reason |
|---|---|---|---|
| schema-evolution/reconciliation-in-depth.mdx:12 | `src/lib/sectionsDataLayer.ts` + "the project's internal ... diagram" | reframe-as-behaviour | Dropped source-path + internal-diagram citation; replaced with a plain statement that the page covers the data layer's reconciliation logic directly, not just its observable effects. |
| schema-evolution/reconciliation-in-depth.mdx:113 | `main.tsx` / `createRoot().render()` | reframe-as-behaviour | "in `main.tsx` before `createRoot().render()`" → "when the editor loads, before"; the true behaviour (happens once, synchronously, before the provider hierarchy mounts) is fully preserved. |
| schema-evolution/changing-config-safely.mdx:9 | `src/lib/sectionsDataLayer.ts` | reframe-as-behaviour | Dropped the file-path parenthetical; kept `reconcileFields`/`reconcileSections` — established function-level vocabulary throughout this deep-mechanics page, not itself a source-path citation. |
| schema-evolution/changing-config-safely.mdx:16 | `README` (``### Reconciliation`` citation) | drop | Internal README-section citation adds no reader value beyond the sentence's own stated fact ("by handle, not by label or position"); dropped the parenthetical entirely. |
| schema-evolution/migration-rules.mdx:18 | `src/types/index.ts` | reframe-as-behaviour | Dropped the path, kept the `MigrationRule` type name. |
| schema-evolution/migration-rules.mdx:37 | `src/lib/migrations/path.ts` | reframe-as-behaviour | Subject changed from the file path to "The dotted-path scheme"; behaviour of `pathToDotted`/`dottedToPath` unchanged. |
| schema-evolution/migration-rules.mdx:54 | `src/lib/migrations/pathOptions.ts` + `(walkFields)` | reframe-as-behaviour | Dropped the file-path prefix and the internal `walkFields` helper-name parenthetical; kept `getPathOptions(config)`. |
| schema-evolution/migration-rules.mdx:76 | `src/lib/migrations/runner.ts` | reframe-as-behaviour | Dropped the file-path prefix, kept the `migrateAfterReconcile(...)` signature. |
| schema-evolution/migration-rules.mdx:99 | `src/lib/migrations/migrateSections.ts` | reframe-as-behaviour | Dropped the file-path prefix, kept `migrateFieldsLevel`. |
| reference/json-schema.mdx:15 | `site/web/app/plugins/section-editor-kit/schemas/section.schema.json` | fix-path | `site/web/app/plugins/...` → `wp-content/plugins/...` — generalises the ds-9.5-2 themes fix-path convention to the plugins directory (same adopter-standard WP root). |
| reference/json-schema.mdx:16-17 | `npm run generate:schema` / `scripts/generate-schema.js` | reframe-as-behaviour | Dropped script names; kept the behavioural fact ("generated from the plugin's own TypeScript config types... then post-processed"). |
| reference/json-schema.mdx:18 | `src/types/index.ts` (SectionConfig source) | reframe-as-behaviour | Folded into "the plugin's own TypeScript config types" phrasing. |
| reference/json-schema.mdx:19 | `scripts/post-process-schema.js` | reframe-as-behaviour | Dropped script name, kept the post-processing behaviour description (loosening `sections`/`children` variants to accept handles). |
| reference/json-schema.mdx:28 | `npm run check:schema` / `scripts/check-schema-freshness.js` | reframe-as-behaviour | Dropped script names, kept "a check regenerates all three schemas... and diffs them" plus the regenerate-not-hand-edit conclusion — the config-as-source-of-truth concept this page's substance depends on (truthfulness pin honoured per task's explicit instruction for this page). |
| reference/json-schema.mdx:30, 33 | `src/types/index.ts` (freshness paragraph) | reframe-as-behaviour | Folded into "the plugin's TypeScript config types changed" phrasing. |
| reference/json-schema.mdx:52-53 (pre-edit) | "the catalogue page's own closing note points at" | fix (correctness follow-on) | The field-types-catalogue.mdx closing note this sentence pointed at was itself removed (see the `drop` row below); updated the cross-reference so it doesn't dangle. Recorded as part of the same reframing pass, not a separate deviation. |
| reference/configuration.mdx:12 | `src/types/index.ts` | reframe-as-behaviour | "read straight from `src/types/index.ts`" → "read straight from the plugin's own TypeScript config types". |
| reference/field-types-catalogue.mdx:6-48 | 43× `import ...Options from '../../../lib/field-reference/_generated/*.mdx'` | PRESERVE | Load-bearing include mechanism; untouched. |
| reference/field-types-catalogue.mdx (throughout body) | `<XOptions />` render sites | PRESERVE | Untouched. |
| reference/field-types-catalogue.mdx:201-204 (pre-edit) | "## A note on editing this page" ("imported live from `docs-site/src/lib/field-reference/_generated/`", "never hand-edit a file under `_generated/`") | drop | Docs-self-edit prose about the docs build, not about using SEK. Whole section removed (heading + both sentences); the import/render mechanism itself is untouched. |
| reference/field-types-catalogue.mdx:53-54 (pre-edit) | "(see the note at the [bottom of this page](#a-note-on-editing-this-page))" | drop (follow-on) | Cross-reference to the now-removed section; removed alongside it so no dangling anchor link remains. |
| defining-sections/field-types.mdx:6-8 | 3× `import ...Options from '../../../lib/field-reference/_generated/*.mdx'` | PRESERVE | Load-bearing include mechanism; untouched. |
| defining-sections/field-types.mdx:56 | "included live from `docs-site/src/lib/field-reference/_generated/<type>.mdx`" | reframe-as-behaviour | Dropped the internal path citation; kept the reader-relevant fact that the worked examples are the same generated data as the full catalogue, not a hand-picked subset. |
| defining-sections/sek-yml.mdx:13 | `# site/web/app/themes/starterkit-classic/.sek.yml` | fix-path | → `# wp-content/themes/starterkit-classic/.sek.yml`. |
| defining-sections/sek-yml.mdx:58 | ``[`sek` CLI](/defining-sections/cli/)`` | PRESERVE | Legitimate route cross-link, not a source-path citation. |
| defining-sections/sek-yml.mdx:83 | ``[The `sek` CLI](/defining-sections/cli/)`` | PRESERVE | Same. |
| defining-sections/config-and-yaml.mdx:24 | `# site/web/app/themes/starterkit-classic/blocks/hero.yaml` | fix-path | → `# wp-content/themes/starterkit-classic/blocks/hero.yaml`. |
| defining-sections/config-and-yaml.mdx:54 | `blocks/hero.php` (templatePath → file mapping example) | PRESERVE | Explains a genuine reader-facing convention (how `templatePath: blocks.hero` maps to a template file on disk), not internal repo layout. |
| reference/rest-endpoints.mdx:10-11 | "Re-verified against both plugins' `RestController.php` at authoring time." | remove | Provenance/authoring-time verification note — same shape as the "verified live values" residue named in the task prompt. Not caught by the prescribed enumeration regex; surfaced by the required per-page prose read. Discloses an internal PHP class name and adds no reader value; dropped the sentence, kept the (genuinely useful) preceding sentence about the shared `sek/v1` namespace. |
| reference/rest-endpoints.mdx (rest of page) | REST routes, `sek/v1` namespace, capability names | PRESERVE | Genuine public API surface — untouched. |
| reference/sek-yml.mdx:22-32 | "## Verified live values" showcase-theme table | remove | The exact table named in the task prompt's own disposition list. See Deviations — this page was not on the task's target-page list but is the only page in the repo containing this table. |

## Files changed

- `docs-site/src/content/docs/schema-evolution/reconciliation-in-depth.mdx` — reframed the `src/lib/sectionsDataLayer.ts` + internal-diagram citation and the `main.tsx`/`createRoot()` citation as behaviour.
- `docs-site/src/content/docs/schema-evolution/changing-config-safely.mdx` — dropped the `src/lib/sectionsDataLayer.ts` path citation and the README-section citation; reflowed the surrounding prose.
- `docs-site/src/content/docs/schema-evolution/migration-rules.mdx` — dropped five internal file-path citations (`src/types/index.ts`, `src/lib/migrations/{path,pathOptions,runner,migrateSections}.ts`) while keeping every function/type name the page's mechanics narrative depends on; reflowed wrapping.
- `docs-site/src/content/docs/reference/json-schema.mdx` — reframed the generate/post-process/freshness-check script chain into a behavioural statement (generated from TypeScript types, post-processed, freshness-checked, regenerate-not-hand-edit), fixed the plugin schema path to `wp-content/plugins/...`, and fixed a now-dangling cross-reference to field-types-catalogue.mdx's removed closing note.
- `docs-site/src/content/docs/reference/configuration.mdx` — reframed the `src/types/index.ts` citation as "the plugin's own TypeScript config types".
- `docs-site/src/content/docs/reference/field-types-catalogue.mdx` — removed the "A note on editing this page" docs-self-edit section and its cross-reference from the intro; all 43 `_generated` imports and `<XOptions />` render sites untouched.
- `docs-site/src/content/docs/defining-sections/field-types.mdx` — reframed the `_generated/<type>.mdx` path citation in the worked-examples intro; all 3 `_generated` imports and render sites untouched.
- `docs-site/src/content/docs/defining-sections/sek-yml.mdx` — fixed the `.sek.yml` example comment path (`site/web/app/themes/...` → `wp-content/themes/...`).
- `docs-site/src/content/docs/defining-sections/config-and-yaml.mdx` — fixed the section-YAML example comment path (`site/web/app/themes/...` → `wp-content/themes/...`).
- `docs-site/src/content/docs/reference/rest-endpoints.mdx` — dropped the `RestController.php` authoring-time provenance sentence.
- `docs-site/src/content/docs/reference/sek-yml.mdx` — removed the "Verified live values" showcase-theme table (out-of-list correction; see Deviations).

## Deviations

1. **`reference/sek-yml.mdx` edited despite not being on the target-page
   list — reframing that corrected an internal-exposition assumption**
   (`pre_approved: true`, `budget_counted: false`). The task prompt's own
   disposition table explicitly names a removal target — "the 'verified live
   values' showcase-theme table" — and a repo-wide case-insensitive search
   for that exact phrase (`rg -ni "verified live" docs-site/src/content/docs`)
   found it in exactly one place: `docs-site/src/content/docs/reference/sek-yml.mdx`
   lines 22-32. That page is a natural sibling of two pages that *are* on the
   target list (`defining-sections/sek-yml.mdx`, the narrative counterpart it
   cross-links to; and `reference/configuration.mdx`, the same "exhaustive
   reference" pattern), and it is not named among the task's explicit
   out-of-scope areas (CLI pages / getting-started / core-concepts, each with
   a named owning task). Given the disposition instruction is unambiguous
   about locating and removing this specific table, and no other page in the
   docs site contains it, I treated the target-list omission as a bookkeeping
   gap rather than a deliberate exclusion and edited the page, removing only
   the "## Verified live values" heading, its table, and its one explanatory
   paragraph. No other content on that page was touched.
2. All other work follows the task prompt's dispositions directly — no other
   deviations.

## Coordination notes

- **`defining-sections/cli.mdx`** (owned by ds-9.5-1, out of scope for this
  task per the Boundaries section) still contains internal-path prose:
  `site/web/app/themes/` is) at line 42 and `cd site/web/app/themes/starterkit-classic`
  at line 47. This is the same `site/web/app/themes/...` → `wp-content/themes/...`
  fix-path pattern applied elsewhere in this task (ds-9.5-2's convention).
  Not fixed here per the explicit boundary; flagged for the CLI page's owning
  task or a future consistency sweep.
- No other cross-task file edits or interface assumptions. The `_generated`
  import mechanism (owned by ds-3-1/ds-3-2) was read-only verified, not
  modified.

## Residue self-check

**Sweep 1** (scrubbed internal citations must be gone from target pages,
import lines excluded):

```
$ rg -n 'src/lib|src/types|scripts/|main\.tsx|cli/(bin|commands|lib)|README|site/web/app|never hand-edit|verified live' "${FILES[@]}" | rg -v "_generated/.*\.mdx';"
SWEEP_DONE exit=1
```

(rg exit 1 == no matches == clean; the 11 target files were `config-and-yaml.mdx`,
`sek-yml.mdx` (defining-sections), `field-types.mdx`, `configuration.mdx`,
`field-types-catalogue.mdx`, `json-schema.mdx`, `rest-endpoints.mdx`
(reference), and all 4 files under `schema-evolution/`.)

**Sweep 2** (load-bearing `_generated` imports must survive):

```
$ rg -c "_generated/.*\.mdx'" docs-site/src/content/docs/reference/field-types-catalogue.mdx docs-site/src/content/docs/defining-sections/field-types.mdx
docs-site/src/content/docs/reference/field-types-catalogue.mdx:43
docs-site/src/content/docs/defining-sections/field-types.mdx:3
```

Both counts match the pre-edit import counts (43 and 3) — no import lines
were touched.

**Bonus checks** (items surfaced by the required per-page read, beyond the
prescribed sweep scope):

```
$ rg -ni "verified live" docs-site/src/content/docs/reference/sek-yml.mdx
(no output, exit 1)
$ rg -n "RestController" docs-site/src/content/docs/reference/rest-endpoints.mdx
(no output, exit 1)
```

## docs-build

```
$ cd docs-site && npm run build
...
10:19:22 [build] 33 page(s) built in 1.31s
10:19:22 [build] Complete!
BUILD_EXIT=0
```

Green. Per `test-failures-never-out-of-scope`, no red build was handed forward.

## Lessons applied

- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3) —
  applied as prescribed: ran the given regex across all 11 target files, then
  additionally read every page in full (the task's own "plus a read of each
  page" clause) rather than trusting the regex as exhaustive. That full read
  is what surfaced two items the regex missed entirely — the
  `RestController.php` authoring-time note in `rest-endpoints.mdx` and the
  dangling `json-schema.mdx` cross-reference to the removed catalogue note —
  and both got their own table rows rather than being fixed silently. Every
  hit (including every PRESERVE token: 46 `_generated` imports/render sites,
  3 CLI cross-links, 1 templatePath convention example) landed in the
  durable table above, not just prose narrative, so the completeness claim
  is auditable structurally.
- **`test-failures-never-out-of-scope`** (weight 5) — ran the full
  `docs-site` build after every content change and confirmed a green exit
  code (0) before treating the task as complete; would have fixed any build
  break in scope rather than handing it forward (none occurred — the
  `_generated` import preservation held on the first pass).
