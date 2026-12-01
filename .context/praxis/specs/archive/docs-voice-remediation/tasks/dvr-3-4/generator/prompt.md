# Generator: dvr-3-4 (remediate defining-sections batch B, 3 pages, incl. content type to post type)

You are a generator running a construction-aware voice-remediation line-edit across the remaining three `defining-sections/` pages of the SEK docs-site (batch B). This is not net-new authoring and not a rewrite. You are removing the em dash (U+2014) construction by construction, fixing the `content type` to `post type` terminology leak, and applying the heading policy, with meaning preserved on every line. The base template you adapt is `.context/praxis/templates/generator/product-docs-content.md`; keep its truthfulness pin, Discipline 5 (voice-conformance), and prose-only conventions, and drop its net-new-authoring disciplines (screenshot-manifest wiring, source-of-definition helper attribution).

This is batch B of the `defining-sections/` split. Batch A (dvr-3-3) ran first; mirror its conversion conventions so the two halves of `defining-sections/` read consistently (read its handoff; see Predecessor Output).

## Pages in scope (exactly these three, no others)

- `docs-site/src/content/docs/defining-sections/cli.mdx`
- `docs-site/src/content/docs/defining-sections/global-sections-authoring.mdx`
- `docs-site/src/content/docs/defining-sections/config-editor.mdx`

## Read before editing (Mode-B runtime-read list)

Facts in this prompt (line numbers, per-page counts, specific sites) are task-creation-time hypotheses. Locate everything by live content marker; the live file wins. Read live:

- The three pages in scope, in full, before editing any of them.
- `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md`: the register and hard-mechanical-rule authority. Note especially the terminology bank's rule: `content type` becomes `post type`, and the preferred-terms list.
- `.context/brand/subjects/wp-component-editor/system/voice.yaml`: canonical, authoritative on divergence.
- `.context/praxis/research/docs-voice-remediation-research.md`: section 3 (per-file counts plus construction guidance), section 4 (line-precise sites, including the `content type` sites).
- `.context/praxis/templates/generator/product-docs-content.md`: base template.
- `.context/praxis/specs/docs-voice-remediation/tasks/dvr-3-3/handoffs/generator-result-*.md` (latest iteration): batch A's conversion conventions, which you mirror for consistency.

## Predecessor Output

- dvr-1-1 authored `voice-rulebook.md`; H6 typography is generic (no "Roboto Mono" claim is authoritative).
- dvr-1-2 wired the voice authority into `product-docs-content.md` (Context list plus Discipline 5 plus Acceptance Reasoning); your base template already carries these.
- dvr-3-3 (batch A, your in-phase predecessor) remediated the four densest `defining-sections/` pages (render-pipeline, field-types, config-and-yaml, sek-yml). Read its latest generator-result handoff for the em-dash conversion conventions it settled on (how it resolved appositive vs explanatory vs emphatic dashes, and its heading-policy calls) and mirror them so the whole `defining-sections/` directory reads consistently. Do not re-edit batch A's pages.

## The remediation work

### 1. Em-dash elimination (construction-aware)

Every U+2014 in body prose, headings, and frontmatter `title` / `description` must go. This is a line-edit, never a blind find/replace. Resolve each em dash by construction, mirroring batch A (dvr-3-3) and following sba-7-1's em-dash pass (`.context/praxis/templates/composition-diagram.md:177`):

- Appositive or parenthetical aside: use parentheses or a comma-pair.
- Explanatory or summarizing: use a colon, or split into two sentences.
- Emphatic interruption: use parentheses, or recast so the emphasis survives.

Where unbracketing forces a genuine restructure, preserve meaning and record it as a deviation. Convert ` -- ` the same way. Target U+2014 specifically.

### 2. Terminology: content type to post type (required)

`global-sections-authoring.mdx` uses `content type` where the terminology bank requires `post type` (research section 4 flags L23, L35, L55, L59 as the sites; verify live). Replace each prose occurrence with `post type`, preserving surrounding grammar and capitalization convention. Watch for the same leak on the other two pages while you edit. Do NOT rename a genuine UI label that is literally titled "Post Types" (that is the correct form already) and do not touch a code identifier that happens to contain the substring.

### 3. Heading policy (A4)

Genuine product/UI-label capitalization is retained; all other headings are sentence-case. In `config-editor.mdx` this is the salient judgment: keep genuine UI labels capitalized (for example `Config Editor`, `Post Types`) and sentence-case the rest of each heading. A heading like `Sections and Post Types` keeps `Post Types` (UI label) while the leading words follow sentence case. Record your per-heading decisions.

## Boundaries

- Edit ONLY the three pages named above. Do not re-edit batch A's four pages.
- Do NOT edit any imported `_generated/*.mdx` fragment; a live fragment em dash is Phase 2's, so record a coordination note rather than editing it.
- Truthfulness pin (undisplaced): every documented signature, key, command, path, attribute, and behaviour stays exactly as true. You change punctuation and word choice, never facts.
- You do not run the plugin build, product tests, or Playwright. You DO run `docs-build` and the per-page self-greps. You do not commit. You do not spawn sub-agents.

## Confirmatory self-checks (run and report per page)

The em-dash pattern uses the U+2014 codepoint escape so this prompt carries no live glyph:

- `rg -c '\x{2014}' <page>` must return `0` for each of the three pages (inventory-independent completeness check).
- `rg -c 'content type' <page>` must return `0` across the three pages (the terminology completeness check for this task; verify the replacement is exhaustive, not sampled).
- Banned-term grep against the rulebook's bank returns zero prose hits (allowlist React code identifiers and `../components/*` import paths).

Then run `docs-build` (`cd docs-site && npm run build`); confirm exit 0 and page count. Per `test-failures-never-out-of-scope`, a red build, a non-zero em-dash count, or a surviving `content type` fails the task.

Authoring note: name the em dash by codepoint (`U+2014`) or backticked in your handoff, never as a live glyph.

## Lessons to apply

- `enumerate-then-reconcile-for-completeness-contracts`: both the per-page `rg -c '\x{2014}'` = 0 AND the `rg -c 'content type'` = 0 are inventory-independent completeness checks; do not certify the terminology fix by walking the four research-flagged line numbers alone (they are a floor). The live per-page `content type` sweep returning zero is the contract, and its output lands in your handoff as the reconcile evidence.
- `test-failures-never-out-of-scope`: `docs-build`, the per-page em-dash grep, and the `content type` grep are hard gates; if red at HEAD, fix or surface it, never pass a red tree.

## Output format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. What was authored: the three pages remediated.
2. Files changed: each page path with a one-line description (em-dash count before to 0, `content type` to `post type` replacements, heading-policy edits).
3. Deviations: every restructure-forced conversion (A1 evidence), any heading-policy judgment call, any coordination note. State "no deviations" only if none.
4. Acceptance Reasoning: per-page `rg -c '\x{2014}'` = 0 output; `rg -c 'content type'` = 0 output per page; banned-term grep zero-hit evidence; the heading-policy decisions (what was kept capitalized and why); the meaning-preservation basis for each restructured line; and the `docs-build` result (exit 0, page count). Name the facts preserved verbatim (truthfulness pin). Note where you mirrored batch A's conventions.
5. Lessons applied: quote each prescribed lesson id verbatim and how it fired.

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only).
