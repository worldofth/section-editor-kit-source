# Implementation Plan: Docs Voice Remediation

**Spec**: `.context/praxis/specs/docs-voice-remediation/spec.md`
**Created**: 2026-09-17
**Complexity**: ~20hr across 11 tasks, 4 phases, sequential

## Approach

We remediate in the order the dependencies force: prevention first (so the next content task cannot
reinvent the problem, and the reference the cleanup cites exists), then the generator source fix (so
the detection gate isn't red on the 45 generated fragments), then the bulk content line-edit, then the
detection gate last (so it is green on arrival).

We're structuring it this way because:
- The root cause is an *input never wired in* (`voice.yaml`), not bad prose — so the durable fix is a
  template change plus a mechanical gate, mirroring the docs-site spec's own drift-resistance thesis.
- The generated em dashes are a *source* defect (two hard-coded format strings in `generate.mjs`), and
  `schema-generation-invariant` (weight 3) forbids hand-editing the committed `_generated/` fragments —
  they are regenerated and re-committed via the generator, guarded by `check:field-reference`.
- The detection gate has a hard scope-and-sequence constraint: the generated fragments live *outside*
  `src/content`, so the gate must cover both trees and must land after Phases 2 and 3.

### Alternatives Considered

- **Blind global `—`→`,` replace across the tree**: Rejected. The em dash serves three distinct
  constructions (appositive, explanatory, emphatic interruption); a uniform comma swap produces
  comma-splices and run-ons. The conversion must be construction-aware per site (a line-edit).
- **Hand-edit the 45 `_generated/` fragments**: Rejected. They are machine-owned and byte-guarded by
  `check:field-reference`; hand edits are overwritten on the next `astro build` and fail the freshness
  guard. Fix the two format strings and regenerate (`schema-generation-invariant`).
- **Gate on em dash only**: Considered, but the banned-term leak (`component`/`content type`) is equally
  greppable, so the gate also runs a scoped banned-term check with an allowlist — same mechanism,
  catches the next terminology regression for free (confirmed in the assumptions checkpoint).
- **One 31-page content task**: Rejected. Batched by directory so each group gates independently and
  the densest group (`defining-sections`) is split so half can be validated before the second half.

## Implementation Phases

### Phase 1: Prevention foundations

**Goal**: Persist the condensed voice rulebook and wire `voice.yaml` + the rulebook into the content
pipeline so future content tasks author to the brand voice by construction.
**Complexity**: 4hr
**Dependencies**: None

**Tasks**:
1. **dvr-1-1**: Author the condensed `voice-rulebook.md` (checkable digest of `voice.yaml` — hard
   mechanical rules, persona/register, voice signature, terminology bank, the 13 do/don't pairs) with
   a `# Provenance:` header citing `voice.yaml` and its sessions.
   - Files: create `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md`
   - Pattern: follow the `system/` compiled-tier convention and provenance-header shape of
     `.context/brand/subjects/wp-component-editor/system/voice.yaml:1-9` and the condensed-digest spirit
     of `.context/brand/subjects/wp-component-editor/system/system-prompt.md`
   - Validation: no code gate; evaluator confirms the rulebook covers every hard rule in the research
     artefact and carries the provenance header
   - Generator template: `generator/skill-implementation.md` -- authors markdown in a brand/praxis tree
   - Evaluator template: `evaluator/prompt-markdown-only.md` -- markdown deliverable, no runtime
   - Context files:
     - `.context/praxis/research/docs-voice-remediation-research.md` -- §1 is the pre-distilled rulebook content to compile from
     - `.context/brand/subjects/wp-component-editor/system/voice.yaml` -- the canonical source the digest condenses (authoritative over the research artefact)
     - `.context/brand/subjects/wp-component-editor/system/system-prompt.md` -- format exemplar for a compiled `system/` consumption doc
     - `.context/praxis/specs/docs-voice-remediation/spec.md` -- R6 defines the deliverable's contract

2. **dvr-1-2**: Wire the voice reference into the content-authoring templates and the evaluator.
   - Files:
     - `.context/praxis/templates/generator/product-docs-content.md` -- add a voice-authority bullet to the Context reads list (after line 27); soften the "not a voice pin" clause at line 13; sharpen Discipline 1's register sentence (line 43) to cite `voice.yaml` + the rulebook as authoritative for register (replacing "match sibling pages for tone" — siblings stay authoritative for mechanics/structure/depth); add a fifth load-bearing discipline (voice-conformance: no em dashes, banned-term grep, persona) mirroring Discipline 4's confirmatory-grep shape (line 49); extend Acceptance Reasoning (line 64) with a zero-em-dash + banned-term evidence line
     - `.context/praxis/templates/generator/skill-implementation.md` -- record in § Content-Authoring Adaptation (lines 61-81) that prose-authoring content tasks MUST carry `voice.yaml` + the rulebook in the runtime-read list as register authority
     - `.context/praxis/templates/evaluator/prompt-markdown-only.md` -- add an anti-pattern-grep discipline (em dash + banned terms) the evaluator replays against authored prose
   - Pattern: mirror the confirmatory-grep discipline already in `product-docs-content.md:49` (the tier-leak grep) for the new voice-conformance grep; do NOT route through `review/content-phase-review.md` (its premise is a human de-AI loop that never ran for docs-site)
   - Validation: no code gate; evaluator confirms each of the three files carries a greppable voice reference and that the "not a voice pin" disclaimer is resolved
   - Generator template: `generator/skill-implementation.md` -- edits praxis template markdown
   - Evaluator template: `evaluator/prompt-markdown-only.md` -- markdown deliverable
   - Context files:
     - `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` -- the reference the templates point at (produced by dvr-1-1)
     - `.context/praxis/templates/generator/product-docs-content.md` -- primary edit target (Context L22-28, disclaimer L13, Discipline 1 L43, Acceptance Reasoning L64)
     - `.context/praxis/templates/generator/skill-implementation.md` -- § Content-Authoring Adaptation (L61-81) is the convention-record target
     - `.context/praxis/templates/generator/context-references-conventions.md` -- Mode A/B context-delivery convention (voice.yaml is a stable canonical anchor → standing Mode-B runtime-read entry)

**Gotchas**:
- `prompt-markdown-only.md` is large (~96k); locate the anti-pattern-grep / adaptation-census section by structural marker, not by reading the whole file.
- Keep the truthfulness pin intact — the new voice discipline is additive to factual accuracy, it does not displace it.

### Phase 2: Generator em-dash fix

**Goal**: Remove the two hard-coded em dashes at the generator source and regenerate the fragments so
the 45 generated em dashes are gone at their origin, and make fragment freshness an enforced gate.
**Complexity**: 1hr
**Dependencies**: None (independent of Phase 1; ordered before Phase 4)

**Tasks**:
1. **dvr-2-1**: Edit the two em-dash-bearing format strings, regenerate, re-commit, and wire the
   freshness guard into a validation token.
   - Files:
     - `docs-site/src/lib/field-reference/generate.mjs:178` -- change `' — one of '` to `': one of '` (this joiner renders into the user-facing type cell, e.g. `` `select`: one of `a`, `b` ``)
     - `docs-site/src/lib/field-reference/generate.mjs:186` -- change `` `{/* GENERATED by ${GENERATOR_LABEL} — do not edit.\n` `` to a no-em-dash form (e.g. `... (do not edit).`)
     - regenerated `docs-site/src/lib/field-reference/_generated/*.mdx` (via the generator, not by hand)
     - `.context/praxis/config/commands.json` -- add a `docs-check-field-reference` token mapping to `cd docs-site && npm run check:field-reference`
     - optionally extend `docs-site/src/lib/field-reference/generate.test.ts` with a lock assertion (new joiner present, no U+2014 in a sample fragment)
   - Pattern: run `cd docs-site && npm run generate:field-reference` then `npm run check:field-reference` (freshness guard, `docs-site/scripts/check-field-reference.mjs`); the integration regenerates on every build (`docs-site/src/lib/field-reference/integration.mjs`)
   - Validation: `docs-test` (`cd docs-site && npm test`), `docs-build` (`cd docs-site && npm run build`), `docs-check-field-reference`
   - Generator template: `generator/general.md` -- JS module + config change, no JSX
   - Evaluator template: `evaluator/prompt.md` -- runs the docs-site suites for a code change
   - Context files:
     - `docs-site/src/lib/field-reference/generate.mjs` -- the two emit sites (L178 joiner, L186 header) and `GENERATOR_LABEL`/`REGENERATE_CMD` constants
     - `docs-site/src/lib/field-reference/generate.test.ts` -- confirms no existing assertion references the em-dash literals (they are only in `describe()` titles); the lock assertion attaches here
     - `docs-site/scripts/check-field-reference.mjs` -- the freshness guard that must pass post-regeneration
     - `docs-site/package.json` -- `generate:field-reference` / `check:field-reference` script definitions
     - `.context/praxis/config/commands.json:13-15` -- the docs-* token block the new token joins

**Gotchas**:
- `handoff-runtime-read` (weight 5): line numbers 178/186 are task-creation-time hypotheses — locate by the `' — one of '` and `GENERATED by` markers at runtime, they may have drifted.
- `schema-generation-invariant` (weight 3): never hand-edit `_generated/*.mdx`; regenerate and re-commit or `check:field-reference` exits 1.
- The header em dash lives in a JSX comment (non-rendering) but the gate still catches it — both edits are required for the Phase 4 gate to pass.

### Phase 3: Content voice remediation

**Goal**: Eliminate the 427 authored em dashes construction-aware, fix the terminology leaks, apply the
heading policy, and clean the frontmatter descriptions and card titles across all 31 pages, meaning
preserved.
**Complexity**: 13hr (7 tasks)
**Dependencies**: Phase 1 (the rulebook is the register authority each task cites)

**Tasks**:
1. **dvr-3-1**: `index.mdx` + `getting-started/` (3 pages).
   - Files: `docs-site/src/content/docs/index.mdx` (3 body dashes + 2 JSX card titles L58/L63 + the `component`-in-meta-description at L3), `docs-site/src/content/docs/getting-started/install.mdx` (10 dashes + frontmatter description L3), `docs-site/src/content/docs/getting-started/your-first-section.mdx` (32 dashes + 5 `Step N —` headings)
   - Pattern: construction-aware conversion (appositive→parentheses/comma-pair; explanatory→colon/full stop; emphatic→parentheses/recast); cite sba-7-1's em-dash pass (`.context/praxis/templates/composition-diagram.md:177`); step headings become `## Step 1: Write the config`
   - Validation: `rg -c '—'` = 0 for each edited page; `docs-build`
   - Generator template: `generator/product-docs-content.md` -- voice-conformance edit of shipped docs prose under the truthfulness pin (voice-wired by Phase 1)
   - Evaluator template: `evaluator/prompt-markdown-only.md` -- markdown prose; runs the em-dash + banned-term greps and a meaning-preservation read
   - Context files:
     - `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` -- the register/mechanical-rule authority
     - `.context/praxis/research/docs-voice-remediation-research.md` -- §3 per-file audit + §4 the specific `component`/card-title/frontmatter sites
     - `docs-site/src/content/docs/getting-started/your-first-section.mdx` -- the page itself (worst offender)

2. **dvr-3-2**: `core-concepts/` (6 pages: sections-and-fields 14, handles-and-blade 14 + 1 heading em dash L26, global-sections 10, config-as-source-of-truth 10, reconciliation 8, lost-values 7). *2hr.*
   - Files: the six `docs-site/src/content/docs/core-concepts/*.mdx`
   - Pattern: as dvr-3-1; `## \`templatePath\` — from config to template` heading (handles-and-blade) loses its em dash
   - Validation: `rg -c '—'` = 0 per page; `docs-build`
   - Generator template: `generator/product-docs-content.md`
   - Evaluator template: `evaluator/prompt-markdown-only.md`
   - Context files: `voice-rulebook.md`; the research artefact §3; the six pages

3. **dvr-3-3**: `defining-sections/` batch A — the four densest (render-pipeline 26, field-types 23 + frontmatter description L3, config-and-yaml 19, sek-yml 17). *2hr.*
   - Files: those four `docs-site/src/content/docs/defining-sections/*.mdx`
   - Pattern: as dvr-3-1; note field-types.mdx imports a `_generated` fragment (that em dash is Phase 2's, not this task's); the config-and-yaml `component` prose at L140 is a genuine `FieldRenderer` reference — reword if clean, else keep (A5)
   - Validation: `rg -c '—'` = 0 per page; `docs-build`
   - Generator template: `generator/product-docs-content.md`
   - Evaluator template: `evaluator/prompt-markdown-only.md`
   - Context files: `voice-rulebook.md`; research §3/§4; the four pages

4. **dvr-3-4**: `defining-sections/` batch B (cli 16, global-sections-authoring 15 + the `content type`→`post type` fixes at L23/L35/L55/L59, config-editor 15 + the `Config Editor admin UI`/`Sections and Post Types` heading policy). *2hr.*
   - Files: `docs-site/src/content/docs/defining-sections/{cli,global-sections-authoring,config-editor}.mdx`
   - Pattern: as dvr-3-1; `content type`→`post type`; keep genuine UI-label capitalization (`Post Types`), sentence-case the rest
   - Validation: `rg -c '—'` = 0 per page; `rg 'content type'` = 0; `docs-build`
   - Generator template: `generator/product-docs-content.md`
   - Evaluator template: `evaluator/prompt-markdown-only.md`
   - Context files: `voice-rulebook.md`; research §3/§4; the three pages

5. **dvr-3-5**: `editing/` (5 pages: composing-pages 9 + the `component` prose at L74, live-preview 8, history-and-clipboard 8, lost-values 7 + `The Inactive Fields panel` heading, editing-values 5). *1.5hr.*
   - Files: the five `docs-site/src/content/docs/editing/*.mdx`
   - Pattern: as dvr-3-1; keep `Inactive Fields` (UI label); composing-pages `component` at L74 is a genuine React reference (A5, reword-if-clean)
   - Validation: `rg -c '—'` = 0 per page; `docs-build`
   - Generator template: `generator/product-docs-content.md`
   - Evaluator template: `evaluator/prompt-markdown-only.md`
   - Context files: `voice-rulebook.md`; research §3/§4; the five pages

6. **dvr-3-6**: `schema-evolution/` (4 pages: changing-config-safely 20, mass-migration 18-19 + `Mass Migration`/`Apply All`/`Rebuild Index` heading policy + `Scope: section or content type` heading, migration-rules 17, reconciliation-in-depth 17). *2hr.*
   - Files: the four `docs-site/src/content/docs/schema-evolution/*.mdx`
   - Pattern: as dvr-3-1; keep genuine feature/button labels capitalized; `content type` in the mass-migration heading → `post type`
   - Validation: `rg -c '—'` = 0 per page; `docs-build`
   - Generator template: `generator/product-docs-content.md`
   - Evaluator template: `evaluator/prompt-markdown-only.md`
   - Context files: `voice-rulebook.md`; research §3/§4; the four pages

7. **dvr-3-7**: `reference/` (5 pages: cli 15, configuration 10-11, json-schema 12, sek-yml 10-11, field-types-catalogue 9) + `changelog.mdx` (12 + the `component-based` prose at L21 + heading em dash `## 1.0.0 — current` L15). *2hr.*
   - Files: the five `docs-site/src/content/docs/reference/*.mdx` + `docs-site/src/content/docs/changelog.mdx`
   - Pattern: as dvr-3-1; changelog `component-based section editor`→reworded (retired term); `## 1.0.0 — current`→`## 1.0.0 (current)`; field-types-catalogue imports `_generated` fragments (Phase 2 owns those dashes)
   - Validation: `rg -c '—'` = 0 per page; `docs-build`
   - Generator template: `generator/product-docs-content.md`
   - Evaluator template: `evaluator/prompt-markdown-only.md`
   - Context files: `voice-rulebook.md`; research §3/§4; the six pages

**Gotchas**:
- Some em dashes bracket a clause that, once unbracketed, needs a genuine restructure — the evaluator/reviewer must confirm meaning is preserved, not just that dashes are gone (`A1`).
- Do NOT touch the imported `_generated` fragments from content tasks — those are Phase 2's; a content task that edits a generated fragment fails `check:field-reference`.
- `enumerate-then-reconcile-for-completeness-contracts`: the per-page `rg '—'`=0 is the inventory-independent check; do not certify by scanning the audit list alone.

### Phase 4: Detection gate

**Goal**: A mechanical gate that fails the build if any em dash (or banned term) reappears in the
content or generated trees, guaranteeing the rule cannot silently regress.
**Complexity**: 2hr
**Dependencies**: Phases 1, 2, 3 (lands green only after the trees are clean and the rulebook's banned-term list exists)

**Tasks**:
1. **dvr-4-1**: Add a vitest check auto-run by `docs-test`.
   - Files: create `docs-site/src/lib/__checks__/no-emdash.test.ts` (or similar under `src/`, auto-discovered by `vitest run`)
   - Pattern: read all `.mdx` under `src/content/**` AND `src/lib/field-reference/_generated/**` via `node:fs` (mirror the directory-read + deep-compare shape of `docs-site/scripts/check-field-reference.mjs`); assert zero U+2014 per file with a per-file failure message; add a scoped banned-term check (`component`/`solution`/`page builder`/`content type`) with an allowlist for legitimate code identifiers and `../components/*` import paths; test-runner idiom from `docs-site/src/lib/__smoke__/smoke.test.ts`
   - Validation: `docs-test`, `docs-build`
   - Generator template: `generator/general.md` -- a TypeScript test/check module, no JSX
   - Evaluator template: `evaluator/prompt.md` -- runs the docs-site suites
   - Context files:
     - `docs-site/src/lib/__smoke__/smoke.test.ts` -- vitest idiom + auto-discovery pattern
     - `docs-site/scripts/check-field-reference.mjs` -- fs directory-read + per-file compare pattern to mirror
     - `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` -- source of the banned-term list
     - `docs-site/package.json` -- confirms `test` = `vitest run` (the token the check rides)

**Gotchas**:
- Scope trap: a check limited to `src/content/**` silently misses the 45 generated em dashes under `src/lib/field-reference/_generated/**` — cover both trees.
- Target U+2014 specifically; do not flag hyphens (`--free` CLI flags) or en dashes in numeric ranges.
- `test-failures-never-out-of-scope` (weight 5): the gate is a real gate — no baseline-failing pass.

## Diagram Impact

None. No architecture or preview diagram documents documentation-content voice; `content-generation/content-piece-flow.md` describes the marketing co-authoring task shape, which this spec does not touch. No new diagrams are warranted (the work is textual, not a flow or architecture change).

## Lesson Suggestions

- **Phase 1**: `spec-assumption-verification` (weight 3) -- dvr-1-2 authors templates a *future* agent runs; apply the two-level discipline (verify the voice attach points at authoring time AND embed a runtime re-read instruction so future content tasks read live `voice.yaml`/rulebook rather than a frozen snapshot).
- **Phase 2**: `schema-generation-invariant` (weight 3) -- regenerate fragments via the generator, never hand-edit `_generated/`; `handoff-runtime-read` (weight 5) -- locate the two format strings by marker, not line number; `test-failures-never-out-of-scope` (weight 5).
- **Phase 3**: `enumerate-then-reconcile-for-completeness-contracts` (weight 3) -- the per-page `rg '—'`=0 is the inventory-independent completeness check; `test-failures-never-out-of-scope` (weight 5) -- `docs-build` and the per-page grep are hard gates. (Prior art, not a lesson: sba-7-1's em-dash pass / glyph-vs-prose discriminator at `composition-diagram.md:177`.)
- **Phase 4**: `test-failures-never-out-of-scope` (weight 5) -- the gate must be a genuine gate covering both trees.

## NO_PRIOR_KNOWLEDGE_TEST Checklist

- [x] All patterns have file:line references from the actual codebase (`generate.mjs:178`/`:186`, `product-docs-content.md:13`/`:43`/`:49`/`:64`, `smoke.test.ts`, `check-field-reference.mjs`, `commands.json:13-15`).
- [x] No placeholders or TODOs in implementation steps.
- [x] Every task has an executable validation command (`rg -c '—'`, `docs-test`, `docs-build`, `docs-check-field-reference`).
- [x] Integration points mapped to specific files (the three template files, the two generator emit sites, the commands.json token block).
- [x] Gotchas documented with mitigation (construction-aware conversion, no hand-edit of generated fragments, gate scope trap, U+2014-specific targeting).
- [x] External dependencies have versions specified -- none added (astro@^7.3.2, vitest@^4.0.18 already pinned in `docs-site/package.json`; no new deps).
- [x] Edge cases listed with test approaches (meaning-preservation read, borderline `component` React refs, UI-label heading policy, generated-fragment ownership).
- [x] Lesson suggestions target genuine risk patterns (not blanket-applied).
- [x] Template selections have rationale (per task).
- [x] Context files reference actual codebase paths.

## Codebase Patterns Identified

- **Generated artefacts**: pure module (`generate.mjs`) + thin Astro integration (`integration.mjs`, regenerates on every build) + freshness guard (`scripts/check-field-reference.mjs`); the committed `_generated/*.mdx` are machine-owned.
- **Docs-site validation**: no lint in the sub-package; checks ride the `docs-build`/`docs-test` tokens; "pure check as a vitest test" is the established discipline (`src/lib/__smoke__/smoke.test.ts`).
- **Content authoring**: `generator/product-docs-content.md` under a truthfulness pin; content tasks use Mode B (empty `context[]` + annotated runtime-read list); voice was never in the reads list (the root cause).
- **Brand corpus**: `system/` is the compiled/consumable tier (voice.yaml, rules.json, llms.txt, system-prompt.md), each with a provenance header — the convention the new rulebook follows.

## Deviation Budget

**Expected deviations**: 2-3 across 11 tasks.
**Reasoning**: The mechanical surface is well-characterised (exact counts, exact emit sites, exact attach points), so low deviation is expected in Phases 1, 2, 4. The likely deviations are in Phase 3, where a fraction of em-dash brackets force a genuine sentence restructure and the reviewer catches a meaning shift, and possibly one banned-term allowlist tuning in Phase 4.

## Dependencies & Integration Points

**External dependencies**: none added.

**Integration points**:
- `docs-site/src/lib/field-reference/generate.mjs:178,186` -- the two em-dash emit sites.
- `.context/praxis/config/commands.json:13-15` -- the docs-* token block gains `docs-check-field-reference`.
- `.context/praxis/templates/generator/product-docs-content.md` -- Context list, Discipline block, Acceptance Reasoning; the one file that makes every future content task voice-aware.
- `docs-site/src/lib/field-reference/_generated/**` + `docs-site/src/content/**` -- the two trees the Phase 4 gate must both cover.

## Risk Assessment

**High risk areas**:
- Meaning drift during construction-aware conversion (Phase 3) -- mitigated by the per-batch reviewer meaning-preservation read and the split of the densest group so half is validated first.
- Gate scope trap (Phase 4) -- mitigated by explicitly covering both the content and generated trees and gating after Phases 2-3.

**Unknown complexity**:
- How many em-dash brackets force a real rewrite vs a clean swap -- learned in dvr-3-1 (worst offender first) and reality-tested at the Phase 3 first-batch review.
- Whether the banned-term allowlist needs tuning -- learned on first Phase 4 run.

## Success Criteria

- [ ] `rg -c '—' docs-site/` (excluding `node_modules`) returns 0.
- [ ] `docs-build`, `docs-test`, and `docs-check-field-reference` all green.
- [ ] `product-docs-content.md`, `skill-implementation.md`, and `prompt-markdown-only.md` each carry a greppable voice reference.
- [ ] `voice-rulebook.md` exists at the `system/` path with a provenance header.
- [ ] Content banned-term grep clean under the allowlist.
- [ ] The `in-plugin-docs` dependency reference resolves to this spec.
- [ ] All validations passing; no regression in the docs build.
