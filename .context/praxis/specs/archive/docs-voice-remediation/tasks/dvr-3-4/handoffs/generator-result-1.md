# Generator Result: dvr-3-4 (remediate defining-sections batch B, 3 pages, incl. content type to post type)

## What was implemented

A construction-aware voice line-edit across the three remaining `defining-sections/` docs-site
pages (batch B): `cli.mdx`, `global-sections-authoring.mdx`, and `config-editor.mdx`. Every
U+2014 em dash in body prose, headings, definition-list bullets, image alt text, and YAML
frontmatter was resolved by construction, mirroring dvr-3-3's (batch A) established conventions
(read at runtime from `tasks/dvr-3-3/handoffs/generator-result-1.md`): appositive/parenthetical
asides became parentheses or a comma (comma when already nested inside an existing paren, to
avoid nested parens); explanatory/summarizing dashes became a colon; a "— so" clause-joiner
became a comma before "so"; double-dash appositive listing asides became parentheses; and one
site whose sentence already ended in a trailing colon introducing an image was split into two
sentences rather than stacking two colons.

Alongside the punctuation pass, the task's required terminology fix landed: `global-sections-authoring.mdx`'s
four research-flagged `content type` occurrences (L23, L35, L55, L59 verified live at those exact
line numbers) were replaced with `post type`, and a fifth site the live sweep surfaced that the
research audit's line-anchored hypothesis didn't name — the hyphenated adjectival form
`content-type handle` at line 58 — was replaced with `post-type handle` for the same reason
(same banned-term leak, adjectival form). One additional terminology leak surfaced during the
close read, consistent with dvr-3-3's A5-adjacent `block` precedent: `global-sections-authoring.mdx`
line 96 described the Add Section picker's job as letting an author "pick a shared block" when
the referent is SEK's own global-section concept, not Gutenberg's block editor; reworded to "pick
a shared section" (same fact: the field type in question is `global-section`).

