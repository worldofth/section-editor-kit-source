# Generator Result: dvr-3-6

## What was implemented

Ran a construction-aware voice-remediation line-edit across the four `schema-evolution/` docs-site pages: eliminated every U+2014 em dash (73 instances total across the four files: 20 + 19 + 17 + 17), fixed the `content type` → `post type` terminology bank violation in `mass-migration.mdx`'s "Scope" heading, and confirmed the heading policy (sentence case, with `Apply All` and `Rebuild Index` preserved as genuine button labels). Every em dash was resolved by its construction rather than blind find/replace:

- **Explanatory / summarizing** dashes became a colon (the majority case: e.g. "Nothing is written to any post until you act on a row" following a colon after the preceding clause, or the "term — description" pattern used throughout every "Where to go next" list, converted to `[Link](/path/): description`, matching the established convention already visible in sibling pages like `defining-sections/cli.mdx` and `defining-sections/config-and-yaml.mdx`).
- **Appositive / parenthetical asides** (paired em dashes bracketing a mid-sentence list or example) became parentheses or a comma pair, e.g. "Nothing else — not the field's position … not its `options` — participates" → "Nothing else (not the field's position … not its `options`) participates"; "a lost value showing up in the Inactive Fields panel, for example —" → "(a lost value showing up in the Inactive Fields panel, for example)".
- **Emphatic interruption** dashes were recast so the emphasis survives without a live glyph, e.g. "config edits are safe automatically — but …" → "config edits are safe automatically. But …" (sentence split); "as an ordinary side effect of being opened and saved — never as a distinct migration …" → comma join, since "never as …" is a trailing modifying fragment, not an independent clause needing a colon.

No genuine command syntax, code identifiers, or REST query-param names were altered. The REST route's genuine `?content-type=<handle>` query parameter (confirmed live against `RestController.php` lines 292–313 and 1562–1567 in `site/web/app/plugins/section-editor-kit-pro/includes/RestController.php`) was left untouched under the code-identifier exemption — only the prose heading `## Scope: section or content type` was reworded to `## Scope: section or post type`.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/schema-evolution/changing-config-safely.mdx` — 20 em dashes → 0; no `content type` occurrences existed. All resolved via colon (explanatory), parentheses/comma (appositive), or one sentence split (emphatic).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/schema-evolution/mass-migration.mdx` — 19 em dashes → 0; the `## Scope: section or content type` heading fixed to `## Scope: section or post type` (the only `content type` prose occurrence in the four pages); the genuine `content-type` REST query-param code identifier (line 36) left untouched. `Mass Migration`, `Apply All`, and `Rebuild Index` kept capitalized as genuine feature/button labels; all other headings already sentence-case.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/schema-evolution/migration-rules.mdx` — 17 em dashes → 0; no `content type` occurrences existed.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/schema-evolution/reconciliation-in-depth.mdx` — 17 em dashes → 0; no `content type` occurrences existed. Rightward-arrow (U+2192) notation in `reconcileFields → reconcileSections → …` and the type-default table (`COMPOUND_OBJECT_TYPES → null`, etc.) is a distinct glyph from the banned em dash and was left untouched — it is meaningful "maps to" notation, not a prose dash construction.

## Deviations

None. This was a straight construction-aware em-dash pass plus the one prescribed terminology fix; no restructure went beyond punctuation/word-choice, and no fact, signature, path, or behaviour changed. One judgment call worth naming explicitly: in `changing-config-safely.mdx`, "Two edits break the handle match. Both are treated as data loss by the *field*, but not by the *system* — the value moves to `lostValues`…" was resolved with a colon rather than parentheses, treating it as explanatory (the clause after the dash explains what "not by the system" means) rather than a pure aside — the meaning is unchanged either way, this is a construction classification note, not a content change.

## Acceptance Reasoning

**Per-page em-dash count (`rg -c '\x{2014}' <page>`), all return 0 (empty output, exit 1 = zero matches):**

```
changing-config-safely.mdx: 0
mass-migration.mdx: 0
migration-rules.mdx: 0
reconciliation-in-depth.mdx: 0
```

**Per-page `content type` count (`rg -c -i 'content type' <page>`), all return 0:**

```
changing-config-safely.mdx: 0
mass-migration.mdx: 0
migration-rules.mdx: 0
reconciliation-in-depth.mdx: 0
```

**` -- ` sentence-break check** (`rg -n -F -- ' -- ' <page>`): zero hits across all four pages — none of the source pages used the ASCII double-hyphen construction to begin with.

