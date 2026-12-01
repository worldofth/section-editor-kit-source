# Feature: Docs Voice Remediation

## Problem Statement

The completed `docs-site` spec authored 31 documentation pages without ever referencing the
canonical brand voice spec (`.context/brand/subjects/wp-component-editor/system/voice.yaml`).
Its content tasks were told to "match the already-authored pages for tone/mechanics" instead,
so the first authored page set a de-facto voice and it propagated down the whole tree unchecked
against the brand's own rules.

The consequence is narrow but systemic. The prose already reads in the target persona — grounded,
precise, mechanism-first, no hype, no saccharine reassurance, disciplined monospacing, serial
commas throughout — so this is **not** a voice rewrite. It fails one absolute mechanical rule
catastrophically: `voice.yaml` bans the em dash outright (`—`, U+2014) as "an AI-writing tell for
this audience", and there are **472** of them (427 in authored content, 45 in generated fragments),
on every single page. For AI-skeptical Roots/Sage developers — the exact docs audience, whose trust
is earned through specificity — that one punctuation habit does more to make the docs read as
machine-generated than anything else on the page. Two smaller terminology leaks ride alongside:
`content type` where the bank requires `post type` (5 uses), and `component` in product-description
prose (2 strong, including the `index.mdx` meta description that literally reconstructs the retired
"WP Component Editor" name).

This spec is therefore **trust-signal repair plus root-cause closure**, not re-authoring. It removes
the tell, fixes the two terminology leaks, and — the part that matters long-term — closes the hole in
the content pipeline that let `voice.yaml` go unreferenced, so the next content task (the blocked
`in-plugin-docs` phases 2-5 depend on this landing) cannot reintroduce the problem. The positioning-
spine rewrite that the marketing corpus would motivate is consciously **out of scope**: this is voice
mechanics, not editorial re-framing.

## Epistemic Humility

### What We Know (HIGH confidence)

- All 472 em dashes are located and counted. 427 are in the 31 authored pages; 45 are in the
  `_generated/*.mdx` field-reference fragments.
- The 45 generated em dashes trace to exactly two hard-coded format strings in
  `docs-site/src/lib/field-reference/generate.mjs` — the provenance header (`— do not edit`, ~L186,
  43 fragments) and the enum joiner (`— one of`, ~L178, 2 fragments). **Zero** come from
  `section.schema.json` field descriptions. The generator is a pure module + thin Astro integration
  with a vitest suite (`generate.test.ts`) and a freshness guard (`scripts/check-field-reference.mjs`).
- The persona already passes: the audit found zero manufactured enthusiasm, zero saccharine
  reassurance, correct serial commas, correct proper-noun casing, disciplined monospacing.
- Non-content surfaces are clean of old-brand literals: `WP Component Editor`, `WCE`, and miscased
  `Wordpress` return zero hits across the docs-site tree. `astro.config.mjs` uses a deliberate middle
  dot (`·`), not an em dash. The only `.astro`/JS em dashes are in non-rendering code comments.
- The prevention attach points are identified precisely: `generator/product-docs-content.md`
  (the template docs-site actually used; its `## Context` reads list has no voice entry and its
  Discipline 1 is a vague self-referential "match the docs register"), with secondary attach in
  `generator/skill-implementation.md` § Content-Authoring Adaptation and evaluator
  `evaluator/prompt-markdown-only.md`. `review/content-phase-review.md` must NOT be used (its premise
  is a human-owned de-AI loop that never ran for docs-site).

### What We're Assuming (MEDIUM confidence)

- Construction-aware conversion (each `—` → colon / full stop / parentheses / comma-pair by
  construction) preserves meaning without introducing comma-splices. Verified per batch by a
  reviewer read.
- A small allowlist makes the banned-term half of the detection gate low-false-positive (legitimate
  React identifiers and `../components/*` import paths must not trip it).
- Keeping capitalization for genuine product/UI labels (`Mass Migration`, `Apply All`,
  `Rebuild Index`, `Inactive Fields`, `Post Types`, `Config Editor`) while sentence-casing all other
  headings is the correct heading policy.

### What We Don't Know (Questions to resolve)

