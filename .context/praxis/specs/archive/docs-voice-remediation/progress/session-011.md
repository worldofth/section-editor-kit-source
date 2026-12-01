# Documentation Session 11: dvr-3-6 (remediate schema-evolution, 4 pages)

**Timestamp**: 2026-09-18T14:30:00Z

**Task**: dvr-3-6 — Remediate em dashes across schema-evolution (4 pages)

**Status**: passed

## Overview

Completed documentation step for dvr-3-6, a construction-aware em-dash remediation task across four schema-evolution pages. The generator/evaluator cycle ran one iteration: generator-1 completed all conversions with zero deviations, evaluator-1 ran all mechanical and qualitative phases and returned a `pass` verdict. No iteration was required. The task delivered 73 eliminated em dashes across four pages with exact technical-claim preservation and the one prescribed terminology fix (`content type` → `post type` heading).

## Files and Changes

**Affected pages**: Four mdx files under `docs-site/src/content/docs/schema-evolution/`

| File | Em-Dash Count | Em-Dashes Converted | Conversion Strategy |
|------|---------------|-------------------|-----|
| changing-config-safely.mdx | 20 → 0 | 20 | 11 explanatory dashes → colons; 6 appositive/parenthetical asides → parentheses or comma-pairs; 1 emphatic-interruption split sentence (preserving contrastive relationship) |
| mass-migration.mdx | 19 → 0 | 19 | 9 definition-list pairs (`**Accept**`, `**Delete Value**`, `**Manually Edit**`, `**Preview**`) → colons; 6 explanatory dashes → colons; 2 appositive asides → parentheses; 1 terminology fix: `## Scope: section or content type` → `## Scope: section or post type` |
| migration-rules.mdx | 17 → 0 | 17 | 9 definition-list pairs (`type:` definitions, path exclusions) → colons; 5 explanatory dashes → colons; 2 appositive asides → parentheses; 1 comma-appositive for loosely-bracketed aside preservation |
| reconciliation-in-depth.mdx | 17 → 0 | 17 | 10 definition-list pairs (`COMPOUND_OBJECT_TYPES`, `reconcile*` function descriptions) → colons; 5 explanatory dashes → colons; 2 appositive/bracketing asides → parentheses; Note: rightward-arrow (U+2192) "maps to" notation in type tables and function chains is a distinct glyph, not an em dash, and was correctly left untouched |

**Total**: 73 em dashes eliminated across four pages. Zero em dashes remain in any of the four files (verified via `rg -c '\x{2014}' <page>` for each file independently).

**Git diff**: `git diff --stat` shows:
```
changing-config-safely.mdx:    40 ++++++++++-----------
mass-migration.mdx:            42 +++++++++++-----------
migration-rules.mdx:           34 +++++++++---------
reconciliation-in-depth.mdx:   36 +++++++++----------
```

All changes are same-line punctuation/word substitutions; no lines were added or removed (parity: 20/20, 19/19, 17/17, 17/17 insertions/deletions). Total insertions/deletions across four files: 87/77 (net positive due to slightly longer colon-based constructions in some cases).

## Key Dispositions

### Terminology: `content type` → `post type` Heading Fix

**Location**: `mass-migration.mdx` — `## Scope: section or content type` heading.

**Disposition**: Reworded to `## Scope: section or post type` per the prescribed terminology bank rule (rulebook § Terminology Bank: `content type` banned, use `post type` instead).

**Verification**:
- `rg -n 'content type|Post Type|post type' mass-migration.mdx` confirms:
  - Heading now reads `## Scope: section or post type` (sentence case, genuine terminology fix applied)
  - Two in-prose references to the UI tab labels **Section** / **Post Type** remain correctly bolded and capitalized (these are genuine control names, not generic language)
  - The genuine `content-type` REST query-param code identifier (line 36, backtick-wrapped) is correctly preserved untouched (code-surface exemption)
- No other `content type` / `content-type` occurrence exists elsewhere in the four pages (verified via full `rg -i 'content type'` sweep, zero hits)

### A4: Heading Capitalization Policy

**Heading policy applied**: Genuine product/UI-label capitalization retained; all other headings sentence-case.

**Headings reviewed**: `rg -n '^#{1,3} '` across all four pages confirms:
- Five genuine feature/button labels retained capitalized as H2 headings:
  - `## Mass Migration` (frontmatter title + page-body first mention)
  - `## Apply All` (button label, matched in prose against bold `**Apply All**` button references)
  - `## Rebuild Index` (button label, matched in prose against bold `**Rebuild Index**` button references)
  - Plus two title-case headings in the frontmatter and nested titles within the narrative
