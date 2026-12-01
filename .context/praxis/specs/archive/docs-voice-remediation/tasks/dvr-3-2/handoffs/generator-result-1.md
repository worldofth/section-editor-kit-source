# Generator Result: dvr-3-2 (remediate core-concepts, 6 pages)

## What was implemented

A construction-aware voice line-edit across the six `core-concepts/` docs-site pages:
`sections-and-fields.mdx`, `handles-and-blade.mdx`, `global-sections.mdx`,
`config-as-source-of-truth.mdx`, `reconciliation.mdx`, and `lost-values.mdx`. Every U+2014
em dash in body prose, headings, bullet-list definitions, table cells, and image alt text was
resolved by construction: appositive/parenthetical asides converted to parentheses or a
comma-pair; explanatory/summarizing constructions converted to a colon or a full-stop split;
emphatic interruptions recast so the emphasis survives without the dash. No blind global
find/replace was used anywhere; each of the 66 live-audited em dashes was read in its sentence
context and resolved individually, several forcing a genuine two-sentence restructure to avoid
stacking two colons (or a dash-plus-colon) in one sentence ahead of a trailing image or code
block, mirroring dvr-3-1's precedent for the same hazard.

Alongside the punctuation pass, four genuine terminology leaks surfaced during the read: SEK's
own primitive (a section type/section) was being called a "block" in four places across three
pages (`sections-and-fields.mdx` twice, `config-as-source-of-truth.mdx` once,
`global-sections.mdx` once). None of the four named WordPress's actual Gutenberg product (which
would have been a legitimate reference, per the `install.mdx:31` "block editor" precedent from
dvr-3-1) — all four described SEK's own section-type/instance concept using the banned,
Gutenberg-owned word. Each was reworded to `section`/`section type` (or, in the one case where
"section" would have triple-stacked in one sentence, to the neutral synonym "panel"), with no
change to the underlying fact.

The one heading-policy item the task flagged in advance was confirmed and applied:
`handles-and-blade.mdx`'s `` ## `templatePath` — from config to template `` heading carried an
em dash joining a code identifier to a sentence-case trailing clause; it is now
`` ## `templatePath`: from config to template ``, with the trailing text unchanged (it was
already sentence-case). No other heading in any of the six pages needed a capitalization change;
every heading was already sentence-case or genuinely names a UI/product label (`Inactive Fields`
is the one page title/heading-adjacent label in scope, and it is retained per the rulebook's H2
exception).

No product code, config, or generated fragment was touched. This is a punctuation/word-choice
line-edit under the truthfulness pin, not a rewrite: every path, config key, helper name,
attribute, and behavior claim in all six pages is unchanged.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/sections-and-fields.mdx` — em-dash count 16 → 0; two `block`→`section`/`section type` terminology fixes (the "content block" definition and "the block has" clause describing a section type; the table's `a promo block`→`a promo section` and `on that block`→`on that section`); one definition-list dash converted to a comma (list of two fields); two cases split into two sentences to avoid a dash-then-colon stack ahead of a trailing image.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/handles-and-blade.mdx` — em-dash count 15 → 0 (one line carried two dashes bracketing a parenthetical); the `templatePath` heading em dash converted to a colon per the task's flagged heading-policy item; one Blade-tab lead-in sentence recast (restructure, see Deviations); the "not the rendered result — so" construction converted to a comma before the coordinating conjunction "so" rather than a colon.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/global-sections.mdx` — em-dash count 10 → 0; one `block`→`panel` terminology fix (`a standardised contact block` in the local-vs-global example list, recast as `panel` rather than `section` to avoid a third `section` in one sentence); two double-dash parentheticals converted to parentheses; one admin-list sentence split in two to avoid a colon-then-colon stack ahead of a trailing image.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/config-as-source-of-truth.mdx` — em-dash count 10 → 0 (two double-dash parentheticals, one single-dash contrast converted to a comma, one `block`→`section type` terminology fix in the "no migration to run just to add a field to a section type" sentence); one "and which do not — and it keeps" construction split into two sentences, dropping the redundant leading "and."
- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/reconciliation.mdx` — em-dash count 8 → 0 (two double-dash parentheticals converted to parentheses; the rest clean colon/full-stop swaps).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/lost-values.mdx` — em-dash count 7 → 0 (two double-dash parentheticals converted to parentheses; the rest clean colon/comma swaps, including one dash-before-"but" converted to a comma).

Absolute paths above; `git diff --stat`: 72 insertions, 72 deletions across the six files (no line-count change on any file — every conversion is a same-line punctuation/word substitution, no lines added or removed).

## Deviations

No deviation from the task's approach (construction-aware, never blind replace). Several
conversions forced a genuine sentence restructure rather than a clean punctuation swap — the A1
evidence the task asked me to surface — and one wording choice beyond a mechanical swap. All are
listed below with the meaning-preservation basis.

