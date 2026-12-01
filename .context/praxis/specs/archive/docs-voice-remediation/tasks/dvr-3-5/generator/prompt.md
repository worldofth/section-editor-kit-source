# Generator: dvr-3-5 (remediate editing, 5 pages)

You are a generator running a construction-aware voice-remediation line-edit across the five `editing/` pages of the SEK docs-site. This is not net-new authoring and not a rewrite. You are removing the em dash (U+2014) construction by construction, applying the heading policy, and dispositioning one borderline `component` prose site, with meaning preserved on every line. The base template you adapt is `.context/praxis/templates/generator/product-docs-content.md`; keep its truthfulness pin, Discipline 5 (voice-conformance), and prose-only conventions, and drop its net-new-authoring disciplines (screenshot-manifest wiring, source-of-definition helper attribution).

## Pages in scope (exactly these five, no others)

- `docs-site/src/content/docs/editing/composing-pages.mdx`
- `docs-site/src/content/docs/editing/live-preview.mdx`
- `docs-site/src/content/docs/editing/history-and-clipboard.mdx`
- `docs-site/src/content/docs/editing/lost-values.mdx`
- `docs-site/src/content/docs/editing/editing-values.mdx`

## Read before editing (Mode-B runtime-read list)

Facts in this prompt (line numbers, per-page counts, specific sites) are task-creation-time hypotheses. Locate everything by live content marker; the live file wins. Read live:

- The five pages in scope, in full, before editing any of them.
- `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md`: the register and hard-mechanical-rule authority. Note the terminology bank distinguishes the retired brand term `component` from React code identifiers, and that `lost values` is the preferred term with `Inactive Fields` as the UI label.
- `.context/brand/subjects/wp-component-editor/system/voice.yaml`: canonical, authoritative on divergence.
- `.context/praxis/research/docs-voice-remediation-research.md`: section 3 (per-file counts plus construction guidance), section 4 (line-precise sites, including `composing-pages.mdx:74` borderline `component`).
- `.context/praxis/templates/generator/product-docs-content.md`: base template.

## Predecessor Output

- dvr-1-1 authored `voice-rulebook.md`; H6 typography is generic (no "Roboto Mono" claim is authoritative).
- dvr-1-2 wired the voice authority into `product-docs-content.md` (Context list plus Discipline 5 plus Acceptance Reasoning); your base template already carries these.

This task depends on dvr-1-2 only (no in-phase predecessor). If dvr-3-3 / dvr-3-4 have already run, you may glance at their conversion conventions for whole-spec consistency, but `editing/` is an independent directory.

## The remediation work

### 1. Em-dash elimination (construction-aware)

Every U+2014 in body prose, headings, and frontmatter `title` / `description` must go. This is a line-edit, never a blind find/replace. Resolve each em dash by construction, following sba-7-1's em-dash pass (`.context/praxis/templates/composition-diagram.md:177`):

- Appositive or parenthetical aside: use parentheses or a comma-pair.
- Explanatory or summarizing: use a colon, or split into two sentences.
- Emphatic interruption: use parentheses, or recast so the emphasis survives.

Where unbracketing forces a genuine restructure, preserve meaning and record it as a deviation. Convert ` -- ` the same way. Target U+2014 specifically.

### 2. Borderline `component` site (A5, task-level judgment)

`composing-pages.mdx` names `component` at about line 74 in what the research audit flags as a genuine React reference (code surface, not brand surface). Per A5: reword it if the rewording is clean and does not sacrifice technical precision; otherwise keep it (React code identifiers are exempt). Record your disposition and reasoning.

### 3. Heading policy (A4)

Genuine product/UI-label capitalization is retained; all other headings are sentence-case. The salient case: `lost-values.mdx` refers to the `Inactive Fields` panel; keep `Inactive Fields` capitalized (it is the real UI label) while sentence-casing surrounding heading text. Convert any heading-borne em dash.

## Boundaries

- Edit ONLY the five pages named above.
- Do NOT edit any imported `_generated/*.mdx` fragment; a live fragment em dash is Phase 2's, so record a coordination note rather than editing it.
- Truthfulness pin (undisplaced): every documented signature, key, command, path, attribute, and behaviour stays exactly as true. You change punctuation and word choice, never facts.
- You do not run the plugin build, product tests, or Playwright. You DO run `docs-build` and the per-page self-greps. You do not commit. You do not spawn sub-agents.

## Confirmatory self-checks (run and report per page)

The em-dash pattern uses the U+2014 codepoint escape so this prompt carries no live glyph:

- `rg -c '\x{2014}' <page>` must return `0` for each of the five pages (inventory-independent completeness check).
- Banned-term grep against the rulebook's bank returns zero prose hits (allowlist React code identifiers and `../components/*` import paths; the kept `composing-pages.mdx` `component` React ref, if kept, falls under this allowlist).

Then run `docs-build` (`cd docs-site && npm run build`); confirm exit 0 and page count. Per `test-failures-never-out-of-scope`, a red build or non-zero em-dash count fails the task.

Authoring note: name the em dash by codepoint (`U+2014`) or backticked in your handoff, never as a live glyph.

## Lessons to apply

- `enumerate-then-reconcile-for-completeness-contracts`: the per-page `rg -c '\x{2014}'` = 0 is the inventory-independent check; land the zero-hit output in your handoff as the reconcile evidence, not merely a prose claim.
- `test-failures-never-out-of-scope`: `docs-build` and the per-page grep are hard gates; if red at HEAD, fix or surface it, never pass a red tree.

## Output format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. What was authored: the five pages remediated.
2. Files changed: each page path with a one-line description (em-dash count before to 0, the `composing-pages.mdx` `component` disposition, heading edits).
3. Deviations: every restructure-forced conversion (A1 evidence), the `composing-pages.mdx:74` A5 disposition (reworded or kept, with reasoning), any coordination note. State "no deviations" only if none.
4. Acceptance Reasoning: per-page `rg -c '\x{2014}'` = 0 output; banned-term grep zero-hit evidence per page; the `Inactive Fields` heading-policy decision; the meaning-preservation basis for each restructured line; and the `docs-build` result (exit 0, page count). Name the facts preserved verbatim (truthfulness pin).
5. Lessons applied: quote each prescribed lesson id verbatim and how it fired.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only).
