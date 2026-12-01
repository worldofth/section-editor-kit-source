# Research: Docs Voice Remediation

Consolidated research inputs for the `docs-voice-remediation` spec. Gathered 2026-09-17 via four
research agents (brand-voice distillation, marketing-context distillation, content audit, and two
codebase reconnaissance sweeps). This is the evidence base Phases 1-4 consume; Phase 1 formalises the
distilled rulebook below into `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md`.

## 1. The verbal voice rulebook (distilled from voice.yaml + syntheses)

Sources: `system/voice.yaml`, `system/rules.json`, `syntheses/verbal.md`, `syntheses/system.md`,
`system/llms.txt`, `system/index.md`.

### Hard mechanical rules (greppable)

- **H1 — No em dashes, ever.** `—` (U+2014) is banned outright as "an AI-writing tell for this
  audience". The three-beat renders with colons, full stops, and parentheses instead. Also flag
  ` -- ` used as a sentence break.
- **H2 — Sentence-case headings.** Not Title Case (proper nouns/UI labels excepted).
- **H3 — Serial (Oxford) comma** on lists of 3+.
- **H4 — Monospace for technical terms** (identifiers, filenames, config keys) in backticks.
- **H5 — Exact proper-noun casing:** `WordPress`, `Roots`, `Sage`, `SEK`. Lowercase `sek` only as a
  token namespace / code identifier, never brand prose.
- **H6 — Roboto Mono for code blocks**, no decorated prose-face code.
- **H7 — No italics for emphasis** (emphasis is weight-shift).
- **H8 — Banned terms** (see terminology bank) are effectively greppable bans in user-facing copy.

### Persona & register

Creator primary, Caregiver secondary: a maker who takes visible pride in how things are built and
whose care reaches the reader by equipping them toward action, never by reassuring them. Personality
is Competence warmed by down-to-earth Sincerity. The shadow it never becomes is "the self-indulgent
clever maker" (hence the bans on `clever`/`smart`). Care-register: equip toward action, never
saccharine reassurance. Enthusiasm is an undercurrent only and must be the reader's reaction to
comprehension, never brand-manufactured. Audience: AI-skeptical Roots/Sage WordPress developers whose
trust is earned through specificity, and the editors those developers build for. Docs specifically use
the most precise register, jargon only where it points more precisely, and defer depth to links.

### Voice signature / structure

The three-beat: "here it is → why it is built that way → how that creates and protects meaning." Claim
first, reasoning second. Concrete over abstract. Cut throat-clearing, keep the "why-it-is-built-this-
way" sentences. Never jargon as decoration. Error/recovery structure: own it → name the mechanism →
protect the work ("nothing is lost") → equip the recovery. Constraints framed as "guardrails that
catch you, not walls that stop you."

### Terminology bank

Preferred: `section`, `section type`, `field`, `field type`, `config` (the YAML source of truth),
`post type` (never `content type`), `handle`, `lost values` (UI label: `Inactive Fields`),
`reconciliation`, `global section`. Verbs: developer `build`/`define`; editor assembling `compose`,
changing values `edit`; content-author `author`.

Banned/disfavoured: `solution` (the never-word), `page builder`, `component` (retired in all
brand/doc/UI prose; React code identifiers exempt), `block` (Gutenberg-owned), `custom`/`custom
fields` (ACF's frame), `content type`, `seamless`/`frictionless`/`effortless`, `easy`/`simple` (as
claims), `powerful`/`robust`, `disrupt`/`revolutionary`/`game-changing`/`innovative`,
`smart`/`clever`. UI strings: `Content Types` → `Post Types`; `WCE` → `SEK`.

### The 13 do/don't pairs

ddp-01 systems-to-empower not solutions-to-pain; ddp-02 bounded-options over the everything-drawer;
ddp-03 own the error, protect the work, equip recovery; ddp-04 specificity over abstraction (the
three-beat); ddp-05 "Add a section" (not component/block); ddp-06 warm-as-equipping, all-options-on-
display; ddp-07 equip toward action not passive reassurance; ddp-08 jargon that points precisely,
mechanism plainly, not clever; ddp-09 section-primitive framing not the ACF frame; ddp-10 guardrails
that catch not walls that block; ddp-11 hype is the reader's reaction never brand-manufactured; ddp-12
claim first, cut preamble, concrete; ddp-13 the don't-lose-value promise made concrete.

