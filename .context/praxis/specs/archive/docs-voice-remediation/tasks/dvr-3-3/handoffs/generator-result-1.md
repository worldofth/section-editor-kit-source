# Generator Result: dvr-3-3 (remediate defining-sections batch A, 4 densest pages)

## What was implemented

A construction-aware voice line-edit across the four `defining-sections/` docs-site pages named
in scope: `render-pipeline.mdx`, `field-types.mdx`, `config-and-yaml.mdx`, and `sek-yml.mdx`.
Every U+2014 em dash in body prose, headings, table cells, YAML frontmatter, and YAML
code-block comments/`description:` values was resolved by construction, never by a blind global
replace: appositive/parenthetical asides converted to parentheses or a comma-pair; explanatory
or summarizing constructions converted to a colon or split into two sentences; a handful of "—
so" emphatic-joiner constructions converted to a comma before the coordinating conjunction "so"
(the textbook comma-before-conjunction case, consistent with dvr-3-2's precedent). `field-types.mdx`'s
frontmatter `description` em dash was converted the same way (colon), matching its body-prose
sibling sentence. `sek-yml.mdx`'s two YAML-comment em dashes inside fenced code blocks were also
converted (colons); per the research audit, em dashes are never valid code and these are
documentation-prose leaking into a code fence, in scope like any other prose em dash.

Alongside the punctuation pass, three genuine terminology leaks surfaced during the read, all
resolved:

1. `render-pipeline.mdx` called a section instance "a CTA block" twice (once in prose, once in
   an image alt text) while walking through the Blade-vs-classic render-mode comparison. Neither
   use named WordPress's actual Gutenberg block editor; both described SEK's own section-instance
   concept using the banned, Gutenberg-owned word. Both reworded to "a CTA section," with no
   change to the underlying fact (the same premium-showcase screenshot, same render path).
2. `sek-yml.mdx` used "no per-post-type block" to describe the absence of a per-post-type stanza
   inside the `.sek.yml` file itself. This is a generic-English "chunk of a file" sense, not a
   reference to SEK's section primitive or to Gutenberg, but it is still the banned word `block`
   in prose, so it was reworded to "no per-post-type entry" (same fact: the file has only the two
   top-level keys, no per-post-type breakdown).
3. `config-and-yaml.mdx:140` (the task-flagged A5 borderline `component` site): see the dedicated
   disposition below.

No other heading-policy change was needed: every heading across the four pages was already
sentence-case (including technical proper nouns like "PHP" and "Blade," which are exempt under
H2/H5), and no heading in any of the four pages carried an em dash, so there was no
`templatePath`-style heading-dash conversion this batch (unlike dvr-3-2's `handles-and-blade.mdx`
precedent). No product code, config, or generated fragment was touched. This is a
punctuation/word-choice line-edit under the truthfulness pin, not a rewrite: every path, config
key, filter name, helper name, CLI command, and behavior claim across all four pages is
unchanged.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/render-pipeline.mdx` — em-dash count 26 → 0; two `block`→`section` terminology fixes (prose + image alt text, both describing the same premium-showcase CTA section); one "— so" → comma-before-"so" fix; one sentence split (the "produce the same output ... here's a section" trailing-colon-before-image hazard, same shape as dvr-3-2's precedent); no heading changes needed (none carried an em dash or Title Case drift).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/field-types.mdx` — em-dash count 23 → 0 (includes the frontmatter `description` fix at line 3); no terminology leaks found; `block-padding` (a real field-type identifier, backticked, listed alongside `select`/`radio`/`checkbox`/`button-group`/`icon`) is exempt as a code/config identifier, not a prose use of "block"; no heading changes needed.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/config-and-yaml.mdx` — em-dash count 19 → 0; the `config-and-yaml.mdx:140` `component` A5 disposition: reworded (see below); one YAML `description:` sample-value em dash converted to a colon; no heading changes needed.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/sek-yml.mdx` — em-dash count 17 → 0; one `block`→`entry` terminology fix (the "no per-post-type block" generic-file-structure sense); two YAML-comment em dashes inside fenced code blocks converted to colons; one sentence split (the "both are equally valid — `.sek.yml` doesn't prescribe..." trailing-colon-before-code-block hazard); no heading changes needed.

All four files: `git diff --numstat` shows equal insertions/deletions per file (21/21, 22/22,
25/25, 19/19) — every conversion is a same-line punctuation/word substitution; no lines were
added or removed by this edit.

## Deviations

No deviation from the task's prescribed construction-aware approach. Two items forced a genuine
sentence restructure (A1 evidence), and one item is the task-flagged A5 judgment call. All three
are listed below with the meaning-preservation basis.

1. **`render-pipeline.mdx` — "produce the same output ... here's a section" split.** Original:
   `"Both branches produce the same output for the same input — here's a section further down the
   page (a CTA block) rendered live through the Blade branch on the premium showcase:"` (a
   trailing colon already introduces the image on the next line). Converting the dash to a second
   colon would stack two colons doing different jobs in one sentence, immediately ahead of an
   image embed — the exact hazard dvr-3-2 flagged and worked around. Restructured to two
   sentences: `"Both branches produce the same output for the same input. Here's a section
   further down the page (a CTA section) rendered live through the Blade branch on the premium
   showcase:"` The trailing colon before the image is preserved; the dash-joined clause becomes
   its own sentence. No fact changed (same two render branches, same screenshot, same claim of
   identical output). The `block`→`section` terminology fix riding along in the same sentence is
   documented separately above.
2. **`sek-yml.mdx` — "both are equally valid ... doesn't prescribe" split.** Original: `"The two
   starter-kit themes point these keys at different conventions, and both are equally valid —
   \`.sek.yml\` doesn't prescribe a directory layout, only that the plugin (and the CLI) can find
   it from these two keys:"` followed immediately by two YAML code blocks. Converting the dash to
   a colon here would stack against the sentence's own trailing colon introducing the code blocks.
   Restructured to two sentences: `"...and both are equally valid. \`.sek.yml\` doesn't prescribe
   a directory layout, only that the plugin (and the CLI) can find it from these two keys:"` Same
   trailing-colon-before-code-block hazard as item 1, same fix shape. No fact changed.
3. **`config-and-yaml.mdx:140` — the A5 `component` disposition: reworded.** Original: `"...the
   React editor reads the resolved config tree and, for every field entry, dispatches on \`type\`
   to the matching field component (\`FieldRenderer\`'s component registry) to render that field's
   input."` Both uses of "component" here are prose common-noun usage (a generic "field
   component" and a generic "component registry"), not a backtick-wrapped React identifier — the
   rulebook's exemption is for React *code identifiers* (e.g., a named component like
   `SelectField`), which this is not. A clean synonym exists without sacrificing technical
   precision: "renderer." Reworded to: `"...dispatches on \`type\` to the matching field renderer
   (\`FieldRenderer\`'s registry of them) to render that field's input."` The technical claim is
   unchanged and, if anything, slightly more precise: `FieldRenderer` holds a registry keyed by
   `type`, and dispatch resolves the matching entry in that registry to render the field. Chose
   reword over keep because Discipline 5/H8 governs docs prose broadly and a same-precision,
   non-banned synonym was available; had no clean synonym existed, the task's A5 fallback (keep,
   citing the code-surface exemption) would have applied instead.

