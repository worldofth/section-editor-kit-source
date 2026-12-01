# Code Review: frontend-quality-floor-and-budgets - Phase 3: Expressive-budget layer

## Summary

Phase 3 adds the expressive-budget layer on top of the Phase 1 design-contract and the Phase 2 detector floor, across three tasks:

- **qfb-3-1** extended `scripts/generate-design-contract.mjs` to emit the five-axis budget vocabulary (`color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight`) in two coordinated places — a machine-readable `budget-axes:` block appended to the frontmatter after `rounded:` (parsed-but-unread by the detector), and a `## Expressive-budget axes` prose section in the body with three leveled values per axis (`restrained`/`considered`/`maxed`).
- **qfb-3-2** added the per-variant **direction-contract HTML comment** requirement to the `design` route's Phase 2 fan-out (SKILL.md), plus a light echo in Element 3 — a thesis, a budget-profile over the five axes, and an in/out-of-box basis, framed as an authoring instruction that is explicitly **not** a gate.
- **qfb-3-3** evolved the pin schema with an additive sixth `budget-profile` key across the four parity sources (`pin-meta.yaml`, `pin-rationale.md`, `design` SKILL Element 4, `library` SKILL Element 3) plus this spec's Data Models, keeping the five existing keys and `variant-basis`'s coarse-anchor role untouched, with a spec-split schema anchor (five original keys → frontend-framework; `budget-profile` → this spec).

The phase is additive and disciplined throughout. The value layer is byte-preserved, the generator is idempotent, all four parity sources are byte-symmetric, and every gate is green. This review independently re-ran the value-layer diff, the generator idempotence check, the freshness gate, the full test suite, and the four-source parity greps (Appendix B) — all confirm the recorded task passes. This is also the spec-designated post-Phase-3 review trigger; Appendix A operationalises the A2/A3/A5 reality-test.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `scripts/generate-design-contract.mjs` | +137 | PASS — `BUDGET_AXES` data block + `renderBudgetGuidanceBlock`; additive to `renderFrontmatter`/`renderBody` only; no signature change |
| `.context/frontend/subjects/wp-component-editor/design-contract.md` | +59 | PASS — regenerated artefact; two pure-insertion hunks (frontmatter budget block, prose section); value layer untouched |
| `.frameworks/frontend/routes/design/SKILL.md` | +10/-3 | PASS — Phase 2 direction-contract paragraph + Element 3 echo (qfb-3-2); six-key/anchor-split edits (qfb-3-3); gate sentence + guardrails byte-identical |
| `.frameworks/frontend/routes/library/SKILL.md` | +7/-2 | PASS — six-key enumeration + anchor-split + hyphenation guard extended to `budget-profile` and its five axes |
| `.frameworks/frontend/templates/pin-meta.yaml` | +16 | PASS — `budget-profile:` map after `provenance`; anchor-split header comment |
| `.frameworks/frontend/templates/pin-rationale.md` | +10/-3 | PASS — anchor-split note + `## Tokens and decisions it embodies` prose extension (no new section, per qfb-3-3 judgment) |
| `.context/praxis/specs/.../spec.md` | +8/-2 | PASS — Data Models value-shape clarification pinning the leveled vocabulary; AVL rows A2/A3/A5 updated with partial evidence |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exit 0 |
| Lint | PASS | `npm run lint` exit 0 |
| Tests | PASS | `npm run test -- --run` exit 0 — 133 files / 2083 passing (incl. `generate-design-contract.test.ts` 7/7 with the A4 unknown-key inertness tests) |
| Build | N/A | No source-code build surface touched this phase; test suite is the green gate for markdown/YAML/mjs changes |
| check:design-contract | PASS | `npm run check:design-contract` exit 0 (freshness gate) |
| Generator idempotence | PASS | Re-ran `npm run generate:design-contract`; `git diff` on the artefact is empty — byte-clean re-run, no timestamp |

## What's Good