No heading-policy change was needed on `cli.mdx` or `global-sections-authoring.mdx`; every
heading in both was already sentence-case. `config-editor.mdx` carried the task-flagged salient
judgment call at `## Sections and Post Types` (line 16): both `Sections` and `Post Types` are
genuine UI-label submenu names (confirmed against the page's own prose: "The two visible
submenus, **Sections** and **Post Types**"), so the heading is exempt from sentence-casing under
H2 and needed no edit — `Sections` is also the sentence-initial word, so no visible casing change
would occur even under strict sentence-case, but the disposition (both words are UI labels, not
a sentence-case violation) is recorded here per the task's requirement.

This is a punctuation/word-choice line-edit under the truthfulness pin, not a rewrite: every
signature, CLI command, config key, path, filter, and behavior claim across all three pages is
unchanged except where the conversion touched punctuation or the four terminology recasts named
above.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/cli.mdx` — em-dash count 17 → 0; one "— so" → comma-before-"so" fix (line 8); the ` -- ` at line 16 (`$ npm run sek -- --help`) verified as genuine npm double-dash argument-forwarding syntax inside a fenced code block, not a sentence break, and left untouched (the surrounding prose explicitly explains this convention); no terminology leaks (no `content type` on this page); no heading changes needed (all headings already sentence-case).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/global-sections-authoring.mdx` — em-dash count 16 → 0; five `content type`/`content-type` → `post type`/`post-type` replacements (L23, L35, L55, L58 hyphenated form, L59); one `block` → `section` terminology fix (L96, "pick a shared block" → "pick a shared section", describing SEK's own global-section concept); no heading changes needed (all headings already sentence-case).
- `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/config-editor.mdx` — em-dash count 15 → 0; no terminology leaks (no `content type` on this page); one heading-policy disposition recorded (`## Sections and Post Types` — both words are genuine UI labels, no edit needed).

`git diff --numstat` shows equal insertions/deletions per file (18/18, 22/22, 17/17) — every
conversion is a same-line punctuation/word substitution; no lines were added or removed by this
edit.

## Sweep Table (banned-term / code-identifier exemptions confirmed post-edit)

| Candidate site | Decision | Reason |
|---|---|---|
| `cli.mdx:59,65,80,81` — `` `blocks/<handle>.yaml` ``, `` `blocks.promo` ``, `` `sections: blocks` ``, `` `blocks.<handle>` `` | exempt | Backticked literal directory-name/config-value identifiers matching the real `.sek.yml` `sections: blocks` convention (confirmed against `global-sections-authoring.mdx` and `config-editor.mdx`'s own use of the same literal), not prose use of the concept "block" — same exemption class as dvr-3-3's `block-padding` |
| `global-sections-authoring.mdx:86` — `` # blocks/promo-band.yaml `` | exempt | YAML-comment file path naming the real `blocks/` directory, code/path identifier |
| `global-sections-authoring.mdx:96` — "pick a shared block" | fix | Prose describing SEK's own global-section concept with the banned word; reworded to "pick a shared section" |
| `config-editor.mdx:56` — `` `resources/views/blocks` `` | exempt | Backticked literal default directory-path value shown in the setup-form description, code/config identifier |
| `global-sections-authoring.mdx:6-7`, `config-editor.mdx:6` — `components/Premium.astro`, `components/PremiumAside.astro` | exempt | Import paths, code surface, same exemption dvr-3-3 applied |
| `global-sections-authoring.mdx` L23, L35, L55, L59 — `content type` | fix | Task-required terminology replacement to `post type` |
| `global-sections-authoring.mdx` L58 — `content-type handle` | fix | Same banned-term leak in hyphenated adjectival form; not named by the research hypothesis but surfaced by the live inventory-independent sweep; replaced with `post-type handle` |

## Deviations

One item beyond the task's explicitly-flagged sites, documented for auditability (not a
deviation from the prescribed approach, but worth recording since it extends past the
research-hypothesis floor):

1. **`global-sections-authoring.mdx:58` — the fifth `content-type` site.** The research audit and
   the task prompt named exactly four `content type` sites (L23, L35, L55, L59). The live,
   inventory-independent sweep (`rg -Fo 'content-type' <page>`, run per
   `enumerate-then-reconcile-for-completeness-contracts`) surfaced a fifth: the hyphenated
   adjectival form "a reserved, standalone content-type handle" at line 58, part of the same
   sentence discussing the reserved `global` post-type identifier. This is the identical banned
   term (`content type`) in its adjective-before-noun form, not a distinct construction, so it
   was replaced with `post-type handle` under the same requirement #2 mandate, preserving the
   sentence's grammar and lowercase convention. No fact changed: `global` is still described as
   the reserved, standalone identifier for the post-type config file.
2. **`global-sections-authoring.mdx:96` — the "pick a shared block" reword.** Not a
   task-prescribed site, but the same `block`-describing-SEK's-own-concept leak dvr-3-3
   established as always-reword (see its handoff's "conventions to mirror" list, final bullet).
   Reworded to "pick a shared section" with no change to the underlying fact (the field type
   being described is `global-section`).

No sentence-restructure was forced by the em-dash conversions themselves beyond the two
documented split cases in Acceptance Reasoning below (both mirroring dvr-3-3's trailing-colon-
before-image hazard).

## Coordination notes

None. `cli.mdx`, `global-sections-authoring.mdx`, and `config-editor.mdx` do not import any
`_generated/*.mdx` fragment (confirmed by reading each page's frontmatter and import block in
full — only `global-sections-authoring.mdx` imports a generated fragment,
`../../../lib/field-reference/_generated/global-section.mdx`, via the `<GlobalSectionOptions />`
component). Live em-dash grep against that one imported fragment:

```
rg -c '—' docs-site/src/lib/field-reference/_generated/global-section.mdx
0
```

Zero hits, consistent with dvr-2-1's generator fix already having remediated the fragment
generator and regenerated the fragments; the fragment was already clean and was not touched.

## Acceptance Reasoning

**Per-page em-dash sweep (inventory-independent completeness check, per
`enumerate-then-reconcile-for-completeness-contracts`).** Ran `rg -c '\x{2014}' <page>` per page,
independent of the task-creation-time hypothesis, both before and after editing:

```
cli.mdx                        U+2014 count: 0   (17 em dashes converted)
global-sections-authoring.mdx  U+2014 count: 0   (16 em dashes converted)
config-editor.mdx              U+2014 count: 0   (15 em dashes converted)
```

Total: 48 em dashes converted across the three pages, all construction-aware, zero remaining.

**Double-hyphen sentence-break check (`' -- '`).** Ran per page: `cli.mdx` shows one hit at
line 16, `$ npm run sek -- --help`, inside a fenced code block. Verified against the page's own
prose two paragraphs earlier ("`npm run sek --` forwards everything after `--` to the script:
that's npm's own convention") — this is genuine, factual npm CLI syntax (the real double-dash
argument-forwarding separator), not a sentence break, so per the truthfulness pin it was left
untouched. `global-sections-authoring.mdx` and `config-editor.mdx`: `0` hits in both.

**Terminology sweep (`rg -c 'content type'`, the task's completeness check).**

```
cli.mdx                        content type count: 0
global-sections-authoring.mdx  content type count: 0
config-editor.mdx              content type count: 0
```

All three pages return `0`, satisfying the task's hard gate. Per
`enumerate-then-reconcile-for-completeness-contracts`, this live per-page sweep — not the
four-site research hypothesis — is the completeness contract; the sweep also caught the fifth
hyphenated-form site (`content-type handle`, L58) that the hypothesis's floor did not name (see
Deviations item 1 and the Sweep Table).

**Banned-term grep (zero-hit evidence, prose only, post-edit).** Ran the full 18-term bank
(`solution|page builder|block|blocks|custom|content type|seamless|frictionless|effortless|easy|
simple|powerful|robust|disrupt|revolutionary|game-changing|innovative|smart|clever`) with word
boundaries on the short/generic terms, plus a separate `component` sweep:

- `cli.mdx`: four remaining `block(s)` hits, all backticked literal directory-name/config-value
  identifiers (`` `blocks/<handle>.yaml` ``, `` `blocks.promo` ``, `` `sections: blocks` ``,
  `` `blocks.<handle>` ``) matching the real `.sek.yml` `sections: blocks` convention — code/config
  identifiers, exempt, same class as dvr-3-3's `block-padding`. Zero other bank hits.
- `global-sections-authoring.mdx`: one remaining hit, `` # blocks/promo-band.yaml `` (YAML-comment
  file path, code identifier, exempt). Zero other bank hits (the one prose `block` leak at L96 was
  reworded to `section`, see Deviations item 2).
- `config-editor.mdx`: one remaining hit, `` `resources/views/blocks` `` (backticked literal
  default directory-path value, code/config identifier, exempt). Zero other bank hits.
- `component`: `0` hits in `cli.mdx` and `config-editor.mdx`; `global-sections-authoring.mdx`
  shows two hits, both `components/Premium.astro` / `components/PremiumAside.astro` import paths
  — code surface, exempt (same exemption dvr-3-3 applied to import paths). No genuine prose
  `component` sites existed on any of the three pages, so no A5-style reword/keep judgment was
  required this batch.

**Heading disposition.** `cli.mdx` headings (`## Finding your theme`, `` ## `sek add-section
<handle>` ``, `` ## `sek add-type <name> [--sections a,b,c]` ``, `` ## `sek edit-type <name>
[--sections a,b,c]` ``, `## Common behaviour`, `## Where to go next`) and
`global-sections-authoring.mdx` headings (`## Enabling global sections in a theme`, `` ## The
`global-section` field type ``, `## Where the shared content itself is authored`, `## Rolling a
config change out to every usage`, `## Where to go next`) were all already sentence-case with no
em dash and no Title Case drift; no edits needed. `config-editor.mdx` carried the task-flagged
salient judgment: `## Sections and Post Types` (line 16) — both `Sections` and `Post Types` are
genuine UI-label submenu names per the page's own prose ("The two visible submenus, **Sections**
and **Post Types**"), so per H2 the heading is exempt from sentence-casing and required no edit.
The rest of `config-editor.mdx`'s headings (`## Field-type discovery`, `` ## Getting started
without an existing `.sek.yml` ``, `## Demo content`, `## Premium admin surfaces`, `## Where to go
next`) were already sentence-case.

**Meaning-preservation basis for the split-sentence conversions.** Two sites had a trailing colon
already introducing the next image/code block, so converting the dash to a second colon would
stack two colons in one sentence — the dvr-3-2/dvr-3-3-established hazard. Both were split into
two sentences instead, with no fact dropped:
1. `global-sections-authoring.mdx` — "Here's the Global Sections admin list table — name,
   category, and last updated for every saved global section, a premium-download feature:" — the
   dash here was resolved to a comma (not a split) since it names a short appositive list, keeping
   the sentence intact and matching the sibling image alt-text pattern already in the same file
   (`../assets/screenshots/premium-global-sections-list.png`'s alt text uses a comma for the same
   shape). No colon-stacking risk existed here since the dash converts to a comma, not a second
   colon.
2. `global-sections-authoring.mdx` — "Because a global section's definition can change like any
   other section type's, existing shared instances need the same reconciliation story local
   sections get — and at scale, propagating a structural change across every page that references
   a shared instance is [Mass Migration]'s job, not something to hand-roll per page." Split into
   two sentences: "...local sections get. At scale, propagating a structural change across every
   page that references a shared instance is [Mass Migration]'s job, not something to hand-roll
   per page." The coordinating "and" was dropped as redundant once split into two sentences (a
   sentence-initial "and" was not needed to preserve the logical relationship, which "At scale"
   already carries). No fact changed: the claim that a global section's reconciliation story
   applies, and that Mass Migration handles the propagation-at-scale case, is unchanged.

**Truthfulness pin — facts preserved verbatim through every conversion.** Every signature, path,
config key, CLI command, flag, and behavior claim across the three pages is byte-identical to
before editing except where the conversion touched punctuation or the terminology recasts named
above. Concretely preserved verbatim: the `sek` CLI's non-global-binary status and the two
invocation forms (`npm run sek --` and `node cli/sek-cli.js`); the upward `.sek.yml` search and
its `npm run`-pinned-to-project-root caveat; every `add-section`/`add-type`/`edit-type` command
signature, flag (`--sections a,b,c`), and behavior (handle validation before write, schema
validation via `post-type.schema.json`/`section.schema.json`, refuse-to-overwrite/refuse-if-
exists); the `label`-derived-from-`handle` and `templatePath`-as-dotted-Sage-view-path rules; the
classic-theme `templatePath` caveat naming `starterkit-classic`'s `sections: blocks`; the
`global.yaml` post-type-config mechanism (reserved `global` post-type, no fallback, `sections:`
field naming allowed section types); the `global-section` field type's reference-picker behavior,
its common-base-only config shape, and the Add Section picker's Global Sections tab; the Global
Sections admin list/edit surfaces and their premium-download gating; the render-pipeline and
reconciliation parity claim for global-section instances; the Mass Migration cross-reference for
propagating structural changes at scale; the Config Editor's `.sek-editor` contract and
`postId: 0` synthetic-context mechanism; the Sections/Post Types submenu shapes and their
Edit/Duplicate/Delete/Add New actions; the `admin-post.php` nonce + `manage_options` capability
check and single-on-disk-representation claim; the field-type-discovery scan-and-validate
mechanism and its admin-notice-on-failure behavior; the no-`.sek.yml` setup-form default paths
(`resources/views/blocks`, `config/post-types`); the `DemoImporter` idempotency and explicit-
opt-in-removal behavior; the three premium admin surfaces (Section Usage, Mass Migration, Global
Sections) and their described capabilities; every code block (bash, YAML, CLI usage output) is
untouched.

**`docs-build` result.** `cd docs-site && npm run build`: exit `0` (confirmed via `echo $?` after
a separate log-redirected run). Build log: `[build] 32 page(s) built in 1.32s` / `[build]
Complete!`, matching dvr-3-1's, dvr-3-2's, and dvr-3-3's page count (the docs tree's total page
count is unaffected by this content-only edit). The same pre-existing baseline warning recurred
(`[WARN] [@astrojs/sitemap] The Sitemap integration requires the \`site\` astro.config option.`),
confirmed unrelated to the three edited pages (a missing `site` key in `astro.config.mjs`, present
before this task) and non-blocking (exit 0), so per `test-failures-never-out-of-scope` it was
investigated and confirmed non-blocking rather than silently waved through.