- How many em-dash brackets, once removed, force a genuine emphasis-shifting rewrite rather than a
  clean punctuation swap. Some fraction will; the reviewer confirms meaning is preserved.
- Whether `generate.test.ts` carries em-dash-adjacent assertions beyond the two obvious strings
  (runtime-read before editing).
- Whether the evaluator anti-pattern grep needs allowlist tuning after first use.
- Exact `generate.mjs` line numbers — treat ~L186 / ~L178 as hypotheses and runtime-verify by
  identifier (`GENERATOR_LABEL`, the `— one of` joiner), per `handoff-runtime-read` (weight 5).

### How We'll Learn

- Phase 2 reality-tests the generator assumption (two edits, regenerate, tests flip green).
- Phase 3's first content batch reality-tests the conversion approach before committing to all 31
  pages — this is a Review Trigger.
- The Phase 4 detection gate is the durable, inventory-independent check: it cannot pass while any
  `—` survives in the content or generated trees.

### Assumption Validation Log

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | Construction-aware `—` conversion preserves meaning with no comma-splices | Assumed (medium confidence) | Confirmed | Phase 3 (dvr-3-1 through dvr-3-7) | Construction-aware line-edit audit across 46 conversions on three pages (dvr-3-1: index.mdx 3, install.mdx 11, your-first-section.mdx 32), 66 conversions on six pages (dvr-3-2: sections-and-fields.mdx 16, handles-and-blade.mdx 15, global-sections.mdx 10, config-as-source-of-truth.mdx 10, reconciliation.mdx 8, lost-values.mdx 7), 85 conversions on four pages (dvr-3-3: render-pipeline.mdx 26, field-types.mdx 23, config-and-yaml.mdx 19, sek-yml.mdx 17), and 48 conversions on three pages (dvr-3-4: cli.mdx 17, global-sections-authoring.mdx 16, config-editor.mdx 15). Combined 245 conversions: 16 forced restructures (dvr-3-1 D1–D5 with 5 restructures, dvr-3-2 D1–D7 with 7 restructures, dvr-3-3 D1–D2 with 2 restructures, dvr-3-4 with 2 comma-appositive/sentence-split restructures), all preserve exact technical claims and reassurances; meaning-preservation read confirmed by generator + evaluator independently across all four batches; no comma-splices/run-ons/dropped information across all 245 conversions, including terminology fixes (2 in dvr-3-1, 4 in dvr-3-2, 3 in dvr-3-3, 6 in dvr-3-4 for "block"/"content type" → "section"/"post type"). | Meaning-preservation held cleanly across three-page, six-page, four-page, and three-page batches (combined 16 pages, 16 restructures total). All restructured conversions preserved exact technical claims via different clause-joining strategies (colon stacks avoided via sentence splits or comma appositive conversions, redundant conjunctions dropped, grammatical corrections applied, terminology leaks corrected). 229 clean punctuation swaps succeeded. All seven batches complete; meaning-preservation held across all 31 pages with no comma-splices, run-ons, or dropped information; tree-wide `rg -c '\x{2014}' docs-site/` = 0 and phase-3-review independent spot-check on the `reference/` group (incl. `json-schema.mdx` fact density) confirmed no fact/path/count/identifier changed. Confirmed at dvr-3-review. |
| A2 | A small allowlist keeps the banned-term gate low-false-positive | Assumed (medium confidence) | Confirmed | Phase 4 (dvr-4-1) | The pre-solved allowlist (two files / three occurrences of `component`, word-boundary patterns for `solution`/`component`, no plain-phrase hits for `page builder`/`content type`) validated against the live tree at dvr-4-1 gate implementation: zero false positives, zero false negatives across the full dual-tree (src/content + _generated) test suite. The allowlist is precise, per-line-keyed via `(file, line, term)` matching, and verified sound in both under-suppression (word boundaries exclude `resolution` and plural `components` without allowlist entries) and over-suppression (allowlist check prevents a future violation on an unlisted line from silently shipping) directions. No tuning was needed; the design held. | The pre-solved allowlist kept the banned-term gate low-false-positive across both content and generated trees. Word-boundary patterns and per-line-keyed exemptions validated the allowlist-budget design; zero adjustment needed at runtime confirms the initial analysis was sound. The gate is now live as a durable, inventory-independent mechanical check. |
| A3 | The generated em dashes come only from the two `generate.mjs` format strings (no schema data, no other emit sites) | Assumed (high confidence) | Confirmed | Phase 2 (dvr-2-1) | Regeneration + full-tree sweep: `rg -c '—' _generated/` = 0 (exit 1) | Removing the two format-string `—` characters emptied the generated tree of em dashes; no third emit site exists and no schema-data field carries an em dash into rendered output. |
| A4 | Retaining genuine UI-label heading capitalization (sentence-casing the rest) is the right policy | Assumed (medium confidence) | Confirmed | Phase 3 (dvr-3-1, dvr-3-4, dvr-3-6) | Applied heading policy to five `## Step N —` conversions in dvr-3-1 (→ `## Step N: Write the config`, etc.); retained caps for seven-part-spine LinkCard titles (genuine IA parts: Getting Started, Core Concepts, etc.) and track-card labels (For developers, For content editors) — same class of genuine label as rulebook's H2 exception. Exercised A4 again in dvr-3-4 with `## Sections and Post Types` judgment: both words are genuine UI-label submenu names per the page's own prose ("The two visible submenus, **Sections** and **Post Types**"), so heading is exempt from sentence-casing and correctly left unedited. | Eight heading judgments applied across two batches (five step-title conversions in dvr-3-1, one UI-label retention in dvr-3-4). Both label-capitalization and sentence-casing conversions validated by evaluator read. Label-capitalization exercise remains light; full exercise deferred to dvr-3-6 (schema-evolution section has higher label density). dvr-3-6 exercised the label-dense headings; `Apply All`/`Rebuild Index`/`Inactive Fields`/`Post Types` retained caps, step-titles sentence-cased. Policy validated. Confirmed at dvr-3-review. |
| A5 | The two genuine-React-reference `component` prose uses may be left to task-level judgment | Assumed (medium confidence) | Confirmed | Phase 3 (dvr-3-1, dvr-3-3, dvr-3-5) | Two judgment calls exercised: (1) dvr-3-1 install.mdx:31 "the block editor" — names WordPress's Gutenberg product, not SEK's primitive; per rulebook's frame-ownership logic, non-violation; correctly preserved. (2) dvr-3-3 config-and-yaml.mdx:140 `component` disposition underwent iteration cycle: iter-1 reworded "field component"/"component registry" to "field renderer"/"registry of them"; evaluator found this sacrificed technical precision (codebase's own `FieldRenderer.tsx` doc comment uses "component"/"component registry", no "field renderer" concept exists in src/). Iter-2 reverted to original codebase vocabulary, disposed as kept (code-surface exemption). Code-reference verification confirmed precision preservation by matching codebase vocabulary. | Two A5 judgments confirmed valid: external surface reference preserved per frame-ownership logic; codebase-reference reword reverted to preserve implementation vocabulary. Iteration cycle demonstrates that code-reference verification (reading doc comments, running identity sweeps) is the discipline that surfaces precision-sacrifice issues. Both borderline sites (`config-and-yaml.mdx:140`, `composing-pages.mdx:74`) kept as `component` per code-surface exemption, verified against `FieldRenderer.tsx`; both iteration cycles resolved. Task-level judgment with code-reference verification validated. Confirmed at dvr-3-review. |

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Prevention foundations | Persist a condensed, checkable `voice-rulebook.md` at `.context/brand/subjects/wp-component-editor/system/` (provenance header citing voice.yaml + sessions); wire voice.yaml + the rulebook into `generator/product-docs-content.md` (add to `## Context` reads list; add a voice-conformance discipline; replace "match sibling pages for tone" with "siblings for mechanics/structure/depth, voice.yaml + rulebook for register"; soften the line-13 "not a voice pin" disclaimer), record the convention in `generator/skill-implementation.md` § Content-Authoring Adaptation, and add an anti-pattern-grep discipline to `evaluator/prompt-markdown-only.md`. Praxis markdown/YAML authoring; lightweight evaluation. | planned | - | project-plan.md (dvr-1-1, dvr-1-2) |
| 2 | Generator em-dash fix | Runtime-verify then edit the two em-dash-bearing format strings in `docs-site/src/lib/field-reference/generate.mjs`, flip the affected `generate.test.ts` expectations, regenerate the fragments via the generator (never hand-edit `_generated/`), and re-commit. Verify `docs-test`, `check:field-reference`, and `docs-build` green. Governed by `schema-generation-invariant` (weight 3). JS/TS code work. | planned | - | project-plan.md (dvr-2-1) |
| 3 | Content voice remediation | Construction-aware em-dash elimination across the 31 authored pages plus terminology fixes (`content type` → `post type`; `component` product-prose), the heading policy (A4), the two frontmatter `description` em dashes, and the two `index.mdx` JSX card titles. Batched by section-group (7 tasks; defining-sections split A/B). Per-page `rg '—'` = 0 gate + reviewer meaning-preservation read. Content authoring via `product-docs-content.md` (now voice-wired by Phase 1); cite sba-7-1's em-dash pass (glyph-vs-prose discriminator) as the reference shape. | planned | 1 | project-plan.md (dvr-3-1 … dvr-3-7) |
| 4 | Detection gate | Add a vitest test (auto-run by the existing `docs-test` token, no new wiring) that fails on any U+2014 across BOTH `src/content/**` and `src/lib/field-reference/_generated/**`, plus a scoped banned-term grep (`component` / `solution` / `page builder` / `content type`) with an allowlist for legitimate code identifiers and import paths. Lands last so it is green on arrival. JS/TS code work. | planned | 1, 2, 3 | project-plan.md (dvr-4-1) |

