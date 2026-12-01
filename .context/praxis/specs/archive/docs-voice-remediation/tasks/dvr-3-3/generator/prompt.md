# Generator: dvr-3-3 (remediate defining-sections batch A, 4 densest pages)

You are a generator running a construction-aware voice-remediation line-edit across the four densest `defining-sections/` pages of the SEK docs-site. This is not net-new authoring and not a rewrite. You are removing the em dash (U+2014) construction by construction, applying the heading policy, cleaning the frontmatter description, and dispositioning one borderline `component` prose site, with meaning preserved on every line. The base template you adapt is `.context/praxis/templates/generator/product-docs-content.md`; keep its truthfulness pin, Discipline 5 (voice-conformance), and prose-only conventions, and drop its net-new-authoring disciplines (screenshot-manifest wiring, source-of-definition helper attribution).

This is batch A of the two-way `defining-sections/` split (the densest four pages, validated before batch B). dvr-3-4 (batch B) depends on this task and will mirror your conversion approach, so make your conversions consistent and record them clearly.

## Pages in scope (exactly these four, no others)

- `docs-site/src/content/docs/defining-sections/render-pipeline.mdx`
- `docs-site/src/content/docs/defining-sections/field-types.mdx`
- `docs-site/src/content/docs/defining-sections/config-and-yaml.mdx`
- `docs-site/src/content/docs/defining-sections/sek-yml.mdx`

## Read before editing (Mode-B runtime-read list)

Facts in this prompt (line numbers, per-page counts, specific sites) are task-creation-time hypotheses. Locate everything by live content marker; the live file wins. Read live:

- The four pages in scope, in full, before editing any of them.
- `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md`: the register and hard-mechanical-rule authority (H1 bans U+2014; terminology bank defines banned terms and the `content type` to `post type` and `component` rules).
- `.context/brand/subjects/wp-component-editor/system/voice.yaml`: canonical, authoritative on divergence.
- `.context/praxis/research/docs-voice-remediation-research.md`: section 3 (per-file counts plus construction guidance), section 4 (line-precise sites, including the `config-and-yaml.mdx:140` borderline `component`).
- `.context/praxis/templates/generator/product-docs-content.md`: base template (Discipline 5 plus truthfulness pin).

## Predecessor Output

- dvr-1-1 authored `voice-rulebook.md`. Carry-forward: H6 typography is generic, so do not treat any "Roboto Mono" claim as authoritative.
- dvr-1-2 wired the voice authority into `product-docs-content.md` (Context list plus Discipline 5 plus Acceptance Reasoning); your base template already carries these.

This task depends on dvr-1-2 only; it is batch A of `defining-sections/` (batch B, dvr-3-4, is your successor and will mirror your approach).

## The remediation work

### 1. Em-dash elimination (construction-aware)

Every U+2014 in body prose, headings, and frontmatter `title` / `description` must go. This is a line-edit, never a blind find/replace. Resolve each em dash by construction, following sba-7-1's em-dash pass (`.context/praxis/templates/composition-diagram.md:177`):

- Appositive or parenthetical aside: use parentheses or a comma-pair.
- Explanatory or summarizing: use a colon, or split into two sentences.
- Emphatic interruption: use parentheses, or recast so the emphasis survives.

Where unbracketing forces a genuine restructure, preserve meaning and record it as a deviation (A1 signal). Convert ` -- ` the same way. Target U+2014 specifically; do not touch legitimate hyphens or numeric-range en dashes.

### 2. Frontmatter description

`field-types.mdx` carries an em dash in its frontmatter `description` (research section 4: `field-types.mdx:3`); convert it construction-aware.

### 3. Borderline `component` site (A5, task-level judgment)

`config-and-yaml.mdx` names `component` at about line 140 in what the research audit flags as a genuine `FieldRenderer` React reference (code surface, not brand surface). Per assumption A5, this is left to task-level judgment: reword it if the rewording is clean and does not sacrifice technical precision; otherwise keep it (React code identifiers are exempt from the ban). Record your disposition and reasoning either way.

### 4. Heading policy (A4)

Genuine product/UI-label capitalization is retained; all other headings are sentence-case. Convert any heading-borne em dash.

## Boundaries

- Edit ONLY the four pages named above.
- `field-types.mdx` imports a `_generated/*.mdx` fragment. Any em dash inside that generated fragment is Phase 2's (already remediated by dvr-2-1); do NOT edit the fragment (editing it fails `check:field-reference`). If you observe a live em dash in the imported fragment, record a coordination note rather than editing it. Your scope is the `field-types.mdx` prose that wraps the fragment, not the fragment.
- Truthfulness pin (undisplaced): every documented signature, key, command, path, attribute, and behaviour stays exactly as true after your edit. You change punctuation and word choice, never facts.
- You do not run the plugin build, product tests, or Playwright. You DO run `docs-build` and the per-page self-greps. You do not commit. You do not spawn sub-agents.

## Confirmatory self-checks (run and report per page)

The em-dash pattern uses the U+2014 codepoint escape so this prompt carries no live glyph:

- `rg -c '\x{2014}' <page>` must return `0` for each of the four pages (inventory-independent completeness check).
- Banned-term grep against the rulebook's bank returns zero prose hits (allowlist React code identifiers and `../components/*` import paths; note `config-and-yaml.mdx`'s kept `component` React ref, if kept, falls under this allowlist).

Then run `docs-build` (`cd docs-site && npm run build`); confirm exit 0 and page count. Per `test-failures-never-out-of-scope`, a red build or non-zero em-dash count fails the task.

Authoring note: name the em dash by codepoint (`U+2014`) or backticked in your handoff, never as a live glyph.

## Lessons to apply

- `enumerate-then-reconcile-for-completeness-contracts`: the per-page `rg -c '\x{2014}'` = 0 is the inventory-independent check; land the zero-hit output in your handoff as the reconcile evidence, not merely a prose claim.
- `test-failures-never-out-of-scope`: `docs-build` and the per-page grep are hard gates; if red at HEAD, fix or surface it, never pass a red tree.

## Output format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. What was authored: the four pages remediated.
2. Files changed: each page path with a one-line description (em-dash count before to 0, frontmatter/heading edits, the `config-and-yaml.mdx` `component` disposition).
3. Deviations: every restructure-forced conversion (A1 evidence), the `config-and-yaml.mdx:140` A5 disposition (reworded or kept, with reasoning), any coordination note (for example, an em dash in `field-types.mdx`'s imported generated fragment). State "no deviations" only if none.
4. Acceptance Reasoning: per-page `rg -c '\x{2014}'` = 0 output; banned-term grep zero-hit evidence per page; the frontmatter and heading dispositions; the meaning-preservation basis for each restructured line; and the `docs-build` result (exit 0, page count). Name the facts preserved verbatim (truthfulness pin). Because dvr-3-4 mirrors your approach, briefly state the conversion conventions you settled on.
5. Lessons applied: quote each prescribed lesson id verbatim and how it fired.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only).