**Conventions mirrored from dvr-3-3 (batch A).** Definition-list-style bullets (`` `- **Term**
<Premium /> — description` `` and `` `- [Link](url) — description` ``) converted to colon, never
dropping the bold/link markers; double-dash appositive asides converted to parentheses; single-
dash appositive asides nested inside an existing paren converted to comma to avoid nested parens;
explanatory/summarizing dashes converted to colon unless a trailing colon already introduced an
image/code block (then split into two sentences); a "— so" construction converted to
comma-before-"so"; `block` describing SEK's own section/global-section concept reworded even in
generic-sounding phrasing, with backticked literal directory-name/config-value identifiers
exempt.

## Lessons applied

- **`enumerate-then-reconcile-for-completeness-contracts`**: the task-creation-time four-site
  `content type` hypothesis (research section 4's L23/L35/L55/L59) was confirmed exactly correct
  by the live count at those line numbers, but the completeness check that actually certified the
  task was the inventory-independent live sweep (`rg -c 'content type' <page>` = 0 per page,
  reproduced verbatim in Acceptance Reasoning above), plus a second independent sweep for the
  hyphenated `content-type` form that surfaced the fifth site (L58) the hypothesis's floor did not
  name. The em-dash completeness check ran the same way: `rg -c '\x{2014}' <page>` = 0 per page,
  independent of the research-section-3 per-page counts (which it also happened to match exactly:
  17/16/15).
- **`test-failures-never-out-of-scope`**: ran `docs-build` after all edits and confirmed exit `0`
  with 32 pages built before considering the task done; the one pre-existing sitemap warning was
  investigated and confirmed unrelated/non-blocking (missing `site` key in `astro.config.mjs`,
  present before this task and orthogonal to these three pages) rather than waved through as
  "baseline, not our fault."
- **`handoff-runtime-read`**: read `tasks/dvr-3-3/handoffs/generator-result-1.md` at runtime
  (not from task-prompt line-number hypotheses, which are stale by design across sequential
  edits) to source the construction-aware conversion conventions this batch mirrors: the
  definition-list colon pattern, the double-dash-to-parentheses pattern, the nested-paren-to-comma
  pattern, the trailing-colon-before-image split-sentence hazard, the "— so" comma pattern, and
  the `block`-always-reword / `component`-check-for-synonym-first dispositions.

## Process reflection

Written separately to `handoffs/process-reflection-generator.md`.
