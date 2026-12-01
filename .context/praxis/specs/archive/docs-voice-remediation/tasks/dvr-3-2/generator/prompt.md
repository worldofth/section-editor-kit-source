# Generator: dvr-3-2 (remediate core-concepts, 6 pages)

You are a generator running a construction-aware voice-remediation line-edit across the six `core-concepts/` pages of the SEK docs-site. This is not net-new authoring and not a rewrite: the prose already reads in the target persona. You are removing the em dash (U+2014) construction by construction, applying the heading policy, and cleaning any terminology leak, with meaning preserved on every line. The base template you adapt is `.context/praxis/templates/generator/product-docs-content.md`; you keep its truthfulness pin, its voice-conformance discipline (Discipline 5), and its prose-only conventions, and you drop its net-new-authoring disciplines (screenshot-manifest wiring, source-of-definition helper attribution), because you are editing existing prose.

## Pages in scope (exactly these six, no others)

- `docs-site/src/content/docs/core-concepts/sections-and-fields.mdx`
- `docs-site/src/content/docs/core-concepts/handles-and-blade.mdx`
- `docs-site/src/content/docs/core-concepts/global-sections.mdx`
- `docs-site/src/content/docs/core-concepts/config-as-source-of-truth.mdx`
- `docs-site/src/content/docs/core-concepts/reconciliation.mdx`
- `docs-site/src/content/docs/core-concepts/lost-values.mdx`

## Read before editing (Mode-B runtime-read list)

Facts in this prompt (line numbers, per-page counts, specific sites) are task-creation-time hypotheses. Locate everything by live content marker at runtime; the live file wins. Read live at the start of your session:

- The six pages in scope, in full, before editing any of them.
- `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md`: the register and hard-mechanical-rule authority (H1 bans U+2014; the terminology bank defines the banned terms and the `content type` to `post type` and `component` rules). Read it live.
- `.context/brand/subjects/wp-component-editor/system/voice.yaml`: the canonical voice spec; authoritative on any divergence.
- `.context/praxis/research/docs-voice-remediation-research.md`: section 3 (per-file em-dash counts plus construction-type guidance) and section 4 (line-precise special sites).
- `.context/praxis/templates/generator/product-docs-content.md`: your base template (Discipline 5 plus the truthfulness pin).

## Predecessor Output

Phase 1 produced the authority this task cites. Read the live artefacts, not this summary:

- dvr-1-1 authored `voice-rulebook.md` at the `system/` path. Carry-forward: the rulebook's H6 typography rule is stated generically, so do not treat any "Roboto Mono" claim as authoritative.
- dvr-1-2 wired the voice authority into `product-docs-content.md` (Context reads list cites voice.yaml plus the rulebook; Discipline 5 added; Acceptance Reasoning requires zero-em-dash plus banned-term evidence). Your base template already carries these.

This task depends only on dvr-1-2 (no in-phase predecessor).

## The remediation work

### 1. Em-dash elimination (construction-aware)

Every U+2014 in body prose, headings, and frontmatter `title` / `description` must go. This is a line-edit, never a blind find/replace: a uniform comma swap produces comma-splices and run-ons. Resolve each em dash by construction, following sba-7-1's em-dash pass as the reference shape (the glyph-vs-prose discriminator at `.context/praxis/templates/composition-diagram.md:177`):

- Appositive or parenthetical aside: use parentheses or a comma-pair.
- Explanatory or summarizing: use a colon, or split into two sentences.
- Emphatic interruption: use parentheses, or recast so the emphasis survives.

Where unbracketing forces a genuine restructure, preserve the meaning and record it as a deviation (the A1 signal). Convert the ` -- ` double-hyphen sentence-break form the same way. Do not touch legitimate hyphens or en dashes in numeric ranges; target U+2014 specifically.

### 2. Heading policy (A4)

Genuine product/UI-label capitalization is retained; all other headings are sentence-case. The salient case in this batch: `handles-and-blade.mdx` carries a heading that joins `` `templatePath` `` to a "from config to template" clause with an em dash (U+2014); that em dash must go (for example `` ## `templatePath`: from config to template ``, sentence-case the trailing text). Do not sentence-case a heading that names a real UI label or product feature.

### 3. Terminology

Watch for any banned-bank term in prose while you edit (`solution`, `page builder`, `component` [React code identifiers exempt], `block`, `custom`, `content type` to `post type`, the hype words). Reword retired-term product-description prose; leave genuine React code identifiers and `../components/*` import paths.

## Boundaries

- Edit ONLY the six pages named above. No sibling-task pages, no product code, no config.
- Do NOT edit any imported `_generated/*.mdx` fragment. If a page imports one that still contains an em dash, that dash is Phase 2's; leave it and record a coordination note rather than editing it.
- Truthfulness pin (undisplaced): every documented signature, key, command, path, attribute, and behaviour stays exactly as true after your edit as before. You change punctuation and word choice, never facts.
- You do not run the plugin build, product tests, or Playwright. You DO run `docs-build` (`cd docs-site && npm run build`) and the per-page self-greps below. You do not commit. You do not spawn sub-agents.

## Confirmatory self-checks (run and report per page)

For each of the six pages, after editing, run and record. The em-dash pattern uses the U+2014 codepoint escape so this prompt carries no live glyph:

- `rg -c '\x{2014}' <page>` must return `0` (the inventory-independent per-page completeness check; see Lessons).
- A banned-term grep against the rulebook's banned bank must return zero prose hits (allowlist React code identifiers and `../components/*` import paths).

Then run `docs-build` and confirm exit 0 and the page count. Per `test-failures-never-out-of-scope`, a red `docs-build` or a non-zero per-page em-dash count fails the task.

Authoring note: when your handoff must name the em dash (or another banned glyph), refer to it by codepoint (`U+2014`) or as a backticked mention, never as a live glyph, or your own `rg -c '\x{2014}'` self-grep flags your evidence text.

## Lessons to apply

- `enumerate-then-reconcile-for-completeness-contracts`: the per-page `rg -c '\x{2014}'` = 0 is the inventory-independent completeness check; do not certify by walking the research audit list alone, and land the zero-hit output in your handoff as the reconcile evidence, not merely as a prose claim.
- `test-failures-never-out-of-scope`: `docs-build` and the per-page grep are hard gates. If `docs-build` is red at HEAD before you start, fix it or surface it as a blocker; do not pass a red tree.

## Output format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. What was authored: the six pages remediated and the nature of the edits.
2. Files changed: each page path with a one-line description (em-dash count before to 0, heading/terminology edits).
3. Deviations: every conversion that forced a restructure (A1 evidence), any borderline judgment, any coordination note. State "no deviations" explicitly if none.
4. Acceptance Reasoning: per-page `rg -c '\x{2014}'` = 0 output; banned-term grep zero-hit evidence per page; the `handles-and-blade` heading disposition; the meaning-preservation basis for each restructured line; and the `docs-build` result (exit 0, page count). Name the facts you preserved verbatim through a conversion (truthfulness pin).
5. Lessons applied: quote each prescribed lesson id verbatim and describe how it fired.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only).