- **Value-layer preservation is airtight.** The qfb-3-1 diff of `design-contract.md` is two pure-insertion hunks (the `budget-axes:` block after `rounded:`'s last line, and the `## Expressive-budget axes` section at EOF). Zero lines changed or removed in `colors:`/`typography:`/`rounded:`. This is exactly the schema-generation-invariant discipline the task prescribed, and it is mechanically re-proven by the freshness test.
- **The `{{EXPRESSIVE}}` placeholder is a genuinely good idea.** Rather than hardcoding brand's expressive-tier component list into the "maxed" prose, the generator resolves it live from `rules.json` via `expressiveComponentIds(rules)`. The "maxed" grounding tracks brand's actual classification and stays freshness-checkable instead of drifting — the right call for a compiled-from-brand artefact.
- **The direction-contract is authored as guidance, not a gate — verbatim.** The Phase 2 prose states "not a gate, a check, or an automatic judgement; the human-selects-the-reference gate below stays the only gate this phase closes at," and the scenario in `validation-evidence.md` correctly ends at the gate with no simulated approval. The human commit remains the sole gate (lesson `conversational-skill-validation-discipline` honoured).
- **Four-source parity is byte-symmetric and the anchor-split is coherent.** The five original keys stay anchored to the frontend-framework spec; `budget-profile` is anchored to this spec's Data Models — stated identically across both templates and both SKILLs. The `library` SKILL's hyphenation guard was correctly extended to name `budget-profile` and each of its five axis keys, closing the de-hyphenation failure mode.
- **Honest partial-evidence discipline.** The qfb-3-2 generator proposed A5 → "Confirmed (partial)", but the documentation step conservatively held it at Pending; the surface-concentration fundamentals row was flagged Partial rather than overclaimed. This is the correct posture for a single illustrative pass short of a real fan-out.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. The three highest-risk surfaces this review was directed to scrutinise all held:
- The frontmatter budget key parses-but-is-not-read (test suite's A4 inertness tests pass with the key present); value layer byte-preserved.
- The direction-contract adds no pass/fail/auto-reject/auto-advance; the Phase 2 gate sentence and both authoring guardrails are byte-identical (context-only lines in the diff).
- Four-source `budget-profile` parity is byte-symmetric; underscored-variant sweep returns zero hits; axis vocabulary agrees producer↔consumer.

### Medium (M)

None.

### Low (L)

**L1 — Two Phase-3 tasks carry a `diagrams:` entry that does not resolve to the spec-local `architecture/` directory.** `tasks/index.yaml` lists `architecture/frontend-framework-flow.md` in the `diagrams` arrays for qfb-3-2 and qfb-3-3, but the spec-local `architecture/` directory contains only `frontend-quality-floor-flow.md`. The named file exists at the shared `.context/praxis/diagrams/architecture/frontend-framework-flow.md`, so it is not a dangling reference, but the path is ambiguous relative to the spec-local convention used by the other diagram entry. The qfb-3-2 documentation process reflection independently flagged this. Impact is nil this phase (neither task structurally changes that flow, so no diagram edit was required), but the config-carry-over is worth normalising before Phase 4, which carries the same entry. Fix: either colocate/symlink the shared diagram into the spec-local `architecture/` dir, or document that `diagrams:` entries resolve against the shared `.context/praxis/diagrams/` root. Not blocking.

### Process Observations

#### Common Friction Points

- **Axis-name greps are presence checks, not exact-count checks.** The qfb-3-2 evaluator reflection notes that `motion` (and to a lesser extent `delight`) appears more than once in a source because it is also common prose vocabulary; a raw `rg -c` returning 2 reads as ambiguous against a "must hit" expectation. This is intrinsic to the vocabulary (two of the five axis names are ordinary English words) and was resolved by reading context. It recurs whenever the parity audit greps these axes (I hit the same benign multi-count in Appendix B — `motion` returns 14 hits in the contract).
- **Static-context briefings quote SKILL sentences that diverge slightly from the live file.** The qfb-3-3 generator's one Edit failure came from sourcing `old_string` from `canonical-sources.md` (a paraphrasing briefing) rather than the live SKILL; recovered immediately with an `rg` against the live file. The briefing already says "live files win," but per-quote fidelity markers would remove the failed-Edit-then-grep round-trip.

#### Effective Patterns

- **Structural-marker edit siting, not line numbers.** All three generators located their edit sites by structural marker (closing-fence assembly, section-heading + adjacent sentence) after a fresh full read of the live file — zero line-number guessing, clean first-attempt Edits (`handoff-runtime-read` applied well).
- **Live-artefact re-read over handoff paraphrase.** qfb-3-2 and qfb-3-3 both read the *live* `design-contract.md`/`SKILL.md` as the authoritative producer rather than the predecessor's handoff, which is exactly what kept axis-name parity intact across the three producers with no drift.
- **Parallel batched reads.** qfb-3-3 read all five parity sources plus the two producer files in one batch, giving enough context to draft every edit without exploratory reads.

#### Prompt Improvement Recommendations

- **Note that axis-name greps are presence, not count, checks** in future budget-layer evaluator prompts — cite the qfb-3-2 evaluator reflection. Prevents the benign multi-count re-read. (See Section 3, Recommendation 2.)
- **Mark per-quote fidelity in `canonical-sources.md` briefings** (exact byte-for-byte extract vs. paraphrased summary) — cite the qfb-3-3 generator reflection. Lets the generator skip the failed-Edit recovery for paraphrased quotes. (See Section 3, Recommendation 1.)

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**qfb-3-1** — prescribed `schema-generation-invariant`, `handoff-runtime-read` (`test-failures-never-out-of-scope` standing).
- `schema-generation-invariant`: **Confirmed by code.** The artefact was regenerated via `npm run generate:design-contract`, never hand-edited; idempotence independently re-proven this review (empty `git diff` on re-run); value-layer diff is pure insertion. Effective — the discipline is exactly what kept the value layer byte-clean.
- `handoff-runtime-read`: **Confirmed.** Process reflection enumerates qfb-1-2 and qfb-1-1 generator handoffs as load-bearing predecessor reads, and the generator re-read the live `generate-design-contract.mjs` and sited edits by structural marker. The reflection's `predecessor_reads` block is substantive, not boilerplate.
- `test-failures-never-out-of-scope`: **Confirmed.** Green at every gate; re-verified this review.

**qfb-3-2** — prescribed `conversational-skill-validation-discipline` (with `spec-assumption-verification`, `handoff-runtime-read`, `test-failures-never-out-of-scope` standing).
- `conversational-skill-validation-discipline`: **Confirmed by evidence.** All three binding disciplines fired — main-thread execution (no subagent), verbatim-recording-from-SKILL-prose (every quoted excerpt re-read from the live SKILL and live contract at validation time; `validation-evidence.md` shows byte-for-byte quotes), and no-auto-dispatch (scenario ends at the gate). The recording-vs-source posture is exactly the weight-4 pattern.
- `spec-assumption-verification` (template-embeds-runtime-reverification sub-pattern): **Confirmed.** The Phase 2 prose embeds a runtime re-read instruction ("Re-read the live `design-contract.md`'s `budget-axes:` block … the live contract wins") so the future runtime re-checks live source rather than a frozen axis list — the two-level discipline honoured.
- `handoff-runtime-read`, `test-failures-never-out-of-scope`: **Confirmed.**

**qfb-3-3** — prescribed `cross-source-schema-parity` (weight 5) (`test-failures-never-out-of-scope` standing).
- `cross-source-schema-parity`: **Confirmed by independent re-run.** All four subdisciplines present — predecessor-output static context (`canonical-sources.md`), evaluator confirmatory grep across all N sources, byte-symmetry with per-source counts (not boilerplate), templates/Data-Models treated as canonical. This review re-ran the greps (Appendix B): `budget-profile` present in all five sources, zero underscored variants, five axes hyphenated across all sources, `variant-basis` and the five existing keys undisturbed. The underscored anti-finding held.
- `test-failures-never-out-of-scope`: **Confirmed.**

No discrepancies between prescribed, self-reported, and code evidence in any task.

### Suggested Actions

- **No new lessons recommended.** Phase 3 is a clean application of existing lessons; nothing surfaced that is not already captured. The friction points (axis-name greps as presence checks; canonical-sources per-quote fidelity) are prompt/template refinements routed to Section 3, not lesson-worthy patterns.
- **No weight adjustments.** `cross-source-schema-parity` (5), `schema-generation-invariant` (3), `handoff-runtime-read` (5), `conversational-skill-validation-discipline` (4) all applied at their current weights without strain. `schema-generation-invariant` is now applied a fourth+ time on a generator with a freshness test and held cleanly; it is well-anchored at 3 and does not need a bump on this evidence.
- **No summary rewrites, deprecations, or merges.**

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**qfb-3-1** (generator/general.md + generative-artefact-pipeline-verification overlay; documentation/deviation.md).
- **Prompt effectiveness:** High. The generator produced exactly the two-place emission the Data Models prescribes, with the leveled-value scheme the prompt explicitly invited judgment on. The two pre-approved deviations (three-level scheme grounded in `brandWeight`; `budget-axes` vs `budget-profile` naming) are well-reasoned within the prompt's stated latitude.
- **Prompt issues:** None material. The one evaluator friction (`normalizeDesignSystem({ frontmatter, sourcePath })` wrapper-object call shape failing silently via the default-parameter fallback) is a code-navigation gotcha, not a prompt defect; captured as a suggestion below.
- **Template usage:** The generative-artefact-pipeline-verification overlay with the T4 value-layer-byte-preservation + five-axis structural audit was a good fit and caught precisely the right invariants.
- **Validations accuracy:** `[type-check, lint, test]` correct and complete; the overlay's T0/T1/T3/T4/T5 phases were the load-bearing checks.

**qfb-3-2** (generator/skill-implementation.md; evaluator prompt-markdown-only.md + Phase Behavioural-S, no browser leg; documentation/deviation.md).
- **Prompt effectiveness:** High. The direction-contract requirement landed as authoring guidance with the correct out-of-box framing and runtime re-read instruction. The two illustrative variants (out-of-box + in-box) exceeded the prompt's one-variant minimum but stayed inline/unwritten — a within-latitude scope choice that materially strengthened the A2 orthogonality evidence.
- **Prompt issues:** The Phase Q axis-parity instruction ("each must hit, and none may appear underscored") does not state that greps are presence checks; a common-word axis (`motion`) legitimately hitting twice reads as ambiguous. Captured below.
- **Template usage:** The `validations: []` + prompt-markdown-only + Phase Behavioural-S (no Phase Br) selection is correct — the deliverable is a non-rendering HTML comment with no render surface. This is authoring-scope-correct, not a coverage gap.
- **Validations accuracy:** Empty validations with a `npm run test` no-regression sanity guard was the right shape.

**qfb-3-3** (generator/skill-implementation.md + cross-source-schema-parity three-layer directive; evaluator prompt-markdown-only.md + Pin-Parity phase; documentation/deviation.md).
- **Prompt effectiveness:** High. The four-source edit landed byte-symmetric on the first pass; the delegated either/or (dedicated `## Budget profile` section vs. extending `## Tokens and decisions it embodies`) was resolved with sound reasoning (extend existing prose; no new template surface).
- **Prompt issues:** The `canonical-sources.md` briefing paraphrased a SKILL sentence used as an Edit `old_string`, causing one failed Edit. Captured below.
- **Template usage:** The Pin-Parity evaluator phase (budget-profile grep across all sources + underscored anti-finding + five-axis hyphenation + variant-basis-preserved + producer-consumer parity) was thorough and mapped one-to-one onto greps.
- **Validations accuracy:** Empty validations with the Pin-Parity phase as the real gate is correct for a declarative schema change.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| qfb-3-1 | templates/base/standard-pipeline.yaml | 3 (generative-artefact overlay w/ INNER_GATE=none + T4 budget/value-layer audit; deviation.md docs; literal working-dir) | None structural — additive generator extension |
| qfb-3-2 | templates/base/standard-pipeline.yaml | 4 (prompt-markdown-only + Phase Behavioural-S, no browser leg; test as no-regression sanity guard; narrow Phase Po token set; literal working-dir) | Two illustrative variants vs one (within latitude); paragraph placement between guardrails and recommendation |
| qfb-3-3 | templates/base/standard-pipeline.yaml | 5 (cross-source-parity three-layer directive; Pin-Parity evaluator phase; narrow Phase Po; literal working-dir; requires_human_review) | Extended existing rationale prose instead of adding a `## Budget profile` section (delegated judgment) |

### Pattern Observations

- **Customisation candidates:** The `prompt-markdown-only.md + Phase Behavioural-S/Pin-Parity, validations: []` shape now recurs across qfb-2-2, qfb-3-2, and qfb-3-3 (conversational SKILL / declarative schema edits with no render surface). It is stable and correct; no template change needed, but it is a well-established pattern worth naming as a selection default for future conversational-SKILL/schema tasks.
- **Context removal candidates:** None. No context files appeared unused across 2+ tasks.
- **Optional step candidates:** None. The browser leg is correctly absent from qfb-3-2/qfb-3-3 by task design, not skipped.
- **Handoff format candidates:** None — all handoffs parsed cleanly downstream; `predecessor_reads` blocks were substantive.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/generator/skill-implementation.md` § the `canonical-sources.md` static-context guidance (the section instructing generators to draft against verbatim quotes of canonical sources).
- **Change**: Instruct that when a `canonical-sources.md` briefing quotes a live SKILL/template sentence intended as an Edit `old_string` target, each quote carries a per-quote fidelity marker (exact byte-for-byte extract vs. paraphrased summary), so the generator sources exact-match Edits from the live file and skips the failed-Edit-then-grep recovery.
- **Evidence**: qfb-3-3 generator process reflection — one Edit failed because the `old_string` came from a paraphrased `canonical-sources.md` quote rather than the live SKILL; recovered via `rg` against the live file.
- **Rationale**: The briefing already says "live files win," but a per-quote marker removes the one predictable recovery round-trip on schema-parity tasks that Edit against multiple canonical sources.

**Recommendation 2** (priority: low)
- **Template**: `templates/evaluator/prompt-markdown-only.md` § the axis/identifier parity-grep guidance (the Phase Behavioural-S / Pin-Parity grep instructions).
- **Change**: State explicitly that axis-name / identifier parity greps are **presence** checks (`≥1 hit`), not exact-count checks, when the identifier is also common prose vocabulary (e.g. `motion`, `delight`); a count > 1 from an unrelated prose mention is not a finding.
- **Evidence**: qfb-3-2 evaluator process reflection — `rg -c motion` returning 2 read as ambiguous against a "must hit" expectation. The same benign multi-count recurred in this review's Appendix B (`motion` = 14 in the contract).
- **Rationale**: Removes a recurring interpretive re-read on every budget-layer parity audit; the axis vocabulary intrinsically includes ordinary English words.

**Recommendation 3** (priority: low)
- **Template**: `templates/evaluator/generative-artefact-pipeline-verification.md` § the T4 round-trip / normalize verification step.
- **Change**: Note that `normalizeDesignSystem` takes a `{ frontmatter, sidecar, sourcePath, ... }` wrapper object, not the raw parsed frontmatter — and that the wrong call shape fails *silently* (empty result via the `input = {}` default-parameter fallback) rather than throwing.
- **Evidence**: qfb-3-1 evaluator process reflection — first T4.2 attempt called `normalizeDesignSystem(parsedFrontmatter)` directly and got an all-empty result; corrected to `normalizeDesignSystem({ frontmatter: parsed, sourcePath })`.
- **Rationale**: A fresh evaluator is likely to repeat the silent-failure round-trip; a one-line call-shape note in the overlay prevents it.

---

## Phase 3-Specific Analyses

### Appendix A — Five-Axis Set Reality-Test & AVL Closure

This operationalises the spec's post-Phase-3 review trigger ("confirm the five-axis set holds in practice (A2, A3, A5)"). Assessed independently against the contract's axis definitions and the fan-out direction-contract, not by trusting the recorded task passes.

**A2 — the five axes are the right orthogonal set.** The axes read as a genuine allocation and are each carved to sit *above* the floor rather than colliding with it:
- `color-strategy` is explicitly scoped "beyond the WCAG-safe minimum every surface already owes the floor" — it cannot buy contrast risk.
- `depth-materiality` explicitly forbids the banned 6–16px radius middle band at every level.
- `motion` explicitly "never crosses into the floor's banned bounce-easing overshoot" and "always respects prefers-reduced-motion."
- `delight` explicitly "cannot introduce a fundamentals violation (gradient-text, purple-slop palette) to buy its surprise."
None collides with the wireframe layer either — the budget-profile is a purely additive authoring layer that touches neither copy nor section grouping. Orthogonality is evidenced by qfb-3-2's in-box variant, which spends five *independent* per-axis levels in one variant (`color-strategy: restrained`, `typographic-expression: considered`, `depth-materiality: restrained`, `motion: considered`, `delight: restrained`) — the axes demonstrably do not collapse into a single dial. The one soft spot is `delight`, which the spec itself flags as the fuzziest (A6, low confidence) and which overlaps conceptually with `motion` + compositional boldness; the contract handles this honestly by leaning its levels on countable structural signals (moment count, surface concentration) rather than a subjective "delightfulness" score. **Verdict: the five-axis set holds as an orthogonal, floor-safe allocation; declared and first-exercised, full certification awaits a real N-variant fan-out.**

**A3 — leveled values are producible and gradeable.** The three-level ladder (`restrained`/`considered`/`maxed`), uniform across all five axes and grounded in brand's `brandWeight` spine, is a single learnable scale a model can apply per axis at fan-out — qfb-3-2's two variants produced valid leveled allocations directly from the live vocabulary. Gradeability is partially evidenced (the fundamentals-check table in `validation-evidence.md` grades the out-of-box variant against four floor-relevant fundamentals) but the load-bearing half — a human + model grading *adherence* to a declared level across a real fan-out — is not yet exercised. **Verdict: producibility demonstrated at the illustrative level; gradeability remains partial pending live grading.**

**A5 — out-of-box = maxed-with-fundamentals-intact, without floor drift.** qfb-3-2's out-of-box variant maxes all five axes while the fundamentals-check table confirms none of the four floor-relevant fundamentals it touches is broken: `text-on-primary`/`text-on-secondary` on-token pairings (AA by the token contract), `rounded-full` = the licensed `pill` level (deliberately testing the axis most tempted toward the banned middle band, and landing on the licensed max), flat token-backed fills (no gradient/slop), `ease-out`-only motion. The framing holds — the maxed variant is expressive without becoming "a floor violation wearing a budget-max costume." The one honestly-flagged Partial (maxed budget spread across the whole section rather than concentrated on the single confirmed expressive-tier surface) is a concentration nuance, not a floor break. **Verdict: the out-of-box framing is expressible without floor drift; partial pending a concentration-narrow variant + a live floor run against a rendered maxed variant (which this phase's no-browser scope defers).**

**AVL row audit (rows Phase 3 touches):**

| Row | Status | Validation Method | Audit verdict | Finding |
|-----|--------|-------------------|---------------|---------|
| A2 | Pending (partial — qfb-3-1 + qfb-3-2) | Five axes defined in contract frontmatter + body; two illustrative variants declaring independent per-axis levels | OK — transition to partial-Pending is grounded and honestly scoped; full close correctly awaits a real N-variant fan-out at Phase 4+ | None |
| A3 | Pending (partial — qfb-3-1) | Three-level scheme defined per axis, grounded in `brandWeight` + per-axis token facts | OK — producibility shown, gradeability honestly held open; hold-at-Pending correct | None |
| A5 | Pending (partial — qfb-3-2) | Out-of-box illustrative variant walked against a four-fundamental floor-check table; one row flagged Partial | OK — the qfb-3-2 generator proposed "Confirmed (partial)"; the documentation step's more conservative hold-at-Pending is the correct disposition (single illustrative pass, no live floor run) | None |
| A4 | Confirmed (Phase 1 + Phase 2) | Parser inertness re-verified this phase via the A4 test with the budget key present | OK — no status change; budget key parses-but-unread confirmed | None |
| A1, A6 | Pending | No new evidence this phase | OK — correctly untouched | None |

All three touched rows hold at Pending-with-partial-evidence, which is the correct disposition — Phase 3 declares and first-exercises these axes; a full close depends on a real fan-out with human/model grading (Phase 4+). No row was left stale for a now-validated assumption, and none was over-advanced. No AVL finding.

### Appendix B — Four-Source Pin-Schema Parity Audit

Independently re-run (not trusting qfb-3-3's evaluator record). Commands and results:

**Per-source `budget-profile` presence** — `rg -Fc 'budget-profile' <source>`:

| Source | Hits |
|--------|------|
| `.frameworks/frontend/templates/pin-meta.yaml` | 2 |
| `.frameworks/frontend/templates/pin-rationale.md` | 3 |
| `.frameworks/frontend/routes/design/SKILL.md` (Element 4) | 5 |
| `.frameworks/frontend/routes/library/SKILL.md` (Element 3) | 3 |
| `.context/praxis/specs/.../spec.md` (Data Models) | 6 |

All five intended sources hit. ✓

**Underscored anti-finding** — `rg -F 'budget_profile' <all five>` → zero hits (`SWEEP_DONE exit=1`). ✓
`rg -F -e 'color_strategy' -e 'typographic_expression' -e 'depth_materiality' <.frameworks/frontend, contract, spec>` → zero hits (`SWEEP_DONE exit=1`). ✓

**Five axes hyphenated in the value shape** — per-axis `rg -Fc` across the four schema sources + producer contract; every axis present in `pin-meta.yaml`, `design` SKILL, `library` SKILL, and `design-contract.md` (`motion`=14 and `delight`=5 in the contract reflect common-word prose mentions — presence confirmed, not an exact-count check per Section 3 Rec 2). `pin-rationale.md` deliberately references `budget-profile` as a whole and omits individual axis names, per qfb-3-3's scoping decision (extend existing prose rather than enumerate axes) — consistent across all sources. ✓

**`variant-basis` + five existing keys preserved** — the qfb-3-3 diff shows `page`/`altitude`/`variant-basis`/`interactivity-flags`/`provenance` unchanged in position, prose, and count across all sources; `budget-profile` is strictly appended after `provenance`. `variant-basis` remains the coarse in/out-of-box scalar anchor; the fine-grained allocation lives in `budget-profile`. ✓

**Producer-consumer parity** — the pin `budget-profile` axes (`pin-meta.yaml`) are byte-identical to the generated `design-contract.md` `budget-axes:` block and to the fan-out direction-contract in `design` SKILL Phase 2. All three producers name the same five hyphenated axes and the same three-level vocabulary. No drift. ✓

**Anchor coherence** — the schema-anchor comments correctly distinguish the five original keys (anchored to the *frontend-framework* spec's Data Models, unedited and closed) from the `budget-profile` extension (anchored to this spec's Data Models), stated identically in both templates' header comments and both SKILLs. The anchor-split explicitly "does not relax byte-symmetry, it only names which spec is canonical for which keys." ✓

**Parity table:**

| Schema element | pin-meta.yaml | pin-rationale.md | design Element 4 | library Element 3 | spec Data Models | match? |
|----------------|---------------|-------------------|-------------------|--------------------|-------------------|--------|
| `budget-profile` present | ✓ (map after `provenance`) | ✓ (prose ref) | ✓ (six-key enum) | ✓ (six-key bullet) | ✓ | ✓ |
| Five axes named | ✓ | via `budget-profile` whole (by design) | ✓ | ✓ | ✓ | ✓ |
| Axes hyphenated (no underscore) | ✓ | n/a | ✓ | ✓ | ✓ | ✓ |
| Leveled vocab (restrained/considered/maxed) | ✓ | n/a | ✓ | ✓ | ✓ (pinned by qfb-3-3 edit) | ✓ |
| Anchor-split noted | ✓ | ✓ | ✓ | ✓ | ✓ (this spec is canonical for the key) | ✓ |
| Five existing keys + `variant-basis` role untouched | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

No drift on any surface. The four-source byte-symmetry parity — the weight-5 load-bearing Phase 3 gate — passes independently.

**Open coordination-note sweep:** `rg -n 'COORDINATION-NOTE \(open\)'` over the spec's `progress/` and `tasks/` → zero hits. No open notes to disposition.

---

## Recommendation: APPROVE

Phase 3 is sound and additive. Every load-bearing contract this review was directed to verify holds under independent re-run:

- The budget vocabulary is additive and the value layer is byte-preserved; the generator is idempotent; the freshness gate and the A4 parser-inertness tests pass with the budget key present.
- The five canonical axes appear verbatim and hyphenated in both the frontmatter block and the body; the level scheme is deterministic and grounded in brand's `brandWeight` spine.
- The direction-contract is authored strictly as guidance — no gate, no auto-reject, no auto-advance — with the Phase 2 gate sentence and both authoring guardrails byte-identical, and a runtime re-read instruction so the live contract wins over any frozen axis list.
- Four-source `budget-profile` parity is byte-symmetric, the underscored anti-finding holds at zero, the anchor-split is coherent, and producer↔consumer axis vocabulary agrees.
- All gates green (type-check, lint, 2083 tests, freshness). No open coordination notes.

The spec-designated A2/A3/A5 reality-test (Appendix A) confirms the five-axis set holds in practice as an orthogonal, floor-safe allocation, with all three rows correctly held at Pending-with-partial-evidence pending a real fan-out. The only finding is L1 (a diagram-path config-carry-over in two tasks' `diagrams:` arrays), which has nil impact this phase and can be normalised before Phase 4 alongside the three low-priority template recommendations. None of these block the phase.

The three template recommendations and L1 are optional polish; APPROVE does not require a review-fix cycle. If the human elects to run review-fix, the scope is: normalise the qfb-3-2/qfb-3-3 `diagrams:` entries (L1) and apply Recommendations 1–3 to the named templates.
