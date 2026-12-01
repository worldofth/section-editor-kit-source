# Generator Result: dvr-3-7 (remediate reference, 5 pages, plus changelog)

## What was implemented

Ran a construction-aware voice line-edit across the five `reference/` pages and `changelog.mdx`, removing all 68 live U+2014 em dashes, fixing one retired-term ("component") reword in `changelog.mdx`, applying the sentence-case heading policy to the changelog's `## 1.0.0` version heading, and correcting a second banned-term leak (`block`, Gutenberg-owned) discovered mid-sweep in `reference/sek-yml.mdx` while resolving its em dashes.

Every em dash was resolved by its construction, per sba-7-1's pass (cited at `.context/praxis/templates/composition-diagram.md:177`):

- **Appositive/parenthetical** (bracketing pair around an aside, or a single trailing aside): converted to parentheses — e.g. `json-schema.mdx`: `` `SectionConfigField` — the discriminated union ... — compiles `` → `` `SectionConfigField` (the discriminated union ...) compiles ``.
- **Explanatory/summarizing** (definition-list-shaped "term — meaning"): converted to a colon — e.g. `configuration.mdx`: `One section type — a YAML file ...` → `One section type: a YAML file ...`. This is also the pattern used for every "Where to go next" bullet (`- [Link](url) — description` → `- [Link](url): description`), matching the live precedent already committed in the sibling `defining-sections/cli.mdx` and `defining-sections/sek-yml.mdx` ("Where to go next" bullets use `: ` there).
- **Emphatic interruption**: comma-pair — e.g. `json-schema.mdx`: `the fix is to regenerate the schema — never a hand-edit` → `..., never a hand-edit`.
- **Cross-reference aside "X — see Y"**: sentence-split (period, capitalized "See") rather than colon, to avoid an awkward "see the link:" reading — e.g. `cli.mdx`: `...from the current working directory — see [the .sek.yml reference]...` → `...from the current working directory. See [the .sek.yml reference]...`.
- **Trailing-colon-before-image stacking hazard** (three occurrences in `field-types-catalogue.mdx`, lines formerly 116/125/134): the caption sentence already ended in a colon introducing the image (`...nested fields:` before the `<TabsOptions />` etc. screenshots), so converting the mid-sentence em dash to a colon would have produced two colons in one sentence. Sentence-split instead ("Here's" / "Here are"), mirroring the identical fix already committed for this exact shape in `core-concepts` (dvr-3-2, commit `f63e2996`): `"Global sections get their own admin list — every saved..." → "Global sections get their own admin list. It shows every saved..."`.
- **Internal-colon collision inside a definition-list bullet** (two occurrences in `changelog.mdx`, the `**Defining Sections**` and `**Editing**` bullets): each bullet's description already contained its own colon ("the developer track: config & YAML authoring, ..."). Converting the leading em dash to a colon too would have stacked. Used a comma instead: `**Defining Sections**, the developer track: config & YAML authoring, ...`.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/reference/cli.mdx` — 15 em dashes → 0 ( ` -- ` in `npm run sek -- <command>` is genuine CLI-argument-separator syntax, left untouched under the truthfulness pin).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/reference/configuration.mdx` — 10 em dashes → 0.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/reference/json-schema.mdx` — 12 em dashes → 0.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/reference/sek-yml.mdx` — 10 em dashes → 0; plus a required banned-term fix (see Deviations): "per-post-type block" → "per-post-type entry" (2 occurrences, one of them inside a self-referential quotation mark pair that had to be updated in lockstep).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/reference/field-types-catalogue.mdx` — 9 em dashes → 0 (no edits to the imported `_generated/*.mdx` fragments; confirmed zero live em dashes in `src/lib/field-reference/_generated/` before and after, so no coordination note was needed).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/changelog.mdx` — 12 em dashes → 0; the required retired-term reword ("component-based section editor" → "config-driven section editor", reusing the phrase already established live in `index.mdx`'s frontmatter `description`/`hero.tagline` by dvr-3-1); the `## 1.0.0 — current` → `## 1.0.0 (current)` heading fix.

## Deviations