### Other load-bearing guidance

Three key messages: one place to build a section with the whole thing in view; config is the source of
truth in version control; sections are a built-in primitive, not assembled from custom fields.
Umbrella line: "Sections, first-class in WordPress." The "meaning survives the handover" thesis is the
emotional core. Never assert unearned trust ("trusted"/"professional"/"safe"/"future-proof") — show the
mechanism that earns it. Anti-clever is a discipline, not a stylistic nicety.

## 2. Marketing positioning context (2026-h2 sessions)

The docs reader is the developer tier, specifically Roots/Sage developers and agency teams; docs are
the home of depth and dev-register how-tos and should not be watered down for the editor tier. This
audience is notably AI-skeptical (the single most important disposition cue — it is *why* the em-dash
ban is load-bearing). Trust is earned through specificity, shown reasoning, and the absence of
marketing smell.

Category noun is "section editor for WordPress" (not "system"). The chosen lead facet is "sections as
version-controlled config / source of truth in version control". The real competitor is ACF/SCF (the
content-config layer), differentiated on architecture, not field richness — never against page-builders
and never using that phrase (no positioning by negation). Avoid the term `agency-distribution`
verbatim (it collides with "agency" = the studio buyers). Handle the AI angle with unusual care: keep
it light-to-absent on purist dev surfaces, frame any AI benefit as a consequence of the architecture
(tight schema in version control), never a headline, and anchor on the durable mechanism, not tool
names. The starter kit is the primary conversion door; docs onboarding should treat the starter-kit
path as the front door with bare plugin-direct install as secondary. NB: the positioning-spine rework
is OUT OF SCOPE for this spec (voice mechanics only).

## 3. Content audit (31 authored pages)

Bottom line: overwhelmingly a single-rule problem. The persona already passes (zero manufactured
enthusiasm, zero saccharine reassurance, correct serial commas, correct proper-noun casing, disciplined
monospacing). The catastrophic systemic failure is the em dash: **427** in authored content, every one
of the 31 pages affected, used as the house connective for the three-beat/appositive structure.

Headline offenders (em-dash count): your-first-section.mdx 32 (incl. 5 in `Step N —` headings);
render-pipeline.mdx 26; field-types.mdx 23 (+ frontmatter description); changing-config-safely.mdx 20;
mass-migration.mdx 19; config-and-yaml.mdx 19; down to index.mdx 3. Em dashes also leak into 7
markdown headings, 2 frontmatter `description` values (meta/social cards), and YAML comments/`description:`
values inside code blocks (all prose, all in scope — em dashes are never valid code).

Title-Case headings: ~9 across 6 files, every one a genuine UI label / product name (`Mass
Migration`, `Apply All`, `Rebuild Index`, `Inactive Fields`, `Post Types`, `Config Editor`) — a policy
call resolved as "keep genuine labels, sentence-case the rest". Serial comma, proper-noun casing,
monospacing, reassurance, and manufactured enthusiasm are all clean. Effort shape: a three-tier
mechanical/line-edit job (construction-aware `—` conversion is 95% of the effort), NOT a rewrite.

The em dash maps by construction: parenthetical/appositive → parentheses or comma-pair; summarizing/
explanatory → colon or full stop; emphatic interruption → parentheses or recast. A blind global
replace produces comma-splices, which is why it must be a line-edit.

## 4. Codebase reconnaissance

### Non-content surfaces & old-brand residue

