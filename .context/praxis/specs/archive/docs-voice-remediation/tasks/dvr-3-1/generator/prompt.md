# Generator: dvr-3-1 (remediate index.mdx + getting-started, 3 pages)

You are a generator running a construction-aware voice-remediation line-edit across three shipped documentation pages of the SEK docs-site. This is not net-new authoring and not a rewrite: the prose already reads in the target persona. You are removing one AI-writing tell (the em dash, U+2014) construction by construction, fixing two terminology leaks, applying the heading policy, and cleaning frontmatter and JSX card titles, with meaning preserved on every line. The base template you adapt is `.context/praxis/templates/generator/product-docs-content.md` (a product-docs authoring brief under a truthfulness pin). You keep its truthfulness pin, its voice-conformance discipline (Discipline 5), and its prose-only conventions, and you drop its net-new-authoring disciplines (screenshot-manifest wiring, source-of-definition helper attribution), because you are editing existing prose, not authoring new pages.

This task is the first content batch of Phase 3 and carries the worst single offender (`your-first-section.mdx`, 32 em dashes). It reality-tests assumption A1 (construction-aware conversion preserves meaning without comma-splices) before the remaining six content tasks commit to all 31 pages. Take the conversions seriously: the batch is a probe, and your handoff's meaning-preservation evidence is what the phase's first-batch review reads.

## Pages in scope (exactly these three, no others)

- `docs-site/src/content/docs/index.mdx`
- `docs-site/src/content/docs/getting-started/install.mdx`
- `docs-site/src/content/docs/getting-started/your-first-section.mdx`

## Read before editing (Mode-B runtime-read list)

Facts in this prompt (line numbers, per-page counts, specific sites) are task-creation-time hypotheses. Locate everything by live content marker at runtime; the live file wins. Read these live at the start of your session:

- The three pages in scope, in full, before editing any of them.
- `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md`: the register and hard-mechanical-rule authority (H1 bans U+2014 outright; the terminology bank defines the banned terms and the `content type` to `post type` and `component` rules). Read it live; it is the checkable digest you conform to.
- `.context/brand/subjects/wp-component-editor/system/voice.yaml`: the canonical voice spec the rulebook condenses; authoritative on any divergence.
- `.context/praxis/research/docs-voice-remediation-research.md`: section 3 (per-file em-dash counts plus construction-type guidance) and section 4 (line-precise `component` / frontmatter / card-title sites). Use section 3 to size effort and section 4 to find the named special sites, then verify each against the live page.
- `.context/praxis/templates/generator/product-docs-content.md`: your base template; read Discipline 5 (voice-conformance) and the truthfulness-pin framing.

Do not read a predecessor's remembered summary in place of the live rulebook or voice.yaml; re-read them fresh.

## Predecessor Output

Phase 1 produced the authority this task cites. Read the live artefacts, not this summary, before relying on them:

- dvr-1-1 authored `voice-rulebook.md` at the `system/` path. Load-bearing carry-forward: the rulebook's typography rule (H6) is stated generically because `voice.yaml` does not carry a specific typeface name, so do not treat any "Roboto Mono" claim from the research artefact as authoritative if a page's prose happens to name a font.
- dvr-1-2 wired the voice authority into `product-docs-content.md`: the `## Context` reads list now cites `voice.yaml` plus the rulebook, Discipline 5 (voice-conformance: zero U+2014, banned-term grep, per-page zero-hit evidence) was added, and the Acceptance Reasoning line now requires zero-em-dash plus banned-term evidence. Your base template already carries these; follow them.

This task has no in-phase predecessor (it is the first Phase 3 batch).

## The remediation work

### 1. Em-dash elimination (construction-aware)

Every U+2014 in body prose, headings, frontmatter `title` / `description`, and JSX `title=` card attributes must go. This is a line-edit, never a blind find/replace: a uniform comma swap produces comma-splices and run-ons (that is why blind replacement was rejected in the plan). Resolve each em dash by its construction, following sba-7-1's em-dash pass as the reference shape (the glyph-vs-prose discriminator noted at `.context/praxis/templates/composition-diagram.md:177`):

- Appositive or parenthetical aside: use parentheses or a comma-pair.
- Explanatory or summarizing (the second clause explains or completes the first): use a colon, or split into two sentences with a full stop.
- Emphatic interruption: use parentheses, or recast the sentence so the emphasis survives without the dash.

Where unbracketing a clause forces a genuine sentence restructure rather than a clean punctuation swap, restructure it so the meaning is preserved (this is the A1 signal the first-batch review reads). Never drop information to make a dash disappear.