## Requirements

The functional requirements for v1 are as follows.

**R1 — Zero em dashes in the docs content surface.** No U+2014 anywhere in
`docs-site/src/content/**/*.mdx` (body prose, headings, frontmatter `title`/`description`, and JSX
`title=` card attributes) or in `docs-site/src/lib/field-reference/_generated/**`. Non-rendering
`.astro`/JS code comments are optional cleanup, not gate-blocking.

**R2 — Construction-aware conversion.** Each em dash is resolved by construction to a colon, full
stop, parentheses, or comma-pair. Meaning is preserved; no comma-splices or run-ons are introduced.
This is a line-edit, never a blind find/replace.

**R3 — Terminology.** `content type` becomes `post type` in prose (5 occurrences). `component` in
product-description prose is remediated (`changelog.mdx:21`; `index.mdx:3` meta description). The two
genuine React-reference prose uses (`config-and-yaml.mdx:140`, `composing-pages.mdx:74`) are left to
task-level judgment — reword if clean, otherwise keep.

**R4 — Heading policy.** Genuine product/UI-label capitalization is retained (`Mass Migration`,
`Apply All`, `Rebuild Index`, `Inactive Fields`, `Post Types`, `Config Editor`); all other headings
are sentence-case.

**R5 — Generator fixed at source.** The two em-dash-bearing format strings in `generate.mjs` carry no
em dash; fragments are regenerated via the generator, never hand-edited; `generate.test.ts`
expectations are flipped; `check:field-reference` and `docs-test` are green.