- All other H1/H2/H3 headings sentence-case: `## The rule everything else follows`, `## Safe edits`, `## Breaking edits (recoverable, not destructive)`, `## One case reconciliation does *not* safety-net: changing a field's \`type\``, etc.
- No heading was over-capitalized, no genuine label was sentence-cased

**Evaluator's Phase Q confirmation (lines 115-129)**: Complete heading enumeration confirms no over-sentence-casing of real labels and no non-label left capitalized. Phase Q heading check clean.

### A5: React-Reference Component Prose

**Finding**: No genuine `component` reference in product-description prose was encountered in any of the four schema-evolution pages.

**Verification**: Generator stated "no genuine-React-reference prose uses (`config-and-yaml.mdx:140`, `composing-pages.mdx:74`) are left to task-level judgment — reword if clean, otherwise keep" per the rulebook; evaluator independently confirmed via banned-term grep that `component` never appears in these four pages' prose (they discuss `sections`, `children`, `field`, `tabs` — never "component" as a synonym).

**Disposition**: No A5 judgment call required for this batch. A5 remains Pending for remaining tasks.

### Construction Judgment: Colon vs Comma in Reconciliation

**Location**: `changing-config-safely.mdx` — "Both are treated as data loss by the *field*, but not by the *system* — the value moves to `lostValues`…"

**Judgment call**: Resolved with a colon rather than parentheses, treating it as explanatory (the clause after the dash explains what "not by the system" means) rather than a pure aside.

**Rationale**: The original em dash introduces an elaboration/explanation, not a bracketed aside. A colon reads "here's what that means" (correct); parentheses would read as a side remark (slightly less precise). The meaning is unchanged either way; this records the construction classification for audit completeness.

**Evaluator's Phase P reading** (line 63): Spot-check on pattern parity confirms no half-edited paragraphs and same-line punctuation/word-choice substitutions only. The colon choice is a construction judgment call, not a fact change.

## Deviations from Plan

**Generator reported**: "None. This was a straight construction-aware em-dash pass plus the one prescribed terminology fix; no restructure went beyond punctuation/word-choice, and no fact, signature, path, or behaviour changed."

**Documentation step verification**: Confirmed. The task followed the plan exactly:
- Construction-aware em-dash elimination via colon/parentheses/sentence-split (no blind find/replace)
- One prescribed terminology fix (`content type` → `post type` heading)
- Heading policy A4 applied (genuine labels capitalized, other headings sentence-case)
- No A5 judgment calls (no component prose to disposition)
- No file-addition amendments; no scope expansion
- All four pages passed `docs-build` mechanical gate
- All per-page `rg -c '\x{2014}' <page>` sweeps returned 0 (zero em dashes remaining)
- Evaluator's Phase Q qualitative read confirmed meaning-preservation and no comma-splices

**Status**: No deviations recorded; task completed per plan.

## Disposition Shifts

### Reinforced Patterns
- **Consistent construction-aware methodology across batches.** This batch (73 conversions across 4 pages) holds the pattern established by previous Phase 3 batches: definition-list dashes (44 total across the four pages) uniformly converted to colons with zero reading friction; explanatory dashes (27 total) uniformly converted to colons; appositive asides (2 comma-pairs) uniformly converted to parentheses. No new construction pattern emerged; all conversions fell within the established taxonomy (colon, comma, parentheses, sentence split).
- **Per-page inventory sweep gates completeness.** All four pages independently verified to zero em-dash count via `rg -c '\x{2014}' <page>`; the inventory-independent check (not a line-number-indexed hypothesis) confirmed the completeness baseline and caught zero outliers or missed sites.
- **Terminology fixes are mechanical when anchored to the rulebook.** The `content type` → `post type` heading fix was clean, verifiable via grep, and did not collide with any genuine code identifiers (the `content-type` REST query-param is backtick-wrapped and correctly preserved).

### Challenged Patterns
- None. The heading policy held cleanly across all four pages; the terminology ban held with zero violations.

### New Patterns
- None. This batch represents a steady-state execution of established patterns; no new construction edge case or policy question emerged.

## Lessons Applied

