# Session 007 — qfb-3-1: Add the five-axis budget vocabulary to the design-contract generator

**Task**: qfb-3-1  
**Status**: passed  
**Type**: deviation  
**Iteration**: 1  

## Summary

The generator extended `scripts/generate-design-contract.mjs`'s `computeArtifacts` output to carry the five-axis expressive-budget vocabulary in two coordinated places as specified: a machine-readable budget block in the frontmatter (a `budget-axes:` top-level key appended after `rounded:`, strictly inside the closing `---` fence), and a per-axis prose guidance section (`## Expressive-budget axes`) in the body below the three craft-floor sections, carrying the required out-of-box framing and per-axis level descriptions. The frontmatter block's scalar-list shape (`levels: [restrained, considered, maxed]` as a non-YAML-list bare value) passes through the detector's `parseYamlSubset` parser as an inert unknown key. The contract regenerated cleanly under the freshness gate (`npm run check:design-contract` exit 0). No changes were made to `computeArtifacts`'s signature, the checker, or the test suite — all changes were additive to `renderFrontmatter` and `renderBody` only, preserving the value layer (colors/typography/rounded) byte-for-byte.

## Evaluator Results

**Phase 1 (Mechanical Validation)**
- `npm run type-check`: exit 0, clean
- `npm run lint`: exit 0, clean
- `npm run test -- --run`: exit 0, 133 test files, 2083 tests passing (including generate-design-contract.test.ts 7/7)

**Phase T (Generative-Artefact Pipeline Verification)**
- T0 (Perturbation sanction & restore): Pre/post checksums match after full restore cycle
- T1 (Idempotence): Generated output is byte-identical across two consecutive runs
- T3 (Freshness tripwire): Perturbed `budget-axes.color-strategy.levels` value triggers exit-1 stale; restores correctly to exit-0
- T4 (Integrity + budget-block audit + value-layer preservation):
  - Zero lines changed/removed in `colors:`, `typography:`, or `rounded:` blocks — only two insertion hunks (frontmatter budget block, body prose section)
  - Parser inertness verified: `parseDesignFrontmatter` returns the budget key present; `normalizeDesignSystem` output is byte-identical with/without the budget key
  - All five axes present and exact in both locations (frontmatter + body), hyphenated and verbatim
  - Leveled values (`restrained`, `considered`, `maxed`) present in frontmatter for all five axes; 15 total leveled-value bullets in body (3 per axis)
  - Out-of-box framing present verbatim: "Out-of-box means maxed, not broken"
- T5 (Scope containment): Only expected files modified; checker and test left untouched

**Overall verdict**: pass (iteration 1)

## Deviations from Plan

The prompt explicitly invited design judgment on the leveled-value scheme; the generator resolved two pre-approved plan-sketched design decisions:

1. **Level scheme: three ordered levels per axis (`restrained`/`considered`/`maxed`), uniform across all five axes, named to mirror brand's substrate/functional/expressive `brandWeight` spine.** The task prompt's latitude ("the leveled-value design is expected to involve judgement; record the level scheme you chose and why") settled this at plan time. Uniform naming across all five axes keeps the vocabulary a single learnable scale (a variant author only learns one three-step ladder, then applies it per axis); the substrate/functional/expressive mirroring is exactly the grounding the prompt asks for. The three tier names are traceable to brand's own `rules.json` definitions: restrained mirrors substrate discipline ("must not flex the brand"), considered mirrors functional ("the quiet field"), and maxed mirrors expressive ("conforms most tightly to the Logic set"). This naming keeps all five axes' level names uniform and grounded in classification brand already sanctions.

2. **Frontmatter key name `budget-axes` (not `budget-profile`).** This is a naming choice within the prompt's latitude (a "structured, parseable shape" was specified; the key's name was not). The name `budget-profile` is reserved by the Data Models section for a different, later concept — the per-variant chosen level for each axis, persisted as the additive sixth pin `meta.yaml` key in qfb-3-3. Using `budget-axes` here keeps the names distinct: the contract's block is the vocabulary (which axes exist, what levels each has), not a chosen profile. This avoids downstream confusion when a reader skims both the contract and the pin file.

Both deviations are `pre_approved: true, budget_counted: false` — they are plan-sketched design decisions the generator resolved within the prompt's explicit latitude, not runtime scope expansions.

## Assumption Validation Log Audit

Walked the AVL table (lines 48–56 of spec.md) as an explicit checklist:

- **A1** (flatten step): Remains Confirmed per Phase 2 evidence (qfb-2-1, qfb-2-2 live validation). No new evidence this phase.
- **A2** (five axes orthogonal set): **Partial evidence recorded, status remains Pending.** This task begins to exercise A2 by defining and naming the five axes (`color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight`). The axes are now declared as orthogonal and enumerated in the contract's machine-readable and prose sections, grounded in brand `brandWeight` and concrete token families (semantic roles, font-size ramp, radius scale, animation tokens, structural signals). However, A2 is not yet fully exercised — the axes are declared, not yet exercised at fan-out (qfb-3-2 will guide variant authoring per axis) or graded (human + model grading applies in Phase 3+). Updated AVL row: `Validated When` → "Phase 3 (qfb-3-1) — partial", `Validation Method` → "Five axes defined in contract frontmatter (budget-axes block) and body (## Expressive-budget axes section), each named hyphenated per spec, ordered, and grounded in brand rules + token facts", `Outcome` → "Five-axis set is now declared and structured in both contract locations; orthogonality and no floor/wireframe overlap remain unverified through live variant authoring and grading (qfb-3-2+)". `Current Status` remains **Pending**.

