# Task Creation Result: dvr-3-1

## Task overview

dvr-3-1 is the first content batch of Phase 3 (content voice remediation). It remediates three pages (`index.mdx`, `getting-started/install.mdx`, `getting-started/your-first-section.mdx`), removing em dashes construction-aware, fixing the `index.mdx:3` retired-name meta description, applying the heading policy to `your-first-section.mdx`'s em-dash-joined `Step N` headings, and cleaning `install.mdx`'s frontmatter description and `index.mdx`'s two JSX card titles. It carries the phase's worst single offender (`your-first-section.mdx`, 32 em dashes) and is the spec's designated first-batch reality-test of assumption A1 (construction-aware conversion preserves meaning).

## Template catalogue patterns referenced

Generator adapts `generator/product-docs-content.md`. The adaptation is a **departure-within-adaptation**: the template is a net-new product-docs authoring brief, but dvr-3-1 is a line-edit of existing prose. Kept: the truthfulness pin (facts unchanged), Discipline 5 (voice-conformance: zero U+2014, banned-term self-grep, per-page zero-hit evidence), and the prose-only conventions. Dropped: Discipline 2 (screenshot-manifest two-way reconcile) and Discipline 3 (source-of-definition helper attribution), which only apply to net-new authoring. The em-dash pass cites sba-7-1's glyph-vs-prose discriminator (`composition-diagram.md:177`) as the reference shape, per the plan. Evaluator adapts `evaluator/prompt-markdown-only.md`; documentation uses `documentation/deviation.md`.

## Validations rationale

`[docs-build]`: confirmed present in `config/commands.json` (`cd docs-site && npm run build`). It is the backstop that no MDX/JSX broke and no import dangles after the edit. Composed as evaluator Phase 0 (documented override of the markdown-only variant's empty-validations precondition; the deliverable is a prose line-edit and the load-bearing checks are the em-dash sweep, banned-term grep, and meaning-preservation read). The per-page `rg -c '\x{2014}'` = 0 and banned-term greps are prompt-level acceptance gates, not commands.json tokens.

## Prompt design choices

The generator prompt is optimised for a construction-aware line-edit under a truthfulness pin, with an explicit A1 framing (this batch is a probe). The runtime-read list is Mode B (empty `context[]`, live reads of the pages + rulebook + voice.yaml + research §3/§4 + base template), matching the dvr-1-2/dvr-2-1 spine; line numbers and counts are hypotheses located live. The evaluator's Phase Q carries the meaning-preservation read as the load-bearing check no grep can perform, and Phase E runs the inventory-independent per-page em-dash sweep (enumerate-then-reconcile). Documentation applies the AVL partial-evidence disposition to A1 (stays Pending after one batch).

## Concerns and risks

- **First-batch reality-test.** The spec's Review Triggers call for reality-testing A1 after the first content batch before committing to all 31 pages. This is an orchestration decision at work-next time (whether to pause after dvr-3-1); the task folder flags it but cannot enforce it. The generator handoff's meaning-preservation evidence is the input to that decision.
- **Worst offender in the first batch.** `your-first-section.mdx` (32 em dashes) is the densest single page; if construction-aware conversion is going to force restructures anywhere, it is here. Deviations are expected and are the A1 signal, not a defect.
- **Generated-fragment boundary.** No page in this batch imports a `_generated` fragment as a primary concern, but the boundary is stated so the generator does not edit one; a live em dash in a generated fragment is routed as a coordination note.
