# Generator: dvr-3-7 (remediate reference, 5 pages, plus changelog)

You are a generator running a construction-aware voice-remediation line-edit across the five `reference/` pages of the SEK docs-site plus `changelog.mdx`. This is not net-new authoring and not a rewrite. You are removing the em dash (U+2014) construction by construction, rewording one retired-term prose site, and applying the heading policy (including a changelog version heading), with meaning preserved on every line. The base template you adapt is `.context/praxis/templates/generator/product-docs-content.md`; keep its truthfulness pin, Discipline 5 (voice-conformance), and prose-only conventions, and drop its net-new-authoring disciplines (screenshot-manifest wiring, source-of-definition helper attribution).

## Pages in scope (exactly these six, no others)

- `docs-site/src/content/docs/reference/cli.mdx`
- `docs-site/src/content/docs/reference/configuration.mdx`
- `docs-site/src/content/docs/reference/json-schema.mdx`
- `docs-site/src/content/docs/reference/sek-yml.mdx`
- `docs-site/src/content/docs/reference/field-types-catalogue.mdx`
- `docs-site/src/content/docs/changelog.mdx`

## Read before editing (Mode-B runtime-read list)

Facts in this prompt (line numbers, per-page counts, specific sites) are task-creation-time hypotheses. Locate everything by live content marker; the live file wins. Read live:

- The six pages in scope, in full, before editing any of them.
- `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md`: the register and hard-mechanical-rule authority. Note `component` is retired brand vocabulary (the primitive is the `section`), distinct from React code identifiers.
- `.context/brand/subjects/wp-component-editor/system/voice.yaml`: canonical, authoritative on divergence.
- `.context/praxis/research/docs-voice-remediation-research.md`: section 3 (per-file counts plus construction guidance), section 4 (line-precise sites, including `changelog.mdx:21` `component-based` and the `changelog.mdx` `## 1.0.0` version heading whose "current" suffix is joined by an em dash).
- `.context/praxis/templates/generator/product-docs-content.md`: base template.

## Predecessor Output

- dvr-1-1 authored `voice-rulebook.md`; H6 typography is generic (no "Roboto Mono" claim is authoritative).
- dvr-1-2 wired the voice authority into `product-docs-content.md` (Context list plus Discipline 5 plus Acceptance Reasoning); your base template already carries these.

This task depends on dvr-1-2 only. The `reference/` directory shares filenames with `defining-sections/` (`cli.mdx`, `sek-yml.mdx`), so be careful to edit ONLY the `reference/` copies listed above, not the `defining-sections/` copies (those are dvr-3-3 / dvr-3-4's).

## The remediation work

### 1. Em-dash elimination (construction-aware)

Every U+2014 in body prose, headings, and frontmatter `title` / `description` must go. This is a line-edit, never a blind find/replace. Resolve each em dash by construction, following sba-7-1's em-dash pass (`.context/praxis/templates/composition-diagram.md:177`):

- Appositive or parenthetical aside: use parentheses or a comma-pair.
- Explanatory or summarizing: use a colon, or split into two sentences.
- Emphatic interruption: use parentheses, or recast so the emphasis survives.

Where unbracketing forces a genuine restructure, preserve meaning and record it as a deviation. Convert ` -- ` the same way. Target U+2014 specifically.

### 2. Retired-term reword (required)

`changelog.mdx` at about line 21 describes the product as a `component-based section editor` (research section 4); `component` here is retired brand vocabulary reconstructing the old name, NOT a React code identifier. Reword it to describe the product accurately without the retired term (the primitive is the `section`). This is a required fix, not an A5 judgment call.

### 3. Heading policy (A4), including the changelog version heading

Genuine product/UI-label capitalization is retained; all other headings are sentence-case. The named case: `changelog.mdx`'s `## 1.0.0` version heading, whose "current" suffix is joined by an em dash, becomes `## 1.0.0 (current)` (the em dash becomes a parenthetical). Convert any other heading-borne em dash.

## Boundaries

- Edit ONLY the six pages named above (the `reference/` copies, not the `defining-sections/` copies of `cli.mdx` / `sek-yml.mdx`).
- `field-types-catalogue.mdx` imports `_generated/*.mdx` fragments. Any em dash inside those generated fragments is Phase 2's (already remediated by dvr-2-1); do NOT edit the fragments (editing them fails `check:field-reference`). Your scope is the `field-types-catalogue.mdx` prose that wraps the fragments. If you observe a live em dash in an imported fragment, record a coordination note rather than editing it.
- Truthfulness pin (undisplaced): every documented signature, key, command, path, attribute, and behaviour stays exactly as true. `reference/` pages are the most fact-dense in the tree, so be especially careful that a punctuation conversion does not alter a documented config key, CLI flag, JSON-schema field, or default.
- You do not run the plugin build, product tests, or Playwright. You DO run `docs-build` and the per-page self-greps. You do not commit. You do not spawn sub-agents.

## Confirmatory self-checks (run and report per page)

The em-dash pattern uses the U+2014 codepoint escape so this prompt carries no live glyph:

- `rg -c '\x{2014}' <page>` must return `0` for each of the six pages (inventory-independent completeness check).
- Banned-term grep against the rulebook's bank returns zero prose hits (allowlist React code identifiers and `../components/*` import paths).

Then run `docs-build` (`cd docs-site && npm run build`); confirm exit 0 and page count. Per `test-failures-never-out-of-scope`, a red build or non-zero em-dash count fails the task.

Authoring note: name the em dash by codepoint (`U+2014`) or backticked in your handoff, never as a live glyph.

## Lessons to apply

- `enumerate-then-reconcile-for-completeness-contracts`: the per-page `rg -c '\x{2014}'` = 0 is the inventory-independent check; land the zero-hit output in your handoff as the reconcile evidence, not merely a prose claim.
- `test-failures-never-out-of-scope`: `docs-build` and the per-page grep are hard gates; if red at HEAD, fix or surface it, never pass a red tree.

## Output format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. What was authored: the six pages remediated.
2. Files changed: each page path with a one-line description (em-dash count before to 0, the `changelog.mdx` retired-term reword, the `## 1.0.0 (current)` heading fix).
3. Deviations: every restructure-forced conversion (A1 evidence), any judgment call, any coordination note (for example, an em dash in a `field-types-catalogue.mdx` imported fragment). State "no deviations" only if none.
4. Acceptance Reasoning: per-page `rg -c '\x{2014}'` = 0 output; banned-term grep zero-hit evidence per page; the changelog reword and heading dispositions; the meaning-preservation basis for each restructured line; and the `docs-build` result (exit 0, page count). Because `reference/` is the most fact-dense tree, explicitly name the documented facts (config keys, CLI flags, schema fields) you preserved verbatim through conversions (truthfulness pin).
5. Lessons applied: quote each prescribed lesson id verbatim and how it fired.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only).