1. **`sek-yml.mdx` "block" → "entry" banned-term fix (in-scope discovery, fixed).** While resolving the em dash in "no per-post-type block" / "That 'no per-post-type block' is scoped...", I recognized `block` as an H8 banned term (Gutenberg-owned, per `voice-rulebook.md`). The word here means a generic config stanza, not a Gutenberg block, but the term itself is still banned in brand prose regardless of intended sense. I checked the live sibling page `defining-sections/sek-yml.mdx` (remediated in dvr-3-3, commit `d306ea5b`) and found it uses the exact same original English ("no per-post-type block") and was already fixed there to "no per-post-type entry" as an explicit terminology-leak correction in that commit's message ("three 'block'→'section'/'entry' terminology leaks corrected"). I mirrored that precedent exactly: both occurrences in `reference/sek-yml.mdx` (the standalone statement and its self-quoting follow-up sentence) now read "per-post-type entry" / "'no per-post-type entry'". This is a required fix (H8 hard mechanical rule), not a judgment call, and it is in scope per `fix-all-errors`.
2. **`changelog.mdx` retired-term reword wording choice.** The task named the required fix ("component-based section editor" must lose the retired term) but left the replacement phrasing open. Rather than inventing new wording, I reused "config-driven section editor for WordPress" verbatim from `index.mdx`'s live frontmatter `description` and `hero.tagline` (both already remediated in dvr-3-1, replacing that page's own retired-term hit "WordPress component editor"). This keeps the product's self-description consistent across the whole docs site rather than introducing a second phrasing. Per the A5 discipline from dvr-3-3/dvr-3-5, I did NOT consider "renderer" as an alternative, and verified this directly rather than trusting the prompt's warning: `rg -ni renderer src/` returns 97 hits, every one either the `FieldRenderer` identifier itself or a verb form ("rendered by", "renders each"); there is no standalone noun-phrase referent "a renderer" that the retired "component" could map onto. Using "renderer" would therefore have been an unverifiable, colliding reword. "Section" (the terminology bank's primitive) plus "config-driven" (the mechanism) fully replace "component-based" without inventing a new term.
3. **Three sentence-splits at the trailing-colon-before-image hazard in `field-types-catalogue.mdx`** (tabs/repeater/children captions) instead of a same-sentence colon or comma conversion — see the construction-aware summary above. No meaning was lost: each caption still names exactly what the following screenshot shows.
4. **Two comma conversions instead of colon in `changelog.mdx`'s IA bullet list** (`**Defining Sections**`, `**Editing**`) to avoid colon-stacking against each bullet's own internal colon — see the construction-aware summary above.

No other deviations. No coordination notes: the `field-types-catalogue.mdx` imported `_generated/*.mdx` fragments were confirmed clean of live em dashes (`rg -l '\x{2014}' src/lib/field-reference/_generated/` returns empty), so Phase 2's remediation already covers them and no note was required.

## Acceptance Reasoning

**Per-page `rg -c '\x{2014}'` = 0 (inventory-independent completeness check, `enumerate-then-reconcile-for-completeness-contracts`):**

```
src/content/docs/reference/cli.mdx : 0
src/content/docs/reference/configuration.mdx : 0
src/content/docs/reference/json-schema.mdx : 0
src/content/docs/reference/sek-yml.mdx : 0
src/content/docs/reference/field-types-catalogue.mdx : 0
src/content/docs/changelog.mdx : 0
```

Ran from `docs-site/` after all edits. Prior counts (established by a fresh `rg -n '\x{2014}' <page>` sweep at the start of the session, independent of the research doc's per-file hypothesis numbers): cli.mdx 15, configuration.mdx 10, json-schema.mdx 12, sek-yml.mdx 10, field-types-catalogue.mdx 9, changelog.mdx 12 — total 68. Also confirmed zero ` -- ` sentence-break usages across all six files except the one genuine CLI-separator instance in `cli.mdx` (`npm run sek -- <command>`, inside backticks, left untouched per the truthfulness pin).

**Banned-term grep, zero prose hits (word-boundary `\b<term>\b`, case-insensitive) across all six files, for the full 19-term bank:**

```
solution / page builder / component / custom / content type / seamless / frictionless /
effortless / easy / simple / powerful / robust / disrupt / revolutionary / game-changing /
innovative / smart / clever: zero hits.

block: 2 hits, both allowlisted code identifiers in field-types-catalogue.mdx —
  the import statement `import BlockPaddingOptions from '.../block-padding.mdx'`
  and the inline code reference `` `block-padding` `` (the field type's own handle).
  No prose "block" survives; the two sek-yml.mdx "block" hits described in
  Deviations were reworded to "entry", not allowlisted.
```

`component`: zero hits after the reword (previously one hit at `changelog.mdx:21`; the `import Premium from '../../components/Premium.astro'` line is a code-surface import path, exempt, and was already zero-risk before this task).

**Changelog reword and heading dispositions:**

- `changelog.mdx`: "SEK is a component-based section editor for WordPress" → "SEK is a config-driven section editor for WordPress" (verified against `index.mdx`'s live frontmatter, which uses this exact phrase).
- `changelog.mdx`: `## 1.0.0 — current` → `## 1.0.0 (current)` (H2 heading policy: the "current" suffix's em dash becomes a parenthetical, per the task's named case).

**Meaning-preservation basis for restructured lines:** every conversion kept the same referents and the same logical relationship (definition, aside, cause, or cross-reference) as the original; the sentence-splits (field-types-catalogue.mdx tabs/repeater/children captions) and comma-conversions (changelog.mdx IA bullets) exist only to avoid colon-stacking against an adjacent pre-existing colon, not to change what's being said. Spot-checked each converted line against its neighbours for grammatical correctness after edit (all Edit tool calls landed cleanly; no orphaned fragments).

**Truthfulness pin — documented facts preserved verbatim through every conversion** (`reference/` is the densest fact surface in the tree):

- `cli.mdx`: all three command names (`add-section`, `add-type`, `edit-type`), every flag (`--help`, `--sections`), every scaffolded path (`<sectionsPath>/<handle>.yaml`, `<sectionsPath>/<handle>.blade.php`, `<postTypesPath>/<name>.yaml`), the schema names (`section.schema.json`, `post-type.schema.json`), the `templatePath` computation rule, and the `npm run sek -- <command>` invocation syntax — all untouched; only the surrounding prose punctuation changed.
- `configuration.mdx`: every table's `Key` / `Type` / `Required` columns for `SectionConfig`, `SectionConfigField`, `PageTypeConfig`, `PostTypeConfig`, `FieldTypeConfig`, `MigrationRule` are byte-identical; only `Notes`-column prose em dashes were converted.
- `json-schema.mdx`: `section.schema.json`'s file path, the `oneOf` (not `anyOf`) semantics claim, the "43 variants" / "43 generated fragments" counts, and the `post-type.schema.json` / `field-type.schema.json` sibling-schema names are untouched.
- `sek-yml.mdx`: the `postTypes` / `sections` keys, `resolveConfig()`, `ConfigLoader`, and the upward-search discovery mechanics are untouched; only the "block"→"entry" banned-term wording changed (a prose-vocabulary fix, not a documented-behaviour change — the file still has exactly two required keys and no third).
- `field-types-catalogue.mdx`: the "43 field types" count and every field-type handle/import are untouched.
- `changelog.mdx`: the version number `1.0.0`, `section-editor-kit.php`, the `.sek-editor` mount contract, and the premium-badge semantics ("free or premium download, nothing about how that split is implemented") are untouched.

**`docs-build` result:** `cd docs-site && npm run build` → exit 0, `[build] 32 page(s) built in 1.34s`, `[build] Complete!`. `git status --porcelain` confirms only the six in-scope files are modified (no `_generated/` fragment edits, no `defining-sections/` copy edits).

## Lessons applied

- **`enumerate-then-reconcile-for-completeness-contracts`**: ran a fresh, inventory-independent `rg -n '\x{2014}' <page>` sweep per file at the start of the session (not anchored to the research doc's per-file hypothesis counts), reconciled every hit to an explicit construction-based disposition (appositive/explanatory/emphatic/cross-ref/stacking-hazard), and landed the final `rg -c '\x{2014}'` = 0 output in this handoff's Acceptance Reasoning as the reconcile evidence, not merely a prose claim.
- **`test-failures-never-out-of-scope`**: the `docs-build` gate and the per-page em-dash grep are both reported green above; no red state was passed through. The mid-sweep "block" banned-term discovery in `sek-yml.mdx` was fixed in scope rather than deferred, consistent with this lesson's spirit (a red banned-term grep is not a pass-eligible state either).

## Process reflection

Written separately to `handoffs/process-reflection-generator.md`.