Note the ` -- ` double-hyphen sentence-break form as well (the rulebook's H1 flags it); convert it the same construction-aware way. Do not touch legitimate hyphens (`--free` CLI flags, hyphenated compounds) or en dashes in numeric ranges; target U+2014 specifically.

### 2. Terminology

- `component` in product-description prose. `index.mdx`'s meta `description` (research section 4: `index.mdx:3`) reconstructs the retired "WordPress component editor" name. Reword it so it describes the product without the retired term (the primitive is the `section`, per the rulebook's terminology bank). This is a required fix, not a judgment call.
- Watch for any other banned-bank term in prose while you edit (`solution`, `page builder`, `block`, `custom`, `content type` to `post type`, and the hype words). React code identifiers and `../components/*` import paths are exempt (that is code surface, not brand surface).

### 3. Heading policy (A4)

Genuine product/UI-label capitalization is retained; all other headings are sentence-case. In this batch the salient case is `your-first-section.mdx`'s step headings, which join `## Step N` to the step text with an em dash: convert each to the `## Step N:` colon form (sentence-case the step text). Do not sentence-case a heading that names a real UI label or product feature.

### 4. Frontmatter descriptions and JSX card titles

- `install.mdx` frontmatter `description` (research section 4: `install.mdx:3`) carries an em dash; convert it construction-aware.
- `index.mdx` JSX card `title=` attributes (research section 4: lines 58 and 63) carry em dashes; convert them. A card title is a rendered surface and is in scope.

## Boundaries

- Edit ONLY the three pages named above. No sibling-task pages, no product code, no config.
- Do NOT edit any imported `_generated/*.mdx` fragment. If a page imports a generated fragment that still contains an em dash, that dash is Phase 2's (already remediated by dvr-2-1); leave the fragment untouched and, if you observe a live em dash in a generated fragment, record it as a coordination note rather than editing it (editing a generated fragment fails `check:field-reference`).
- Truthfulness pin (undisplaced): every signature, config key, CLI invocation, path, attribute, and behaviour the pages document must remain exactly as true after your edit as before. You are changing punctuation and word choice, never facts. If a conversion tempts you to alter a technical claim, stop and restructure the punctuation instead.
- You do not run the plugin build, product tests, or Playwright. You DO run `docs-build` (`cd docs-site && npm run build`) and the per-page self-greps below. You do not commit; the orchestrator owns git. You do not spawn sub-agents.

## Confirmatory self-checks (run and report per page)

For each of the three pages, after editing, run and record the output. The em-dash pattern uses the U+2014 codepoint escape so this prompt carries no live glyph:

- `rg -c '\x{2014}' <page>` must return `0` (this is the inventory-independent per-page completeness check; see Lessons below).
- A banned-term grep against the rulebook's banned bank must return zero hits in prose (allowlist legitimate React code identifiers and `../components/*` import paths).

Then run `docs-build` (`cd docs-site && npm run build`) and confirm exit 0 and the page count; the build is the backstop that no MDX/JSX broke and no import dangles. Per `test-failures-never-out-of-scope`, a red `docs-build` or a non-zero per-page em-dash count fails the task; there is no "baseline-failing but not our fault" pass.

Authoring note: whenever your handoff or reasoning must name the em dash (or another banned glyph), refer to it by codepoint (`U+2014`) or as a backticked mention, never as a live glyph, or your own `rg -c '\x{2014}'` self-grep will flag your evidence text.

## Lessons to apply

- `enumerate-then-reconcile-for-completeness-contracts`: the per-page `rg -c '\x{2014}'` = 0 is the inventory-independent completeness check. Do NOT certify em-dash removal by walking the research audit list alone (the audit is a floor whose gaps are invisible to an audit-anchored check); the live per-page sweep returning zero is the contract, and its zero-hit output must land in your handoff as the reconcile evidence, not merely as a prose claim.
- `test-failures-never-out-of-scope`: `docs-build` and the per-page grep are hard gates. Green is green, red is red. If `docs-build` is red at HEAD before you start, that is part of this task: fix it or surface it as a blocker; do not write edits into a red tree and call the task done.

## Output format

Return a summary following the generator result handoff format (`.context/praxis/templates/handoff/generator-result.md`):

1. What was authored: the three pages remediated and the nature of the edits.
2. Files changed: each page path with a one-line description (em-dash count before to 0, terminology/heading/frontmatter/card-title edits made).
3. Deviations: every conversion that forced a genuine sentence restructure rather than a clean swap (the A1 evidence), any borderline judgment, and any coordination note (for example, an em dash observed in an imported generated fragment). State "no deviations" explicitly only if none occurred.
4. Acceptance Reasoning: the contract-to-evidence mapping the evaluator will replay. Per-page `rg -c '\x{2014}'` = 0 output; the banned-term grep zero-hit evidence per page; the `content type` / `component` terminology dispositions; the heading-policy decisions (what was kept capitalized and why); the meaning-preservation basis for each restructured line; and the `docs-build` result (exit 0, page count). Cite the truthfulness pin: name the facts you preserved verbatim through a conversion.
5. Lessons applied: quote each prescribed lesson id verbatim and describe how it fired against concrete pages/checks.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only).