1. **`sections-and-fields.mdx` — "list of cards" sentence split.** Original: `"...section
   instances stack as a list of cards — each row below is one instance of a section type, with
   its own values:"` (a trailing colon already introduces the image below). Converting the dash
   to a second colon would stack two colons doing different jobs in one sentence. Restructured
   to two sentences: `"...stack as a list of cards. Each row below is one instance of a section
   type, with its own values:"` — the trailing colon before the image is preserved; the
   dash-joined clause becomes its own sentence. No fact changed.

2. **`sections-and-fields.mdx` — "hero section rendered live" recast.** Original: `"...template
   with its own values filled in — here, a \`hero\` section instance rendered live:"`. Same
   trailing-colon-before-image hazard. Recast as `"...filled in. Here's a \`hero\` section
   instance rendered live:"`, matching the "Here's the hero section..." construction already used
   elsewhere on the sibling page `handles-and-blade.mdx` (line 94), so the phrasing is consistent
   with a construction that was already in the corpus, not invented.

3. **`handles-and-blade.mdx` — Blade-tab lead-in recast.** Original: `"The same contract, in
   Blade syntax — note \`{!! $sekAttr !!}\` (unescaped, because it is an attribute string), and
   rendered in a Sage theme:"` — a dash-joined clause ahead of a trailing colon introducing a code
   block, with an already-open parenthetical inside the dash-joined clause. Recast as two
   sentences: `"Here is the same contract in Blade syntax, rendered in a Sage theme. Note
   \`{!! $sekAttr !!}\` (unescaped, because it is an attribute string):"`. Every fact survives:
   same contract, Blade syntax, Sage theme, the `$sekAttr` escaping note, and the trailing colon
   into the code block.

4. **`handles-and-blade.mdx` — "not the rendered result — so" comma swap.** Original: `"...not
   the rendered result — so one rendered example is enough."` The dash joins two clauses via the
   coordinating conjunction "so," which is the textbook case for a comma-before-conjunction, not
   a colon (a colon reads oddly ahead of "so"). Converted to a comma: `"...not the rendered
   result, so one rendered example is enough."` Grammatical correction only; no wording changed.

5. **`config-as-source-of-truth.mdx` — "and which do not — and it keeps" split.** Original:
   `"...which do not — and it keeps the homeless ones instead of dropping them."` The dash
   introduces a new independent clause that already starts with "and," so converting the dash to
   a colon or comma would leave a redundant conjunction. Split into two sentences and dropped the
   leading "and": `"...which do not. It keeps the homeless ones instead of dropping them."` Same
   two claims (SEK knows which values are homed vs. homeless; it keeps the homeless ones) survive
   as two sentences.

6. **`global-sections.mdx` — admin-list sentence split.** Original: `"Global sections get their
   own admin list — every saved global section, by name, category, and when it was last
   updated:"` (trailing colon before the image, same hazard as #1). Split: `"Global sections get
   their own admin list. It shows every saved global section, by name, category, and when it was
   last updated:"` No fact changed; the trailing colon before the image is preserved.

7. **Terminology — four `block` → `section`/`section type`/`panel` leaks (see Files changed for
   locations).** None of the four named WordPress's actual Gutenberg block editor (the
   legitimate-reference case the rulebook carves out and dvr-3-1 exercised at
   `install.mdx:31`); all four described SEK's own section-type/section-instance concept using
   the banned, Gutenberg-owned word, so all four were reworded. The `global-sections.mdx` instance
   used "panel" rather than "section" specifically to avoid tripling the word "section" inside one
   sentence that already contains "global section" and would otherwise contain a second "section"
   in the example list; this is a synonym substitution, not a fact change (the example remains an
   illustrative placeholder for "some piece of shared content," not a literal claim about a named
   SEK primitive).

No em dash was found in any imported generated fragment for these six pages (none of the six
import a `_generated/*.mdx` fragment — confirmed by grep below), so there is no coordination note
to raise for Phase 2 scope.

## Coordination notes

None. Confirmed via `rg -n '_generated|import.*fragment'` across all six pages: zero matches. None
of the six core-concepts pages import a generated field-reference fragment, so Phase 2's
remediation boundary was never in play for this batch.

## Acceptance Reasoning

**Per-page em-dash sweep (inventory-independent completeness check, per
`enumerate-then-reconcile-for-completeness-contracts`).** Ran two independent zero-hit checks per
page — `rg -o '—' <page> | wc -l` and a separate Python `str.count('—')` pass — rather than relying
on the task-creation-time hypothesis or the research audit's line list alone:

```
sections-and-fields.mdx        U+2014 count: 0   (16 em dashes converted)
handles-and-blade.mdx          U+2014 count: 0   (15 em dashes converted, incl. one double-dash line)
global-sections.mdx            U+2014 count: 0   (10 em dashes converted)
config-as-source-of-truth.mdx  U+2014 count: 0   (10 em dashes converted)
reconciliation.mdx             U+2014 count: 0   (8 em dashes converted)
lost-values.mdx                U+2014 count: 0   (7 em dashes converted)
```