**R6 — Persisted rulebook.** A checkable, condensed `voice-rulebook.md` lives at
`.context/brand/subjects/wp-component-editor/system/`, carrying a provenance header citing voice.yaml
and its underlying sessions, following the `system/` compiled-tier convention.

**R7 — Prevention wiring.** `product-docs-content.md` carries voice.yaml + the rulebook in its
`## Context` reads list and a voice-conformance discipline; "match sibling pages for tone" becomes
"siblings for mechanics/structure/depth, voice.yaml + rulebook for register"; the "not a voice pin"
disclaimer is softened (register-conformance obligation added without displacing the truthfulness
pin). The convention is recorded in `skill-implementation.md` § Content-Authoring Adaptation. The
evaluator `prompt-markdown-only.md` gains an anti-pattern-grep discipline (em dash + banned terms).
The check is explicitly NOT routed through `content-phase-review.md`.

**R8 — Detection gate.** A vitest test fails on any U+2014 across `src/content/**` and
`src/lib/field-reference/_generated/**`, plus a scoped banned-term grep with an allowlist for
legitimate code identifiers and import paths, auto-run by `docs-test`.

## Architecture Overview

The work spans two arenas, kept as separate phases so the low-reversibility praxis-template change
does not entangle the mechanical content sweep. The **docs-site Astro package** owns the generator
fix, the content edit, and the detection gate — all gated by the existing `docs-build` / `docs-test`
/ `check:field-reference` tokens. The **praxis framework** owns the rulebook and the template wiring
— markdown/YAML authoring under `.context/`.