`WP Component Editor`, `WCE`, and miscased `Wordpress` all return ZERO hits across the docs-site tree.
`astro.config.mjs` has zero em dashes and deliberately uses a middle dot (`·`) in sidebar labels. The
only `.astro`/JS em dashes are in non-rendering code comments (`Premium.astro:6-7`,
`PremiumAside.astro:7`) — optional cleanup, not gate-blocking. `component` in prose: 4 hits — 2 strong
(`changelog.mdx:21` "component-based section editor"; `index.mdx:3` meta description "WordPress
component editor", literally reconstructing the retired name) and 2 borderline genuine React refs
(`config-and-yaml.mdx:140`, `composing-pages.mdx:74`, left to task judgment). Two frontmatter
`description` em dashes (`install.mdx:3`, `field-types.mdx:3`) and two `index.mdx` JSX card titles
(lines 58, 63).

### Generator (source of the 45 generated em dashes)

All 45 are hard-coded in `docs-site/src/lib/field-reference/generate.mjs` format strings, ZERO from
schema data: the provenance header (`GENERATED by ${GENERATOR_LABEL} — do not edit`, ~L186 → 43
fragments) and the enum joiner (`' — one of '`, ~L178 → 2 fragments: select.mdx, button-group.mdx).
Fix = edit the two format strings, regenerate, re-commit; no schema-data edit. Architecture: pure
module (`computeFragments`/`writeFragments`/`generateFromSchema`) + thin Astro integration
(`integration.mjs`, regenerates on every dev/build/preview/sync). Vitest suite `generate.test.ts`
asserts on the `—` strings, so its expectations must flip. Freshness guard
`scripts/check-field-reference.mjs` (npm `check:field-reference`) byte-compares committed fragments
against a fresh generation — regenerate and re-commit or it exits 1. Governed by
`schema-generation-invariant` (weight 3).

### Build/gate wiring

`docs-build` → `cd docs-site && npm run build` (astro build, runs the generator first). `docs-test` →
`cd docs-site && npm test` (`vitest run`, runs `generate.test.ts` + `smoke.test.ts`). There is no lint
script inside the docs-site package; `check:field-reference` exists but is orphaned (wired to no
token). Cleanest gate home: a new vitest test under `src/` auto-picked-up by `vitest run` (hence by
`docs-test`) with zero new wiring, mirroring `src/lib/__smoke__/smoke.test.ts`. CRITICAL SCOPE CAVEAT:
the 45 generated em dashes live under `src/lib/field-reference/_generated/`, OUTSIDE `src/content` — a
content-only gate silently misses them. The gate must cover both trees.

### Prevention attach points

`generator/product-docs-content.md` is the template docs-site used (its Selection Guidance names
ds-5-1..ds-11-2). Its `## Context` reads list has no brand/voice entry; its Discipline 1 says only
"match the docs register... persuasion lives on the marketing site"; line 13 disclaims a "voice pin".
Fix: add voice.yaml + rulebook to the reads list, add a voice-conformance discipline, replace "match
sibling pages for tone" (siblings stay authoritative for mechanics/structure/depth; voice/register
authority moves to voice.yaml + rulebook), soften the "not a voice pin" line. Convention layer:
`generator/skill-implementation.md` § Content-Authoring Adaptation (content tasks use Mode B live-read;
voice.yaml is a stable canonical anchor and a natural standing runtime-read entry). Evaluator: no voice
check exists in `evaluator/prompt-markdown-only.md` today; add an anti-pattern-grep discipline (em dash
+ banned terms) plus a generator self-report the evaluator replays. Do NOT use
`review/content-phase-review.md` (its premise is a human-owned de-AI loop that never ran for docs-site;
docs-site deliberately used `phase-review.md`). Rulebook home: `.context/brand/subjects/
wp-component-editor/system/voice-rulebook.md`, the established compiled-tier convention, with a
provenance header (the `system/` dir already holds `system-prompt.md`, similar in spirit).

## 5. Prior art

`composition-diagram.md` records two relevant single-instance catalogue notes:
`voice-rewrite-over-stores` (sba-7-2: `generator/general.md` reshaped as a copywriting brief with a
truthfulness pin; no dedicated template until a 2nd/3rd instance) and the glyph-vs-prose punctuation
discriminator (sba-7-1's em-dash pass: remove em dashes from prose while keeping intentional glyph-role
separators). Phase 3 should cite sba-7-1 as its reference shape.