- **A3** (leveled budget values producible): **Partial evidence recorded, status remains Pending.** This task defines the vocabulary (three ordered levels per axis: `restrained`, `considered`, `maxed`) grounded in brand's three-tier `brandWeight` spine, making the leveled-value scheme itself declaratively visible in the contract for the model to read at fan-out (qfb-3-2). The levels are now named, ordered, and described per-axis in prose guidance. However, A3 is not yet closed — production at fan-out (whether the model reliably declares a budget per axis) and gradeability (whether human + model can reliably judge adherence to the chosen level) are exercised in Phase 3+ tasks. Updated AVL row: `Validated When` → "Phase 3 (qfb-3-1) — partial", `Validation Method` → "Leveled-value scheme defined in contract: three levels (restrained/considered/maxed) per axis, with prose guidance grounded in brand brandWeight tier definitions and per-axis token-family measurements", `Outcome` → "Level vocabulary is now declaratively visible; producibility and gradeability remain pending live variant authoring and human/model grading (qfb-3-2+)". `Current Status` remains **Pending**.

- **A4** (dual-audience contract coexists with detector): Remains Confirmed per Phase 1 + Phase 2 live evidence. T4.2 re-verified parser inertness in this phase; no status change.
- **A5** (out-of-box=maxed expressivity without floor violations): Remains Pending. Will be exercised at fan-out (qfb-3-2+).
- **A6** (delight budgetability): Remains Pending. Will be exercised at fan-out (qfb-3-2+).

## Lessons Applied

**`schema-generation-invariant`** (weight 3): The generator extended `computeArtifacts` and the generator's output exclusively via `npm run generate:design-contract`, never hand-editing `design-contract.md`. Idempotence proof: ran the generator twice in sequence, diffing run 1 output against run 2 with `diff` — zero lines of difference. The new `BUDGET_AXES` constant is a static module-level literal (no runtime-varying iteration order) and `expressiveComponentIds` derives from stable `Array.prototype.filter`/`.map` over `JSON.parse`'s source order — no non-deterministic ordering. Byte-clean value-layer check: `git diff .context/frontend/subjects/wp-component-editor/design-contract.md` shows the `colors:`/`typography:`/`rounded:` blocks with zero changed/removed lines — every diff hunk is pure insertion after `rounded:`'s last line or at end-of-file. **Evidence pointer**: evaluator T1 idempotence report, T4.1 value-layer diff verification.

**`handoff-runtime-read`** (weight 5): Before any edit, the generator read qfb-1-2's `handoffs/generator-result-1.md` and qfb-1-1's `handoffs/generator-result-1.md` explicitly per the prompt's instruction. Rather than trusting line-number references from predecessors, the generator re-read the **live** `scripts/generate-design-contract.mjs` in full and located both edit sites by structural marker: `renderFrontmatter`'s `lines.push('---')` closing-fence line (for the frontmatter budget block) and `renderBody`'s `sections` array's final entries (for the prose section) — not by any line number. **Evidence pointer**: generator handoff "Lessons applied" section, explicit predecessor names; process-reflection-generator.md predecessor_reads documentation.

**`test-failures-never-out-of-scope`** (weight 5): Green at every gate before finishing. Type-check (clean), lint (clean), `npm run check:design-contract` exit 0, and full test suite (`npm run test -- --run`): 133 test files, 2083 tests, all passing. The full-suite run confirmed that generate-design-contract.test.ts's 7 tests (including the freshness test and four `parseYamlSubset` A4-inertness tests) all passed without modification — the new `budget-axes` key is exactly the kind of "unknown top-level key" the inertness tests already prove is inert. **Evidence pointer**: evaluator Phase 1 mechanical results, full green confirmation across all validation gates.

## Diagrams

Task's diagram: `architecture/frontend-quality-floor-flow.md`. The budget vocabulary layer was already conceptually part of the contract node (design-contract produces machine-readable value layer + prose budget layer). This phase's realization introduces the budget block into the contract's frontmatter and prose, but no structural change to the flow itself — the contract node still stands between brand sources and the detector/model consumers. Likely no structural change needed; confirmed no update required by review.

## Commit Message

```
[qfb-3-1]: feat - Add five-axis expressive-budget vocabulary to design-contract generator

Extended scripts/generate-design-contract.mjs to emit the five-axis budget vocabulary (color-strategy, typographic-expression, depth-materiality, motion, delight) in two coordinated places: a machine-readable budget-axes block in the frontmatter (with three uniform leveled values per axis: restrained/considered/maxed) and a per-axis prose guidance section in the body, grounded in brand brandWeight tier definitions. Frontmatter block passes through the detector's parseYamlSubset parser as an inert unknown key. Contract regenerated cleanly under freshness gate. No changes to computeArtifacts signature, checker, or test suite.

Co-Authored-By: {orchestrator will substitute}
```

## Process Reflection

Documentation step completed without friction. All three prescribed lessons (`schema-generation-invariant`, `handoff-runtime-read`, `test-failures-never-out-of-scope`) were present and well-evidenced in the generator's work. The Assumption Validation Log audit required careful partial-evidence recording for A2 and A3 — the task defines the vocabulary but does not exercise it at fan-out or in grading, so both rows remain Pending with updated evidence pointers to `Validated When`/`Validation Method`/`Outcome` cells per the deviation template's Step 3a pattern. Two pre-approved design deviations (level scheme + key naming) were correctly recorded as `pre_approved: true, budget_counted: false`. All evaluator phases (mechanical + Phase T + qualitative) passed. No coordination notes or audit summary needed.
