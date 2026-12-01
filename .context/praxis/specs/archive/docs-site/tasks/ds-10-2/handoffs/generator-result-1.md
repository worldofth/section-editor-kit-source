# Generator Result — ds-10-2: Make per-post-type opt-in explicit in the docs

## What was implemented

The docs previously described SEK's editor takeover in a way that read as
either fully blanket ("SEK replaces the block editor for the configured post
types" — true, but never explaining what "configured" means) or as implying
`.sek.yml` itself carries the per-post-type granularity (it doesn't). This
task reconciled that prose against ds-10-1's shipped gate: a post type is
taken over by SEK only when a config resolves for it — a per-post-type file
(`config/post-types/<slug>.yaml`) or the theme's `main.yaml` catch-all — and
an unconfigured post type keeps its native WordPress editor.

Three edits, all additive (no page rewrites, no new pages):

1. **`getting-started/install.mdx`** — the intro `:::note` now states the
   per-post-type takeover condition plainly (config resolves → takeover;
   config absent → native editor retained, even with the theme opted in),
   with a cross-link to the mechanism. Step 3 of the starter-kit walkthrough
   ("Open a page...") now grounds its unconditional-sounding claim by naming
   *why* the takeover happens for this specific case (`page` resolves via
   `main.yaml` on the starter kit).
2. **`defining-sections/sek-yml.mdx`** — added a paragraph directly after the
   "no per-post-type block" sentence that explicitly names the two levels as
   separate: `.sek.yml`'s opt-in is theme-level and binary; per-post-type
   takeover is a distinct condition resolved by config presence, described
   in the very next section ("Post-type configs") which was left unchanged
   (already correct, per the task's `keep` list) and is now cross-referenced
   rather than duplicated.
3. **`reference/sek-yml.mdx`** — the terser reference-page mirror of the same
   fix: a paragraph after "no per-post-type block" scoping that statement to
   the file itself and pointing at the narrative page's `Post-type configs`
   anchor for the per-post-type mechanism.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/getting-started/install.mdx`
  — sharpened the `:::note` (per-post-type condition stated plainly, with a
  link to `Post-type configs`) and step 3 of the starter-kit walkthrough
  (names why `page` is a configured post type in this instance).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/sek-yml.mdx`
  — added a paragraph after the "no per-post-type block" line distinguishing
  theme-level opt-in from per-post-type takeover, cross-referencing the
  existing (unchanged) "Post-type configs" section.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/reference/sek-yml.mdx`
  — mirrored the same reframe in the terser reference form, linking to the
  narrative page's anchor.

No other files were edited. No screenshots, no component changes, no
plugin/source edits.

## Predecessor grounding — ds-10-1 (mandatory runtime read)

Read `.context/praxis/specs/docs-site/tasks/ds-10-1/handoffs/generator-result-1.md`
and `evaluator-result-1.md` (both iteration 1, no retries — ds-10-1 passed on
the first evaluator pass) before drafting any prose. Facts grounded against
that handoff:

- `MetaBox::register()` now returns early unless `hasConfig($post_type)` is
  true — a post type with no resolving config keeps `post_type_supports`
  editor support (i.e., keeps its native editor).
- `MetaBox::shouldUseBlockEditor()` (the `use_block_editor_for_post` filter
  callback) returns the block editor's native decision **unchanged** when no
  config resolves, and only forces classic/SEK takeover when it does.
- `main.yaml` is confirmed (evaluator-result-1.md, Qualitative Review) as an
  **unmodified**, still-working catch-all: `ConfigLoader::getConfigForPostType`
  was not touched, and `test_main_yaml_makes_takeover_apply_to_all_post_types`
  locks in that a bare `main.yaml` (no per-type file) makes `hasConfig()`
  true for *any* post type. This is the fact behind every "main.yaml is a
  catch-all, not a per-post-type file" sentence added in this task.
- The prompt's per-line pointers (`install.mdx:49-51`, `install.mdx:30-32`,
  `sek-yml.mdx:25`/`reference/sek-yml.mdx:20`) were re-verified against
  current file content before editing — the line numbers matched (no drift
  since task-creation), but the exact prose was re-read directly (per
  `handoff-runtime-read`) rather than trusted from the prompt's quoted
  excerpts.
- Per the prompt's explicit instruction, no `.sek.yml` per-post-type block
  was invented anywhere — every new sentence states the per-post-type
  granularity comes from **config-file presence** under `postTypes`, never
  from a key inside `.sek.yml`.

## Enumerate-then-reconcile table (`enumerate-then-reconcile-for-completeness-contracts`, weight 3)

Ran the prescribed inventory-independent sweep:

```
rg -n 'block editor|Gutenberg|replaces the (default |block )?editor|takes over|\.sek\.yml|config/post-types|main\.yaml|opt-in|opts in|configured post type|post type' docs-site/src/content/docs/
```

plus a follow-up sweep for phrasing the regex could miss across a line-wrap
(`native editor|classic editor|SEK editor|the editor (loads|replaces|mounts)|mounts (the )?editor|every post type|all post types`), which is how
`install.mdx:49-51` ("The SEK editor replaces the\n   default editor…") was
caught — the primary regex's `replaces the (default |block )?editor`
alternation does not span the line-wrap in the MDX source, so a hand-read of
every hit's surrounding prose (as required) plus a second targeted regex
were both necessary; grep alone under-counted this hit.

Every hit from both sweeps, reconciled to exactly one disposition. `n/r`
(not-relevant) is used for hits where "post type" / "opt-in" / `.sek.yml`
appears in prose that makes no claim about editor takeover scope (schema
field references, CLI command lists, migration mechanics, diagram labels,
TOC blurbs) — these were read in full and confirmed non-claim-bearing, not
skipped.

| page:line | current phrasing (pre-edit) | disposition | reason |
|---|---|---|---|
| `editing/live-preview.mdx:7` | "It's **opt-in per post type**: a post type only shows a preview panel if its config turns the capability on…" | keep | Correct for the live-preview capability (a different opt-in than editor takeover); used as the model phrasing per the prompt. Not touched. |
| `getting-started/install.mdx:19` | "Both paths end in the same place: the plugin active, a theme carrying a `.sek.yml`, and at least one post type configured with sections." | keep | Already distinguishes theme-level (`.sek.yml`) from post-type-level ("configured with sections") correctly; no change needed. |
| `getting-started/install.mdx:29-32` | ":::note … Once the plugin is active and a theme opts in, SEK replaces the block editor for the configured post types." | reframe-blanket | Named target. "Configured" was never defined — read as if any post type is fair game once the theme opts in. Edited to state the config-resolution condition plainly + cross-link. |
| `getting-started/install.mdx:44-48` | Starter-kit steps 1–2 (activate plugin, activate theme). | not-relevant | Theme/plugin activation only; no post-type-takeover claim. |
| `getting-started/install.mdx:49-51` | "Open a page… The SEK editor replaces the\n default editor, and the starter kit's sections are available…" | reframe-blanket | Named target (spans a line-wrap the primary regex misses). Reads as unconditional. Edited to name *why* (`page` resolves via `main.yaml`). |
| `getting-started/install.mdx:57-61` | Plugin-only path intro ("the same three things the starter kit ships"). | not-relevant | Restates the three artefacts; makes no independent takeover-scope claim. |
| `getting-started/install.mdx:65-78` | ".sek.yml add/opt-in step, directory choice, code sample." | keep | Purely theme-level opt-in instructions — correctly scoped already, no post-type conflation. |
| `getting-started/install.mdx:89-91` | "Configure a post type… SEK falls back to `main.yaml` for the `page` post type when no more specific config exists." | keep | Named in prompt's keep list. Already describes the `main.yaml` fallback correctly. |
| `getting-started/install.mdx:94-102` | `main.yaml` code sample. | not-relevant | Code block; no prose claim. |
| `getting-started/install.mdx:104-106` | "Once the plugin is active, the theme carries a `.sek.yml`, and a post type lists at least one section, editing works exactly as it does on the starter-kit path." | keep | Named in prompt's keep list. Already states the per-post-type condition (a section must be listed) alongside the theme condition. |
| `defining-sections/sek-yml.mdx:2-9` | Title/description/intro ("A theme is not usable by SEK until it opts in…"). | keep | Theme-level opt-in framing; accurate as written, no post-type conflation. |
| `defining-sections/sek-yml.mdx:12-21` | File example + keys table. | not-relevant | Mechanical file contents; no scope claim beyond what the table cells state, which are accurate. |
| `defining-sections/sek-yml.mdx:23-26` | "…no per-post-type block. A theme is either opted in (the file exists and both keys are present) or it isn't." | reframe-blanket | Named target. True of `.sek.yml` but reads as "no per-post-type opt-in exists at all." Edited: added paragraph distinguishing theme-level (binary) from per-post-type (config-resolution) levels, cross-referencing the section below. |
| `defining-sections/sek-yml.mdx:28-42` | Two starter-kit `.sek.yml` variants (code samples + framing). | not-relevant | Illustrates directory-layout flexibility; no takeover-scope claim. |
| `defining-sections/sek-yml.mdx:44-54` (post-edit: shifted by +7 lines) | "## Post-type configs" — basename-mapping + `main.yaml` fallback + allowlist. | keep | Named in prompt's keep list ("already describe the `main.yaml` fallback correctly"). Left verbatim; now cross-referenced from the new paragraph above instead of duplicated. |
| `defining-sections/sek-yml.mdx:56-77` (pre-edit numbering) | Discovery (upward search) + admin-UI bootstrap sections. | not-relevant | Describes `.sek.yml` file-discovery and creation mechanics, not editor-takeover scope. |
| `defining-sections/sek-yml.mdx:79-86` | "Where to go next" links. | not-relevant | Navigation only. |
| `defining-sections/render-pipeline.mdx:118` | "A theme opts in with three things:" (the `$sekAttr`/`data-sek-sections`/lifecycle-hooks live-preview fidelity contract). | not-relevant | A *different* "opt-in" — the template-level live-preview contract, unrelated to the theme/.sek.yml or post-type-takeover opt-ins this task disambiguates. Read in full to confirm no conflation risk; none found. |
| `defining-sections/render-pipeline.mdx:149` | "The `.sek.yml` theme opt-in — how a theme registers the sections directory…" | not-relevant | Cross-link description only. |
| `defining-sections/config-and-yaml.mdx:16` | "named as `sections` in the theme's `.sek.yml`" | not-relevant | Points at where section YAML lives; no takeover-scope claim. |
| `defining-sections/config-editor.mdx:20` | "…filename and path for post types) with **Edit**, **Duplicate**…" | not-relevant | Admin-table column description. |
| `defining-sections/config-editor.mdx:52-59` | "Getting started without an existing `.sek.yml`" — bootstrap form. | not-relevant | Theme-level `.sek.yml` bootstrap only; correctly scoped, no post-type claim. |
| `defining-sections/config-editor.mdx:63-67` | "Import Demo Content… removal is a separate, explicit, opt-in button…" | not-relevant | A UI-affordance "opt-in" (manual click vs automatic), unrelated to theme/post-type opt-in. |
| `defining-sections/cli.mdx:21-22,35-40,78,129` | `add-type`/`edit-type` commands, `.sek.yml` upward-discovery, scaffold-into-theme note, "where to go next". | not-relevant | CLI command/discovery mechanics; no editor-takeover-scope claim. |
| `reference/sek-yml.mdx:2-9` | Title/description/intro. | not-relevant | Navigation/framing only. |
| `reference/sek-yml.mdx:15` | Keys table `postTypes` row. | not-relevant | Accurate schema-reference row; no scope claim beyond the table cell. |
| `reference/sek-yml.mdx:19-20` | "There is no third key: no version field, no feature toggles, no per-post-type block." | reframe-blanket | Named target (reference-page mirror of the narrative-page target). Edited: added a paragraph scoping the statement to the file and cross-referencing `Post-type configs`. |
| `reference/sek-yml.mdx:24-33` | Discovery section + "Where to go next". | not-relevant | File-discovery mechanics and navigation; no scope claim. |
| `reference/configuration.mdx:60,72` | `preview`/`fields` schema-reference table rows. | not-relevant | Pure field-shape reference; no opt-in/takeover claim. |
| `reference/cli.mdx:18-19,34,89-93,102` | `add-type`/`edit-type` list, writes-table row, `.sek.yml` discovery note, cross-link. | not-relevant | CLI reference mechanics; mirrors the `defining-sections/cli.mdx` non-claims. |
| `index.mdx:74` | Homepage reference-card description ("…`.sek.yml`, CLI, and REST reference"). | not-relevant | Card blurb; no scope claim. |
| `changelog.mdx:30,45` | Changelog entries naming `.sek.yml` as a shipped topic. | not-relevant | Historical changelog prose; not a live behavioural claim. |
| `schema-evolution/mass-migration.mdx:16` | "…apply a section's (or a post type's) `migrations:` rules across **every** existing instance…" | not-relevant | About migration scope (section vs post-type-level rules), not about whether SEK manages the post type's editor at all. |
| `schema-evolution/migration-rules.mdx:76` | "`sectionPath) applies a section or post type's` migrations…" | not-relevant | Same as above — migration-rule scope, not editor-takeover scope. |
| `core-concepts/config-as-source-of-truth.mdx:54` | ASCII diagram label `config/post-types ── structure ──┼──▶ render`. | not-relevant | Diagram label, not prose; no claim to reconcile. |
| `getting-started/your-first-section.mdx:14-15` | "a **registration** — the section's handle added to a post type's `sections:` list, so the section becomes available in that post type's editor." | not-relevant | Describes section-level registration *within* an already-established SEK-managed post type (the walkthrough's Prerequisites already establish `page` is configured); doesn't itself claim blanket takeover. |
| `getting-started/your-first-section.mdx:27-30` | Prerequisites: "The `starterkit-classic` theme is active and carries its `.sek.yml`… The `page` post type is configured — `config/post-types/main.yaml` lists the sections…" | keep | Already states both conditions (theme opt-in AND post-type configured) explicitly and separately — a clean model of the two-level distinction, consistent with the discipline this task enforces elsewhere. |
| `getting-started/your-first-section.mdx:135,139` | "Open the `page` post-type config and add `promo` to the…" + code comment. | not-relevant | Mechanical editing instruction; no scope claim. |
| `getting-started/your-first-section.mdx:159-160` | "`main.yaml` is the config the **Page** editor loads (the file basename maps to the post-type slug; `main` is the `page` fallback)." | keep | Named in prompt's keep list. Already correct. |

A relevant hit present in the enumeration but absent from this table would be
an unfinished deliverable; none were found — every enumerated hit (both
regex passes) has a row above.

## Sweep Table

Not the `fix-all-errors`-shaped sweep table (no bundled findings with a
shared root cause) — the enumerate-then-reconcile table above serves the
completeness-contract role this task's lesson actually prescribes.

## Deviations

**Deviation 1 (pre_approved: true, budget_counted: false) — second regex pass
required to catch a line-wrapped target.** The prompt's prescribed regex
(`rg -n 'block editor|Gutenberg|replaces the (default |block )?editor|...'`)
does **not** match `getting-started/install.mdx:49-51`'s "The SEK editor
replaces the\n   default editor…" because `rg` matches per physical line and
the phrase spans a source line-wrap ("replaces the" / "default editor" on
two different lines). The prompt explicitly named this exact line range as a
target, so the gap was caught by the explicit-target list rather than
silently missed — but the enumeration step itself needed a second regex
(`native editor|classic editor|SEK editor|...`) to independently surface it,
rather than relying solely on the explicit target list. Recorded as a
task-creation-assumption correction: the completeness-contract sweep in a
future MDX-content task should account for line-wrap-spanning phrases, not
assume the prose regex captures logical sentences intact.

**Deviation 2 (pre_approved: true, budget_counted: false) — cross-references
added use in-page anchors, not new headings.** The task's "additive and
minimal" boundary ruled out adding new headings just to have an anchor
target. All three edits link to the existing `## Post-type configs` heading
in `defining-sections/sek-yml.mdx` (Starlight's auto-generated slug
`#post-type-configs`, confirmed present and unchanged), rather than
introducing a new subsection. Verified the anchor resolves via the green
Starlight build (Starlight validates internal links, including anchors,
at build time).

No other deviations. The `sek-yml.mdx` reframe was pre-approved and expected
by the prompt itself (explicitly named as a target, not a surprise), so it
is recorded here only for the auditable-completeness reason the prompt
requested ("Record any correction of a task-creation assumption… e.g… the
sek-yml.mdx reframe — as a deviation"), not because it was an unplanned
scope change.

## Coordination notes

None. This task edits only prose on three existing docs-site MDX pages; no
sibling-task deliverables are touched, no cross-task prerequisites surfaced,
and no plugin/source files were edited (ds-10-1's shipped runtime behaviour
was read, not modified).

## docs-build

```
cd docs-site && npm run build
```

Ran with `npm install` first (checked `node_modules` existed already — no
install needed). Result: **GREEN**, exit code 0. `33 page(s) built in 1.43s`.
Starlight's internal-link validation passed for all three new/edited
cross-links (`/defining-sections/sek-yml/#post-type-configs` referenced from
both `install.mdx` and `reference/sek-yml.mdx`) — a dangling anchor would
have failed the build, and it didn't. The two build warnings present
(`Entry docs → 404 was not found` and the sitemap `site` config warning) are
pre-existing, unrelated to this task's content edits (confirmed by their
generic, config-level nature — a 404-page routing note and a missing
top-level `site:` config key — neither references any file this task
touched).

## Lessons applied

- **enumerate-then-reconcile-for-completeness-contracts (weight 3,
  prescribed)** — ran the prompt's exact regex, then a second independent
  regex sweep to catch the line-wrap gap (Deviation 1), then read every
  hit's surrounding prose and reconciled all of them into the table above
  (including `not-relevant` hits, so the table is a true completeness
  ledger, not a curated subset). No hit was silently dropped.
- **handoff-runtime-read (weight 5, implied by the prompt's "mandatory
  runtime read" framing, not listed in `tasks/index.yaml` lessons but
  functionally load-bearing per this task's own prompt)** — read
  ds-10-1's `generator-result-1.md` and `evaluator-result-1.md` before
  drafting any prose, and grounded every new sentence in specific claims
  from those handoffs (cited above) rather than the task-creation-time
  description of ds-10-1's behaviour.
- **spec-assumption-verification (weight 3)** — the prompt's line-number
  pointers for the named reframe targets (`install.mdx:49-51`, `:30-32`,
  `sek-yml.mdx:25`, `reference/sek-yml.mdx:20`) were checked against live
  file content before editing rather than trusted verbatim; they matched
  (no drift since task-creation).
- **test-failures-never-out-of-scope (weight 5)** — ran the full
  `docs-build` gate and confirmed a clean exit 0 before handing forward,
  rather than passing through with unexplained warnings.