## Coordination notes

`field-types.mdx` imports three generated fragments from `_generated/*.mdx`
(`select.mdx`, `text.mdx`, `children.mdx`). Confirmed via a live em-dash grep against all three
generated files: `0` hits in each, consistent with dvr-2-1's fix already having remediated the
generator's format strings and regenerated the fragments. No coordination note is required for
Phase 2 — the fragments were already clean at the start of this task and were not touched.

## Acceptance Reasoning

**Per-page em-dash sweep (inventory-independent completeness check, per
`enumerate-then-reconcile-for-completeness-contracts`).** Ran `rg -o '—' <page> | wc -l` per page,
independent of the task-creation-time hypothesis (research section 3's counts), both before and
after editing:

```
render-pipeline.mdx    U+2014 count: 0   (26 em dashes converted)
field-types.mdx        U+2014 count: 0   (23 em dashes converted, incl. 1 frontmatter description)
config-and-yaml.mdx    U+2014 count: 0   (19 em dashes converted, incl. 1 YAML description: value)
sek-yml.mdx             U+2014 count: 0   (17 em dashes converted, incl. 2 YAML code-comment em dashes)
```

Total: 85 em dashes converted across the four pages, all construction-aware, zero remaining.
Double-hyphen sentence-break check (`' -- '`) also ran per page: `0` hits in all four pages, both
before and after editing (none of the four pages used that construction).

**Banned-term grep (zero-hit evidence, prose only).** Ran `rg -ni` per page against the full
19-term bank (`solution|page builder|block|custom|content type|seamless|frictionless|effortless|
easy|simple|powerful|robust|disrupt|revolutionary|game-changing|innovative|smart|clever`) plus a
separate `component` sweep, post-edit:

- 19-term bank: `0` hits in `render-pipeline.mdx`, `config-and-yaml.mdx`, and `sek-yml.mdx`.
  `field-types.mdx` shows one nominal hit — `` `block-padding` `` at line 37, a real field-type
  identifier listed alongside `select`/`radio`/`checkbox`/`button-group`/`icon` (all types that
  require an `options` object). This is a backticked code/config identifier, not a prose use of
  the concept "block" — exempt under the same reasoning the rulebook applies to React code
  identifiers and import paths. (Pre-edit, `block` hit 3 times across two pages — the two
  `render-pipeline.mdx` "CTA block" instances and `sek-yml.mdx`'s "per-post-type block" — all three
  resolved; see Deviations and Files changed.)
- `component`: `0` hits in all four pages, including `config-and-yaml.mdx` (the A5 site was
  reworded away entirely, per Deviation 3 above, rather than kept under the code-identifier
  exemption).
- `content type`: `0` hits in any of the four pages (this batch's terminology item — `content
  type` → `post type` — belongs to dvr-3-4, batch B; no instance existed in these four pages to
  convert).

**Heading disposition.** Every heading in all four pages (`## Two render entry points`, `## The
recursive descent`, `## Classic PHP vs Blade`, `## Where a section config lives`, `## The file`,
etc.) was already sentence-case, with technical proper nouns (`PHP`, `Blade`, `YAML`) retaining
their exact casing per H5. No heading in any of the four pages carried an em dash, so no
heading-dash conversion was needed this batch (contrast dvr-3-2's `templatePath` heading fix,
which does not recur here).

**Meaning-preservation basis for the two restructured items and the one reworded item** (see
Deviations 1–3 above for the line-level reasoning): each restructure or reword preserves the exact
technical claim of the original — no fact, path, config key, filter name, helper name, CLI
command, or behavior was dropped or altered, only how the clauses are joined or (in the
`component`/`block` cases) which non-banned word names the same concept.

**Truthfulness pin — facts preserved verbatim through every conversion.** Every signature, path,
config key, filter, CLI command, and behavior claim across the four pages is byte-identical to
before editing except where the conversion touched punctuation or the three terminology recasts
named above. Concretely preserved verbatim: `SectionRenderService`'s two entry points
(`renderSection($templatePath, $values, $sekAttr)` and `render($postId, $valuesRecord)`) and their
exact signatures; the recursive-descent discriminator behavior (`sections`/`children`/`tabs`,
orphan-skip); the `sek/render_mode` filter, its default `'sage'`, and the
`add_filter('sek/render_mode', fn () => 'classic')` opt-out; the `blocks.`/`sections.` `templatePath`
allowlist; the `sek()`/`sek_text()`/`sek_image()`/`icon()` helper contract, including
`sek_text()`'s shortcode compound-shape composition and the save-time-vs-render-time sanitisation
split; the `$sekAttr` live-preview fidelity contract (`{!! $sekAttr !!}`, `data-sek-sections`,
`window.sekInit`/`window.sekDestroy`); the `BaseFieldConfig` base shape and the three
type-specific-config shapes (nested-required, nested-optional, sibling-properties); every field
type named (`select`, `text`, `children`, `tabs`, `repeater`, `block-padding`, etc.); the `.sek.yml`
two-key shape (`postTypes`, `sections`), its upward-search discovery, the `main.yaml` fallback, and
the Config Editor admin-UI bootstrap form's two default paths; the `ConfigLoader` YAML-discovery
path and the `handle`-must-match-basename rule; the `FieldRenderer` registry-dispatch behavior
(now named with the reworded "renderer" synonym, same mechanism); every code block (YAML, PHP,
Blade, shell) is untouched.

**`docs-build` result.** `cd docs-site && npm run build`: exit `0`. Build log: `[build] 32
page(s) built in 1.24s` / `[build] Complete!`, matching dvr-3-1's and dvr-3-2's page count (the
docs tree's total page count is unaffected by this content-only edit). The same pre-existing
baseline warning recurred (`[WARN] [@astrojs/sitemap] The Sitemap integration requires the
\`site\` astro.config option.`) — confirmed unrelated to the four edited pages (a missing `site`
key in `astro.config.mjs`), does not block the build (exit 0), so per
`test-failures-never-out-of-scope` it was investigated and confirmed non-blocking rather than
silently ignored.

**Conventions for dvr-3-4 (batch B) to mirror.** Since dvr-3-4 depends on this task and mirrors
its conversion approach:

- Definition-list-style `**term** — description` patterns convert to `**term**: description`
  (colon), never dropping the bold term markers.
- Double-dash appositive/listing asides (`X — a, b, and c — Y`) convert to parentheses:
  `X (a, b, and c) Y`.
- Single-dash appositive/clarifying asides convert to parentheses when short, or a comma when the
  aside is itself already inside an existing paren (avoid nested parens).
- Explanatory/summarizing single dashes convert to a colon, UNLESS the sentence already ends with
  (or shortly follows) a trailing colon introducing an image or code block — in that case, split
  into two sentences instead of stacking two colons in one sentence (the dvr-3-2-established
  hazard, reconfirmed twice this batch).
- "`— so`" constructions (dash joining two clauses via a coordinating conjunction) convert to a
  comma before the conjunction, not a colon.
- YAML-comment and YAML `description:` value em dashes inside fenced code blocks are in scope
  (documentation prose leaking into code, not literal code) and convert the same way as body
  prose.
- `component` in prose (not a backtick-wrapped React identifier) does not automatically qualify
  for the code-surface exemption — check first whether a clean, equally precise synonym exists
  (`renderer` worked here); only fall back to "keep" when no clean synonym exists without
  sacrificing precision.
- `block` describing SEK's own section/instance concept is always a leak, even in generic-sounding
  phrasing like "a CTA block" or "no per-post-type block" — reword every instance; a backticked
  field-type identifier that happens to contain the substring (`block-padding`) is exempt.

## Lessons applied

- **`enumerate-then-reconcile-for-completeness-contracts`**: the task-creation-time per-page
  hypothesis (research section 3's counts: render-pipeline 26, field-types 23, config-and-yaml 19)
  was used only to size effort and was confirmed exactly correct by the live count, but the actual
  completeness check was the inventory-independent live sweep (`rg -o '—' <page> | wc -l`) run
  per page post-edit, landing at exactly `0` for all four pages — that zero-hit evidence is
  reproduced verbatim in the Acceptance Reasoning section above, not just claimed in prose. The
  live sweep also surfaced the three terminology leaks (two `block` instances in
  `render-pipeline.mdx`, one in `sek-yml.mdx`, plus the `component` A5 site) that a
  line-number-anchored hypothesis alone would not have forced a full-sentence re-read to catch.
- **`test-failures-never-out-of-scope`**: ran `docs-build` after all edits and confirmed exit `0`
  with 32 pages built before considering the task done; the one pre-existing sitemap warning was
  investigated and confirmed unrelated/non-blocking (missing `site` key in `astro.config.mjs`,
  present before this task and orthogonal to these four pages) rather than waved through as
  "baseline, not our fault."

## Process reflection

Written separately to `handoffs/process-reflection-generator.md`.