Total: 66 em dashes converted across the six pages, all construction-aware, zero remaining.
Double-hyphen sentence-break check (`' -- '`) also ran per page via the same two methods: 0 hits
in all six pages, both before and after editing (none of the six pages used that construction).

**Banned-term grep (zero-hit evidence, prose only).** Ran `rg -ni` per page against the full
19-term bank (`solution|page builder|block|custom|content type|seamless|frictionless|effortless|
easy|simple|powerful|robust|disrupt|revolutionary|game-changing|innovative|smart|clever`) plus a
separate `component` sweep, post-edit:

- 19-term bank: 0 hits in all six pages. (Pre-edit, `block` hit 4 times across three pages — see
  Deviations item 7 — all four resolved.)
- `component`: 3 nominal hits, all import-path code surface, exempt per the rulebook's
  React-code-identifier carve-out: `handles-and-blade.mdx:6`
  (`'@astrojs/starlight/components'`), `global-sections.mdx:6-7`
  (`'../../../components/Premium.astro'`, `'../../../components/PremiumAside.astro'`). Zero
  `component` hits in prose.
- `content type`: 0 hits in any of the six pages (the task's terminology item 3, `content type` →
  `post type`, was not exercised by this batch's actual prose; no instance existed to convert).

**`handles-and-blade.mdx` heading disposition.** The `` ## `templatePath` — from config to
template `` heading (task-flagged, confirmed live) is now `` ## `templatePath`: from config to
template ``. The trailing clause `from config to template` was already sentence-case; no
capitalization change was needed beyond the dash-to-colon swap. `` `templatePath` `` stays in
backticks (H4, a config key) throughout.

**Meaning-preservation basis for the seven restructured items** (see Deviations 1-7 above for the
line-level reasoning): each restructure preserves the exact technical claim of the original — no
fact, path, config key, attribute, or behavior was dropped or altered, only how the clauses are
joined or (in the terminology cases) which non-banned synonym names the same concept.

**Truthfulness pin — facts preserved verbatim through every conversion.** Every signature, path,
config key, and behavior claim across the six pages is byte-identical to before editing except
where the conversion touched punctuation or the four terminology recasts named above. Concretely
preserved verbatim: `blocks/<handle>.yaml` file-basename/registration-entry/handle agreement
rule; the `templatePath` dotted-path resolution and its `blocks.hero` → `blocks/hero.php` example;
the `$data`/`$sekAttr` render-contract pair, including `$sekAttr`'s live-preview-only
`data-section-id` marker and empty-string-on-front-end behavior; the `sek_text()` /
`sek_image()` / `icon()` helper names and their plugin-provided-global vs. theme-helper
distinction; the reconciliation mount-time behavior (missing fields get defaults, removed fields
move to `lostValues`, re-added fields recover automatically, handle-matching, recursive descent
through `sections`/`children`/`tabs`); the `lostValues` store and Inactive Fields panel behavior;
the global-section premium-badge disposition (in free vs. premium only, never how it is built);
the `_sek_data` post-meta storage claim; every code block (YAML, PHP, Blade) is untouched.

**`docs-build` result.** `cd docs-site && npm run build` — exit 0. Build log: `[build] 32
page(s) built in 1.28s` / `[build] Complete!`, matching dvr-3-1's page count (the docs tree's
total page count is unaffected by this content-only edit). The same two pre-existing baseline
warnings from dvr-3-1 recurred (`[WARN] [content] Entry docs → 404 was not found.` and `[WARN]
[@astrojs/sitemap] The Sitemap integration requires the \`site\` astro.config option.`) — both
confirmed unrelated to the six edited pages (a missing `docs` content-collection 404 entry and a
missing `site` key in `astro.config.mjs`), neither blocks the build (exit 0), so per
`test-failures-never-out-of-scope` they were investigated and confirmed non-blocking rather than
silently ignored.

## Lessons applied

- **`enumerate-then-reconcile-for-completeness-contracts`**: the task-creation-time per-page
  hypothesis (research section 3) was used only to size effort. The actual completeness check was
  an inventory-independent live sweep run via two separate methods per page (`rg -o | wc -l` and
  Python `str.count`), both landing at exactly 0 for all six pages post-edit — that zero-hit dual
  evidence is reproduced verbatim in the Acceptance Reasoning section above, not just claimed in
  prose. The live sweep also surfaced the four `block` terminology leaks that no line-number
  hypothesis in the task prompt had named, confirming the live per-page read (not the audit list)
  is the discipline that matters for completeness.
- **`test-failures-never-out-of-scope`**: ran `docs-build` after all edits and confirmed exit 0
  with 32 pages built before considering the task done; the two pre-existing warnings were
  investigated and confirmed unrelated/non-blocking rather than waved through as "baseline, not
  our fault."

## Process reflection

Written separately to `handoffs/process-reflection-generator.md`.