**Banned-term grep** (word-boundary, case-insensitive, against the rulebook's 19-term bank: `solution`, `page builder`, `component`, `block`, `custom`, `content type`, `seamless`, `frictionless`, `effortless`, `easy`, `simple`, `powerful`, `robust`, `disrupt`, `revolutionary`, `game-changing`, `innovative`, `smart`, `clever`): zero hits across all four pages. In particular, `component` never appears in these four pages' prose (they discuss `sections`, `children`, `field`, `tabs` — never "component" as a synonym), so the A5 renaming hazard flagged by dvr-3-3/dvr-3-5 (never reword a genuine-React `component` reference to "renderer") did not arise; no reword of `component` was needed or made.

**Heading-label decisions**: `mass-migration.mdx` retains `Mass Migration` (frontmatter title + page-body first mention), `Apply All` (H2 + button-label references), and `Rebuild Index` (H2 + button-label reference) capitalized as genuine product/feature/button labels, confirmed against the page's own bold in-prose button references (`**Accept**`, `**Delete Value**`, `**Manually Edit**`, `**Preview**`, `**Apply All**`) which are UI control names, not generic language. All other H1/H2/H3 headings across the four pages were already sentence case pre-edit (confirmed via `rg -n '^#{1,3} '`); the only heading text change was the `content type` → `post type` terminology fix in `## Scope: section or post type`, which was already sentence case and needed no capitalization change.

**Meaning-preservation basis for restructured lines**: every restructure (sentence split, comma-for-dash swap) preserved the original clause order and every named fact; none dropped or added a claim. The clearest restructure is the split at "config edits are safe automatically — but …" → "…safe automatically. But …", where the contrastive relationship ("but") is retained verbatim as the sentence's new opening word, so the logical relationship between the two clauses is unchanged.

**Facts preserved verbatim (truthfulness pin)**: every documented signature, key, and behaviour is untouched, including `reconcileFields`/`reconcileSections`/`reconcileValues`/`reconcileSection`, `migrateAfterReconcile`, `migrateFieldsLevel`, `flattenSectionToLostValues`, `getPathOptions`, `pathToDotted`/`dottedToPath`, the `MigrationRule` `{from, to}` / `{from, delete: true}` shapes, the handle regex `^[a-zA-Z_][a-zA-Z0-9_-]*$`, the REST routes (`GET /sek/v1/migrations/preview`, `POST /sek/v1/migrations/apply`, `POST /sek/v1/migrations/apply-all`), the `manage_options` capability gate, the `content-type` query-param code identifier, and every button/column label (`Accept`, `Delete Value`, `Manually Edit`, `Preview`, `Apply All`, `Rebuild Index`, `Post`, `Rule`, `Current Value`, `Shape`, `Actions`, `Status`).

**`docs-build` result**: `cd docs-site && npm run build` exited 0. Output confirms `[build] 32 page(s) built in 1.39s` and `[build] Complete!`, including successful generation of all four in-scope pages:
```
/schema-evolution/changing-config-safely/index.html
/schema-evolution/mass-migration/index.html
/schema-evolution/migration-rules/index.html
/schema-evolution/reconciliation-in-depth/index.html
```
`git status --short` and `git diff --stat` after the build confirm only the four in-scope files were modified (76 insertions / 76 deletions total), with no stray edits to `_generated/*.mdx` fragments or any other page.

## Coordination notes

None — no live `_generated/*.mdx` fragment em dash was encountered while reading these four pages; neither `mass-migration.mdx` nor its siblings import a `_generated` fragment.

## Lessons applied

- **`enumerate-then-reconcile-for-completeness-contracts`**: both completeness checks were run inventory-independently rather than by walking only the research doc's line-precise sites. The em-dash check used `rg -o '—' <page> | wc -l` per file (73 total, matching the research inventory's 20/19 counts for the two files it named) as the initial inventory, then the exhaustive `rg -c '\x{2014}' <page>` = 0 zero-hit re-sweep after every edit as the reconcile pass (not a sample-and-trust). The `content type` check ran as a distinct, separately-designed `rg -c -i 'content type' <page>` = 0 sweep across all four pages, not just `mass-migration.mdx` where the research doc flagged the one known site — this caught (by confirming absence) that no other page carried a stray `content type` occurrence. Both zero-hit outputs are landed above in Acceptance Reasoning as the reconcile evidence, per the lesson's requirement that the reconciliation land in the durable artefact the downstream evaluator scans, not just in narrative.
- **`test-failures-never-out-of-scope`**: the `docs-build`, the four per-page em-dash greps, and the `content type` grep were treated as hard gates. All were green at handoff; no red result was passed through with a caveat. Had any been red, per this lesson the fix would have happened inside this task rather than being deferred.

## Process reflection

Written separately to `handoffs/process-reflection-generator.md`.