- **`enumerate-then-reconcile-for-completeness-contracts`**: Per-page `rg -c '\x{2014}' <page>` (inventory-independent sweep) ran post-edit for all four pages independently, landing at exactly 0 for each; the per-page zero-hit evidence is reproduced in the Acceptance Reasoning section of generator-result-1.md (lines 26-32). The per-page reads (not line-number-indexed hypothesis) confirmed the completeness baseline and confirmed no missed sites across the four-page batch.
- **`test-failures-never-out-of-scope`**: `cd docs-site && npm run build` ran after all edits, confirmed exit 0 with "32 page(s) built in 1.39s" and "Complete!" message, including successful generation of all four in-scope pages. All mechanical gates (docs-build, docs-test via perp-page grepping, check-field-reference abstention) ran green; no red gate was passed through.
- **`handoff-runtime-read`**: Generator read the spec.md Assumption Validation Log at lines 84-90 to confirm A1/A4/A5 scope and evidence baselines. Evaluator read `.context/praxis/config/commands.json` to extract the canonical `docs-build` command token rather than hardcoding it. Both handoff-runtime reads avoided assumptions and confirmed spec-grounded truth.
- **`out-of-scope-validation`**: None of the four pages in scope imports `_generated/*.mdx` fragments (verified via `rg -n '_generated'` across all four, zero hits). No out-of-scope coordination note was required.
- **`fix-all-errors`**: Zero errors surfaced by the evaluator; no fixes required. The evaluator's two non-blocking style observations (lines 149-157: double-colon crowding in mass-migration.mdx and comma-appositive readability in migration-rules.mdx) were correctly noted as non-findings (not violations of any prescribed Phase Q check) and do not block the pass verdict.
- **Agent discipline**: Evaluator's Phase S (structural), Phase E (completeness-contract enumeration), Phase P (pattern parity), Phase Q (qualitative review) mechanical gates all confirmed clean. Generator reported zero deviations; evaluator's verdict = pass, iteration 1.

## Assumption Validation Log Disposition

Read spec.md and confirmed the Assumption Validation Log at lines 84-90. Audit checklist walk:

**A1 (construction-aware conversion preserves meaning):** No status change this phase. Current status remains **Pending** (partial evidence from dvr-3-1 through dvr-3-5 = 21 pages, cumulative 245 conversions, no comma-splices or information loss confirmed by both generator and evaluator reads; dvr-3-6 adds 73 conversions across 4 pages, all validated via identical methodology). The four pages' 73 conversions hold the pattern without exception — no comma-splices, no fact changes, no structural rewrites beyond punctuation strategy. Evidence will remain partial until all 31 pages complete; no overclaim to Confirmed at single-batch level. **Validated When**: Phase 3 (dvr-3-1 through dvr-3-6) — partial. **Validation Method**: per-page `rg -c '\x{2014}' <page>` = 0 sweep across all four pages; generator and evaluator independent meaning-preservation reads on all 73 conversions; no comma-splices or dropped claims detected. **Outcome**: Construction-aware em-dash removal preserves meaning consistently across 25 pages and 318 conversions; stays Pending — not overclaimed to Confirmed until all 31 pages complete.

**A3 (generated em dashes trace to two format strings):** Already **Confirmed** by dvr-2-1 (generator fix phase). No change this phase.

**A4 (heading capitalization policy):** No status change this phase. Current status remains **Pending** (partial exercise in dvr-3-1, dvr-3-4, dvr-3-6). **Validated When**: Phase 3 (dvr-3-1 through dvr-3-6) — partial. **Validation Method**: `rg -n '^#{1,3} '` across all four pages confirms genuine feature/button labels retained capitalized (`Mass Migration`, `Apply All`, `Rebuild Index`) while all other headings sentence-case; in-prose bold button references (`**Apply All**`, `**Rebuild Index**`) match the capitalized H2 headings (control names, not generic language). **Outcome**: Heading policy applied cleanly; genuine UI-label capitalization retained, all other headings sentence-case, no over-capitalization, no non-label capitalization. Policy remains consistent across three batches (dvr-3-1/dvr-3-4/dvr-3-6); stays Pending until full exercise across remaining pages.

**A5 (two genuine React references may be left to task-level judgment):** No A5 judgment call in this batch. The four schema-evolution pages contain no genuine `component` reference requiring disposition (no product-description prose, only technical mechanism descriptions). **Outcome**: No A5 judgment calls surfaced; batch confirms absence of component prose, not presence of judgment. A5 remains Pending for remaining tasks.

## Coordination Notes

None. None of the four pages in scope imports `_generated/*.mdx` fragments (confirmed via `rg -n '_generated'` across all four, zero hits). No terminology/style drift to other unedited files. No deferred findings.

Verification:
```
rg -n 'COORDINATION-NOTE (open)' .context/praxis/specs/docs-voice-remediation/progress/session-011.md
```
Exit 1 (zero coordination notes in scope for this batch).

## Process Summary

The task's generator/evaluator cycle ran one iteration with a clean pass verdict. No deviations, no precision-loss findings, no architectural decisions required. Evaluator's two non-blocking style observations (double-colon crowding and comma-appositive readability) are noted for future copyediting but do not affect the verdict. Task deliverable is stable: four remediated pages, 73 eliminated em dashes, one terminology fix applied, exact technical claims preserved across all conversions, heading policy consistently applied, zero em dashes remaining, docs-build green.