The prevention and detection halves close the currently-open feedback loop (voice.yaml → nothing →
content) with two mechanisms of different time-constants: template wiring is upstream *prevention*
that catches at authoring time but relies on an agent reading it, while the greppable gate is
downstream *detection* that is mechanical and guarantees the one absolute rule cannot ship. Defense in
depth needs both. The gate deliberately covers only what is greppable (the em dash and the banned-term
list); persona, the three-beat, and the do/don't judgment remain human-reviewed — the gate's existence
must not imply "voice is now automated."

The detection gate is implemented as a "pure check as a vitest test" (the repo's established
discipline), auto-discovered by `docs-test` with no new token wiring, mirroring
`src/lib/__smoke__/smoke.test.ts`. It must cover the generated tree as well as `src/content`, because
the fragments live under `src/lib/field-reference/_generated/` — a content-only scope silently misses
45 em dashes. The gate therefore has a hard sequencing dependency on Phase 2 (generator fix) and
Phase 3 (content edit): it lands last so it is green on arrival.

This feature does not consume section data, so the recursive-descent contract
(`section-callsites-must-mirror-reconciliations-recursive-descent`, weight 5) is not applicable.

Prior art: `sba-7-1` ran an em-dash-removal pass with a glyph-vs-prose punctuation discriminator
(remove em dashes from prose while keeping intentional glyph-role separators), and `sba-7-2`
established the voice-rewrite-over-stores brief shape (`generator/general.md` reshaped as a
copywriting brief with a truthfulness pin). Both are single-instance catalogue notes in
`composition-diagram.md`; Phase 3 should cite sba-7-1 as its reference shape rather than re-deriving
the discriminator.

## Data Models

There are no application data models. The artefacts touched are text surfaces and one new reference
document:

- The 31 authored `.mdx` pages (body prose, headings, frontmatter, JSX card titles).
- The `_generated/*.mdx` fragments (regenerated, never hand-edited) and their source format strings in
  `generate.mjs`.
- The new `voice-rulebook.md` under `.context/brand/subjects/wp-component-editor/system/` — a
  condensed, checkable digest of voice.yaml (hard mechanical rules, persona/register, voice signature,
  terminology bank, the do/don't pairs), with a provenance header.
- Three praxis template files carrying the new voice references
  (`product-docs-content.md`, `skill-implementation.md`, `prompt-markdown-only.md`).

## Testing Strategy

`docs-test` (vitest) gates the generator fix, the flipped `generate.test.ts` expectations, and the new
detection gate. `docs-build` (astro build) confirms fragment regeneration and that no fragment imports
break. `check:field-reference` enforces fragment freshness after regeneration. During Phase 3, a
per-page `rg '—'` = 0 check plus a reviewer read for meaning-preservation is the working loop — the
meaning-preservation judgment is the one thing no grep can verify and must be a human/evaluator read.
No browser or visual testing is warranted: the change is purely textual on static pages with no
runtime UI flow to drive. Per `test-failures-never-out-of-scope` (weight 5), any red gate fails the
task; there is no "baseline-failing but not our fault" pass.

## Acceptance Criteria

- `rg -c '—' docs-site/` (excluding `node_modules`) returns 0.
- `docs-build`, `docs-test`, and `check:field-reference` are all green.
- `product-docs-content.md`, `skill-implementation.md`, and `prompt-markdown-only.md` each carry a
  greppable reference to voice.yaml / the rulebook.
- `voice-rulebook.md` exists at the `system/` path with a provenance header.
- The content banned-term grep is clean under the agreed allowlist.
- The `in-plugin-docs` dependency reference resolves to this spec's name.

## Review Triggers

- After Phase 2 (generator fix) — reality-test A3 (the two-format-string assumption).
- After Phase 3's first content batch — reality-test A1 (construction-aware conversion preserves
  meaning) before committing to all 31 pages.
- Full-spec review at completion.
- When 3+ tasks deviate from plan, or on user request.
